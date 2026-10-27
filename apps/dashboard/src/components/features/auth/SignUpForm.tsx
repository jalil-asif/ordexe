"use client";

import GoogleSignInButton from "@/components/features/auth/GoogleSignInButton";
import { Button } from "@ordexe/ui/components/button";
import Link from "next/link";

const SignUpForm = () => {
  return (
    <div className="text-center">
      <h2 className="text-xl font-heading font-semibold mb-2">Sign up</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Create an account using Google to get started.
      </p>
      <GoogleSignInButton text="signup_with" />
      <div className="flex items-center justify-center mt-4">
        <Button variant="link" asChild>
          <Link href="/signin">Sign in</Link>
        </Button>
      </div>
    </div>
  );
};

export default SignUpForm;
