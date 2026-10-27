"use client";

import GoogleSignInButton from "@/components/features/auth/GoogleSignInButton";
import { Button } from "@ordexe/ui/components/button";
import Link from "next/link";

const SignInForm = () => {
  return (
    <div className="text-center">
      <h2 className="text-xl font-heading font-semibold mb-2">Sign in</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Sign in to your account using Google.
      </p>
      <GoogleSignInButton text="signin_with" />
      <div className="flex items-center justify-center mt-4">
        <Button variant="link" asChild>
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
    </div>
  );
};

export default SignInForm;
