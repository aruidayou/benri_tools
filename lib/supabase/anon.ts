import { createClient } from "@supabase/supabase-js";

// Cookie/セッションを扱わない軽量クライアント。
// next/server の after() コールバック内では cookies() が使えないため、
// アクセスカウンター加算のような匿名・非セッション処理はこちらを使う。
export function createAnonClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
