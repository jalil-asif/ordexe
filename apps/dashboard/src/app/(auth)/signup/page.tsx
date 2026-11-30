import type { Metadata } from "next";
import SignUpForm from "@/components/features/auth/SignUpForm";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sign up | Ordexe",
};

const SignUp = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
      <div className="p-6 w-full h-full flex flex-col gap-6">
        <Link href="/" className="flex items-center space-x-2.5">
          <Image
            src="/images/logo/logo.svg"
            className="h-8 w-auto"
            width={40}
            height={40}
            alt="Ordexe Logo"
            loading="eager"
          />
          <span className="text-xl font-semibold tracking-tight text-foreground">
            Ordexe
          </span>
        </Link>
        <div className="my-auto mx-auto w-full max-w-85">
          <SignUpForm />
        </div>
      </div>
      <div className="p-6 hidden lg:block">
        <div className="bg-linear-to-t from-primary/30 to-primary/10 h-full w-full rounded-3xl flex items-center justify-center">
          <Image
            className="w-100 text-white"
            src="/images/signup.svg"
            alt="Sign Up Background"
            width={500}
            height={500}
            objectFit="cover"
          />
        </div>
      </div>
    </div>
  );
};

export default SignUp;
