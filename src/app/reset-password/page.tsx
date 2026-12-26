import type { Metadata } from "next";
import { Suspense } from "react";
import { RecuperarSenha } from "./recuperar-senha";

export const metadata: Metadata = {
  title: "Recuperar a senha",
  description: "Receba no e-mail um link para criar uma senha nova.",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <Suspense fallback={null}><RecuperarSenha /></Suspense>;
}
