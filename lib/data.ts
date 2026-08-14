import type { SupabaseClient } from "@supabase/supabase-js";
import type { Software, SoftwareStatus, Submission } from "@/lib/types";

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
