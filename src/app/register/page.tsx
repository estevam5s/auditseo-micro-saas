import { redirect } from "next/navigation";

// Cadastro fechado: quem chega aqui vai para o login.
export default function RegisterPage() {
  redirect("/login");
}
