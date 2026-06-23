"use client";

import Google from "@/components/icons/Google";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState } from "react";

const SignUpForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const handleGoogleSignUp = () => {
    setIsLoading(true);
    const baseUrl =
      process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000/api";
    window.location.href = `${baseUrl}/auth/google?action=signup`;
  };

  return (
    <div>
      <h2 className="text-xl font-heading font-semibold mb-2">Sign Up</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Create an account using Google to get started.
      </p>

      <Button
        variant="outline"
        className="w-full"
        onClick={handleGoogleSignUp}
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
            <span>Sign Up with Google</span>
          </>
        )}
      </Button>
      <div className="flex items-center justify-center mt-4">
        <Button variant="link" asChild>
          <Link href="/signin">Sign in</Link>
        </Button>
      </div>
    </div>
  );
};

export default SignUpForm;
