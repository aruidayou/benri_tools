import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

// supabase.auth.getUser() はセッションをSupabaseのAuthサーバーに問い合わせて
// 検証するため、呼ぶたびに実際のネットワーク往復が発生する。
// 1回のページ表示でレイアウト・ページ・UserMenu 等が別々に呼ぶと
// 同じ検証が何度も走ってしまい遷移が遅くなるため、React の cache() で
// 1リクエストにつき1回だけに済むようにする。
export const getCurrentUser = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return user;
});
