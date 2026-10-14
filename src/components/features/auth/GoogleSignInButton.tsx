"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { verifyGoogleCredential } from "@/services/auth.service";
import { useAuthLogin } from "@/hooks/use-auth";
import { ApiError } from "@/lib/https";
import {
  ROUTES,
  getSafeCallbackUrl,
  isStorelessRoute,
} from "@/lib/auth/routes";
import { parsePlanIntent, planIntentQuery } from "@/lib/subscription";
import { Loader2 } from "lucide-react";

interface PromptMomentNotification {
  isNotDisplayed: () => boolean;
  getNotDisplayedReason: () => string;
  isSkippedMoment: () => boolean;
  getSkippedReason: () => string;
  isDismissedMoment: () => boolean;
  getDismissedReason: () => string;
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GoogleIdConfig) => void;
          renderButton: (
            element: HTMLElement,
            options: GoogleButtonOptions,
          ) => void;
          prompt: (
            momentListener?: (notification: PromptMomentNotification) => void,
          ) => void;
          cancel: () => void;
        };
      };
    };
  }
}

interface GoogleIdConfig {
  client_id: string;
  callback: (response: { credential: string }) => void;
  auto_select?: boolean;
  cancel_on_tap_outside?: boolean;
  itp_support?: boolean;
  use_fedcm_for_prompt?: boolean;
  nonce?: string;
}

interface GoogleButtonOptions {
  type?: "standard" | "icon";
  theme?: "outline" | "filled_blue" | "filled_black";
  size?: "large" | "medium" | "small";
  text?: "signin_with" | "signup_with" | "continue_with" | "signin";
  shape?: "rectangular" | "pill" | "circle" | "square";
  width?: number;
  logo_alignment?: "left" | "center";
}

interface GoogleSignInButtonProps {
  text?: "signin_with" | "signup_with" | "continue_with";
}

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID!;
const GOOGLE_GSI_SCRIPT = "https://accounts.google.com/gsi/client";

export default function GoogleSignInButton({
  text = "signin_with",
}: GoogleSignInButtonProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuthUser } = useAuthLogin();
  const buttonRef = useRef<HTMLDivElement>(null);
  const nonceRef = useRef<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // One random value per component mount; Google echoes it back inside the
  // ID token's `nonce` claim, and the backend rejects tokens that don't match.
  const getNonce = useCallback(() => {
    if (!nonceRef.current) {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      nonceRef.current = Array.from(bytes, (b) =>
        b.toString(16).padStart(2, "0"),
      ).join("");
    }
    return nonceRef.current;
  }, []);

  const handleCredentialResponse = useCallback(
    async (response: { credential: string }) => {
      setIsVerifying(true);
      setError(null);

      try {
        const { user, isNew } = await verifyGoogleCredential(
          response.credential,
          getNonce(),
        );

        setAuthUser(user);

        const hasNoStores = isNew || !user.stores || user.stores.length === 0;
        const callbackUrl = searchParams.get("callbackUrl");

        const destination = getSafeCallbackUrl(callbackUrl, "");

        if (hasNoStores && !isStorelessRoute(destination.split("?")[0])) {
          // Carry a plan chosen on the pricing page into onboarding.
          const planIntent = parsePlanIntent(searchParams);
          router.replace(`/onboarding${planIntentQuery(planIntent)}`);
        } else {
          router.replace(destination || ROUTES.DEFAULT_AUTHENTICATED);
        }
      } catch (err) {
        console.error("Google sign-in verification failed:", err);
        // The API explains rejected identities (disabled account, unverified
        // or mismatched Google email); show that instead of a generic error.
        setError(
          err instanceof ApiError && err.status === 401 && err.message
            ? err.message
            : "Sign in failed. Please try again.",
        );
        setIsVerifying(false);
      }
    },
    [router, searchParams, setAuthUser, getNonce],
  );

  useEffect(() => {
    const initializeGoogle = () => {
      if (!window.google?.accounts?.id || !buttonRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleCredentialResponse,
        auto_select: false,
        cancel_on_tap_outside: false, // Prevent the prompt from closing instantly
        itp_support: true,
        use_fedcm_for_prompt: false,
        nonce: getNonce(),
      });

      // Render the standard explicit button
      window.google.accounts.id.renderButton(buttonRef.current, {
        type: "standard",
        theme: "outline",
        size: "large",
        text,
        shape: "rectangular",
        width: 320,
        logo_alignment: "left",
      });

      // Automatically show One Tap on load for the best experience
      window.google.accounts.id.prompt((notification) => {
        if (notification.isNotDisplayed()) {
          console.warn(
            "One Tap auto-display skipped:",
            notification.getNotDisplayedReason(),
          );
        }
      });
    };

    if (window.google?.accounts?.id) {
      initializeGoogle();
      return;
    }

    const existingScript = document.querySelector(
      `script[src="${GOOGLE_GSI_SCRIPT}"]`,
    );
    if (existingScript) {
      existingScript.addEventListener("load", initializeGoogle);
      return () => {
        existingScript.removeEventListener("load", initializeGoogle);
      };
    }

    const script = document.createElement("script");
    script.src = GOOGLE_GSI_SCRIPT;
    script.async = true;
    script.defer = true;
    script.addEventListener("load", initializeGoogle);
    script.onerror = () => setError("Failed to load Google sign-in.");
    document.head.appendChild(script);

    return () => {
      script.removeEventListener("load", initializeGoogle);
    };
  }, [handleCredentialResponse, getNonce, text]);

  if (isVerifying) {
    return (
      <div className="flex items-center justify-center gap-2 py-3">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Signing in...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-2 w-full">
      <div
        ref={buttonRef}
        className="flex items-center justify-center min-h-11 google-auth-button"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
