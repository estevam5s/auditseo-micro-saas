import { createAdminClient } from "@/lib/supabase/server";
import { UsersTable } from "./table";

export const dynamic = "force-dynamic";

export default async function AdminUsers() {
  const admin = createAdminClient();
  const { data: profiles } = await admin.from("profiles").select("id, email, full_name, role, plan_slug, credits, trial_ends_at, created_at").order("created_at", { ascending: false }).limit(300);
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Usuários</h1>
      <p className="mb-6 text-sm text-mut">{(profiles || []).length} contas. Altere plano, conceda créditos ou remova.</p>
      <UsersTable users={profiles || []} />
    </div>
  );
}
