"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Logo } from "@/components/ui";

const LINKS = [
  { href: "#recursos", label: "Recursos" },
  { href: "#categorias", label: "Análise" },
  { href: "#precos", label: "Preços" },
];

// Menu hamburguer FULL-SCREEN para o mobile (ocupa a tela toda).
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    // Sem as chaves do Supabase o cliente lança erro: trata como deslogado em vez de quebrar a página.
    try {
      createClient().auth.getSession().then(({ data }) => setAuthed(!!data.session)).catch(() => setAuthed(false));
    } catch {
      setAuthed(false);
    }
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <div className="md:hidden">
      <button type="button" aria-label="Abrir menu" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-lg text-white">
        <Menu className="size-6" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex min-h-dvh w-full flex-col bg-[#1F2537] px-5 py-4">
          <div className="flex items-center justify-between">
            <span onClick={close}><Logo /></span>
            <button type="button" aria-label="Fechar menu" onClick={close} className="grid size-12 place-items-center rounded-full text-txt hover:bg-bd/40">
              <X className="size-8" strokeWidth={2.5} />
            </button>
          </div>

          <div className="flex flex-1 flex-col justify-between pb-8 pt-14">
            <nav className="flex flex-col gap-8">
              {LINKS.map((l) => (
                <a key={l.href} href={l.href} onClick={close} className="text-4xl font-semibold leading-none text-txt transition-opacity hover:opacity-70">
                  {l.label}
                </a>
              ))}
            </nav>
            <div className="flex flex-col gap-3">
              {authed ? (
                <Link href="/app" onClick={close} className="flex h-16 items-center justify-center rounded-2xl bg-[#F04A16] text-xl font-bold text-white">Dashboard</Link>
              ) : (
                <>
                  <Link href="/login" onClick={close} className="flex h-16 items-center justify-center rounded-2xl bg-[#F04A16] text-xl font-bold text-white">Entrar</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
