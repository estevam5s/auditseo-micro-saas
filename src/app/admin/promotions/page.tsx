import { createAdminClient } from "@/lib/supabase/server";
import { PromotionsClient } from "./client";

export const dynamic = "force-dynamic";

export default async function AdminPromotions() {
  const admin = createAdminClient();
  const { data: promos } = await admin.from("promotions").select("*").order("created_at", { ascending: false });
  return (
    <div>
      <h1 className="mb-1 text-2xl font-bold">Promoções</h1>
      <p className="mb-6 text-sm text-mut">Cupons de desconto para checkout.</p>
      <PromotionsClient promos={promos || []} />
    </div>
  );
}
