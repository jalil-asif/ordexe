"use client";

import Google from "@/components/icons/Google";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useForm, SubmitHandler } from "react-hook-form";
import { LoginInput, loginSchema } from "./SignInForm.schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { signin } from "@/services/auth.service";
import { ApiError } from "@/lib/https";

const SignInForm = () => {
  const { register, handleSubmit, formState, setError } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<LoginInput> = async (data) => {
    try {
      const res = await signin(data);
      localStorage.setItem("token", res.accessToken);
    } catch (error) {
      if (error instanceof ApiError) {
        console.log(error.message); // message from backend
        console.log(error.status); // status code
        console.log(error.data); // full error body
      } else {
        console.log("Unexpected error", error);
      }
    }
  };

  return (
    <div>
      <h2 className="text-xl font-heading font-semibold mb-2">Sign In</h2>
      <p className="text-sm text-muted-foreground mb-6">
        Enter your email and password to sign in.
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
          <Input
            id="Password"
            type="password"
            placeholder="Password"
            {...register("password")}
          />
          {formState.errors.password && (
            <FieldError errors={[formState.errors.password]} />
          )}
        </Field>
        {formState.errors.root && (
          <FieldError errors={[formState.errors.root]} />
        )}
        <Button type="submit" className="w-full">
          Sign In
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
        Sign In with Google
      </Button>
    </div>
  );
};

export default SignInForm;
