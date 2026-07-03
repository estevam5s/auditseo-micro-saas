import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="hero-bg min-h-screen" />}>
      <AuthForm mode="register" />
    </Suspense>
  );
}
