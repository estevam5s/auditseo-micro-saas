import { createClient } from "@/lib/supabase/server";
import { AuditRunner } from "./runner";

export const dynamic = "force-dynamic";

export default async function NewAuditPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: domains } = await supabase.from("domains").select("id, url, label").eq("user_id", user!.id).order("created_at", { ascending: false });
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Nova auditoria</h1>
      <p className="mb-6 text-sm text-mut">Informe a URL do site para uma auditoria técnica completa (20 categorias + links quebrados).</p>
      <AuditRunner domains={domains || []} />
    </div>
  );
}
