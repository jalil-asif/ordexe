"use client";

import Google from "@/components/icons/Google";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";

const SignInForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const handleGoogleSignIn = () => {
    setIsLoading(true);
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";
    window.location.href = `${baseUrl}/auth/google`;
  };

  return (
    <div>
      <h2 className="text-xl font-heading font-semibold mb-2">Sign In</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Sign in to your account using Google.
      </p>
      <Button
        variant="outline"
        className="w-full"
        onClick={handleGoogleSignIn}
        disabled={isLoading}
      >
        {isLoading ? (
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary" />
            <span>Redirecting...</span>
          </div>
        ) : (
          <>
            <Google />
            <span>Sign In with Google</span>
          </>
        )}
      </Button>
      <div className="flex items-center justify-center mt-4">
        <Button variant="link" asChild>
          <Link href="/signup">Sign Up</Link>
        </Button>
      </div>
    </div>
  );
};

export default SignInForm;
