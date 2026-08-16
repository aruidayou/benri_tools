import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Bookmark,
  Comment,
  Profile,
  Rating,
  Software,
  SoftwareStatus,
  Submission,
} from "@/lib/types";

export type SoftwareFilters = {
  q?: string;
  os?: string;
  category?: string;
  status?: SoftwareStatus;
};

export async function listSoftware(
  supabase: SupabaseClient,
  filters: SoftwareFilters = {}
): Promise<Software[]> {
  let query = supabase
    .from("software")
    .select("*")
    .order("created_at", { ascending: false });

  if (filters.status) {
    query = query.eq("status", filters.status);
  }
  if (filters.q) {
    query = query.or(
      `name.ilike.%${filters.q}%,description.ilike.%${filters.q}%,author.ilike.%${filters.q}%`
    );
  }
  if (filters.os) {
    query = query.contains("os_tags", [filters.os]);
  }
  if (filters.category) {
    query = query.contains("category_tags", [filters.category]);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
}

export async function getSoftwareById(
  supabase: SupabaseClient,
  id: string
): Promise<Software | null> {
  const { data, error } = await supabase
    .from("software")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function listSubmissions(
  supabase: SupabaseClient
): Promise<Submission[]> {
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getTotalViews(supabase: SupabaseClient): Promise<number> {
  const { data, error } = await supabase
    .from("site_stats")
    .select("total_views")
    .eq("id", 1)
    .maybeSingle();
  if (error) throw error;
  return data?.total_views ?? 0;
}

// 公開ページの表示ごとに呼ぶ。migration未適用などで失敗しても
// ページ表示自体は壊さないよう、呼び出し側で結果を無視してよい。
export async function incrementPageViews(supabase: SupabaseClient) {
  await supabase.rpc("increment_page_views");
}

export async function getAccountCount(supabase: SupabaseClient): Promise<number> {
  const { count, error } = await supabase
    .from("profiles")
    .select("*", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}

export async function getProfile(
  supabase: SupabaseClient,
  userId: string
): Promise<Profile | null> {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getRatingStats(
  supabase: SupabaseClient,
  softwareId: string
): Promise<{ average: number; count: number }> {
  const { data, error } = await supabase
    .from("ratings")
    .select("stars")
    .eq("software_id", softwareId);
  if (error) throw error;

  const stars = (data ?? []).map((r) => r.stars as number);
  if (stars.length === 0) return { average: 0, count: 0 };

  const average = stars.reduce((sum, s) => sum + s, 0) / stars.length;
  return { average, count: stars.length };
}

export async function getUserRating(
  supabase: SupabaseClient,
  softwareId: string,
  userId: string
): Promise<Rating | null> {
  const { data, error } = await supabase
    .from("ratings")
    .select("*")
    .eq("software_id", softwareId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function isBookmarked(
  supabase: SupabaseClient,
  softwareId: string,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from("bookmarks")
    .select("software_id")
    .eq("software_id", softwareId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  return !!data;
}

export async function listComments(
  supabase: SupabaseClient,
  softwareId: string
): Promise<Comment[]> {
  const { data, error } = await supabase
    .from("comments")
    .select(
      "*, profile:profiles(display_name, avatar_url, approved_submission_count)"
    )
    .eq("software_id", softwareId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return (data ?? []) as unknown as Comment[];
}

export async function listUserBookmarks(
  supabase: SupabaseClient,
  userId: string
): Promise<(Bookmark & { software: Software })[]> {
  const { data, error } = await supabase
    .from("bookmarks")
    .select("*, software:software(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as (Bookmark & { software: Software })[];
}

export async function listUserRatings(
  supabase: SupabaseClient,
  userId: string
): Promise<(Rating & { software: Software })[]> {
  const { data, error } = await supabase
    .from("ratings")
    .select("*, software:software(*)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as unknown as (Rating & { software: Software })[];
}

export async function listUserSubmissions(
  supabase: SupabaseClient,
  userId: string
): Promise<Submission[]> {
  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}
