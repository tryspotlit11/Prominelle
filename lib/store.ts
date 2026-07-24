import type { ScanResult } from "./scoring";
import { supabase } from "./db";

export async function saveScan(id: string, result: ScanResult) {
  const { error } = await supabase.from("scans").insert({
    id,
    business_name: result.businessName,
    industry: result.industry,
    competitors: result.competitors,
    questions: result.questions.map((q) => q.question),
    results: result.questions,
    score: result.score,
    share_of_voice: result.shareOfVoice,
  });

  if (error) {
    console.error("Supabase save error:", error);
  }
}

export async function getScan(id: string) {
  const { data, error } = await supabase
    .from("scans")
    .select("*")
    .eq("id", id)
    .single();

  if (error || !data) return null;

  return {
    id: data.id,
    businessName: data.business_name,
    industry: data.industry,
    competitors: data.competitors || [],
    questions: data.results || [],
    score: data.score,
    shareOfVoice: data.share_of_voice || {},
    summary: {
      visible: (data.results || []).filter((q: { mentioned: boolean }) => q.mentioned).length,
      invisible: (data.results || []).filter((q: { mentioned: boolean }) => !q.mentioned).length,
      avgPosition: calculateAvgPosition(data.results || []),
    },
    createdAt: data.created_at,
  };
}

function calculateAvgPosition(results: { position: number | null; mentioned: boolean }[]) {
  const positions = results
    .filter((r) => r.position !== null)
    .map((r) => r.position!);
  return positions.length > 0
    ? Math.round((positions.reduce((a, b) => a + b, 0) / positions.length) * 10) / 10
    : null;
}
