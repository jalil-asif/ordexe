"use client";

import Google from "@/components/icons/Google";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm, SubmitHandler } from "react-hook-form";
import { SignupInput, signupSchema } from "./SignUpForm.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signup } from "@/services/auth.service";
import { ApiError } from "@/lib/https";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

const SignUpForm = () => {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState } = useForm<SignupInput>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<SignupInput> = async (data) => {
    try {
      const res = await signup(data);
      localStorage.setItem("token", res.accessToken);
      router.push("/");
    } catch (error) {
      if (error instanceof ApiError) {
        toast.error(error.message || "An error occurred", {
          position: "top-center",
        });
      } else {
        toast.error("Unexpected error", {
          position: "top-center",
        });
      }
    }
  };

  return (
    <div>
      <h2 className="text-xl font-heading font-semibold mb-2">Sign Up</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Create an account to get started.
      </p>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit(onSubmit)}>
        <Field>
          <FieldLabel htmlFor="Email">Email</FieldLabel>
          <Input
            id="Email"
            type="email"
            placeholder="you@example.com"
            {...register("email")}
          />
          {formState.errors.email && (
            <FieldError errors={[formState.errors.email]} />
          )}
        </Field>
        <Field>
          <FieldLabel htmlFor="Password">Password</FieldLabel>
          <div className="relative">
            <Input
              id="Password"
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>
          {formState.errors.password && (
            <FieldError errors={[formState.errors.password]} />
          )}
        </Field>
        <Button type="submit" className="w-full">
          Sign Up
        </Button>
      </form>
      <div className="relative my-8">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-background px-2 text-muted-foreground">or</span>
        </div>
      </div>
      <Button variant="outline" className="w-full">
        <Google />
        Sign Up with Google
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
