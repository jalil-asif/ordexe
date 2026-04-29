import SignInForm from "@/components/features/auth/SignInForm";
import Image from "next/image";
import Link from "next/link";
import React from "react";

const SignIn = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 min-h-screen">
      <div className="p-6 w-full h-full flex flex-col gap-6">
        <Link href="/" className="text-2xl font-bold">
          Ordexe
        </Link>
        <div className="my-auto mx-auto w-full max-w-85">
          <SignInForm />
        </div>
      </div>
      <div className="p-6 hidden lg:block">
        <div className="bg-linear-to-t from-primary/30 to-primary/10 h-full w-full rounded-3xl flex items-center justify-center">
          <Image
            className="w-100 text-white"
            src="/images/login.svg"
            alt="Sign In Background"
            width={500}
            height={500}
            objectFit="cover"
          />
        </div>
      </div>
    </div>
  );
};

export default SignIn;
