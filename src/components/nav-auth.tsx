"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"

/** Dashboard quando logado; Entrar quando deslogado (cadastro fechado). */
export function NavAuth() {
  const [authed, setAuthed] = useState<boolean | null>(null)
  useEffect(() => {
    const supabase = createClient()
    let active = true
    supabase.auth.getSession().then(({ data }) => { if (active) setAuthed(!!data.session) })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => setAuthed(!!s))
    return () => { active = false; sub.subscription.unsubscribe() }
  }, [])
  if (authed) return <Link href="/app" className="rounded-xl bg-gradient-to-r from-acc to-acc2 px-4 py-2 text-sm font-bold text-bg">Dashboard</Link>
  return (
    <>
      <Link href="/login" className="rounded-xl bg-gradient-to-r from-acc to-acc2 px-4 py-2 text-sm font-bold text-bg">Entrar</Link>
    </>
  )
}
