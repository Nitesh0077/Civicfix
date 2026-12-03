import { createAdminClient } from "@/lib/supabase/admin";

export interface DuplicateCheckInput {
  description: string;
  category?: string;
  latitude: number;
  longitude: number;
  address?: string;
}

export interface DuplicateCheckOutput {
  isDuplicate: boolean;
  similarity: number; // 0 to 1
  existingComplaintId: string | null;
  matchedTitle?: string;
  distanceMeters?: number;
  reason?: string;
}

interface ExistingRecord {
  id: string;
  description: string;
  category?: string;
  latitude: number;
  longitude: number;
  address?: string | null;
}

// Common civic stopwords
const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "is", "are", "was", "were",
  "in", "on", "at", "to", "for", "with", "about", "into", "through",
  "during", "before", "after", "above", "below", "from", "up", "down",
  "of", "off", "over", "under", "it", "its", "please", "help", "very",
  "urgent", "there", "here", "this", "that"
]);

// Synonyms to capture municipal phrasing variations
const SYNONYMS: string[][] = [
  ["pothole", "potholes", "crater", "hole", "cavity", "asphalt", "road", "roads"],
  ["broken", "damaged", "cracked", "faulty", "ruined", "destroyed"],
  ["garbage", "trash", "waste", "rubbish", "litter", "debris", "dump", "filth"],
  ["light", "lights", "lamp", "lamppost", "pole", "streetlight", "streetlights", "dark"],
  ["leak", "leakage", "leaking", "burst", "overflow", "pipe", "pipeline"],
  ["drain", "drainage", "gutter", "sewer", "sewerage", "clogged", "overflowing"],
];

function tokenize(text: string): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const expanded = new Set<string>();
  for (const w of words) {
    expanded.add(w);
    for (const group of SYNONYMS) {
      if (group.includes(w)) {
        group.forEach((syn) => expanded.add(syn));
      }
    }
  }
  return expanded;
}

/**
 * Computes semantic token similarity (Jaccard similarity with synonym expansion)
 */
function computeSemanticSimilarity(textA: string, textB: string): number {
  const setA = tokenize(textA);
  const setB = tokenize(textB);

  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  setA.forEach((token) => {
    if (setB.has(token)) intersection++;
  });

  const union = new Set([...setA, ...setB]).size;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Haversine distance in meters between two lat/lng coordinates
 */
export function computeHaversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3; // Earth radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
    Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

/**
 * Checks if candidate complaint is a duplicate of any existing complaint
 */
export async function checkDuplicateComplaint(
  input: DuplicateCheckInput
): Promise<DuplicateCheckOutput> {
  const desc = input.description.trim();
  if (!desc) {
    return {
      isDuplicate: false,
      similarity: 0,
      existingComplaintId: null,
    };
  }

  // 1. Fetch complaints from Supabase
  let candidateRecords: ExistingRecord[] = [];
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("complaints")
      .select("id, description, category, latitude, longitude, address")
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && data && data.length > 0) {
      candidateRecords = data.map((c) => ({
        id: c.id,
        description: c.description,
        category: c.category,
        latitude: c.latitude,
        longitude: c.longitude,
        address: c.address,
      }));
    }
  } catch {
    // Suppressed for quiet operation
  }

  // If no existing complaints in database, no duplicate can exist
  if (candidateRecords.length === 0) {
    return {
      isDuplicate: false,
      similarity: 0,
      existingComplaintId: null,
    };
  }

  let bestMatch: ExistingRecord | null = null;
  let highestScore = 0;
  let bestSemanticSim = 0;
  let bestDistance: number | undefined;

  for (const existing of candidateRecords) {
    // Semantic similarity
    const semanticSim = computeSemanticSimilarity(desc, existing.description);

    // Geographic distance signal
    const distanceMeters = computeHaversineDistance(
      input.latitude,
      input.longitude,
      existing.latitude,
      existing.longitude
    );

    let proximityScore = 0.5;
    if (distanceMeters <= 250) {
      proximityScore = 1.0;
    } else if (distanceMeters <= 600) {
      proximityScore = 0.8;
    } else if (distanceMeters <= 1500) {
      proximityScore = 0.5;
    } else {
      proximityScore = 0.15;
    }

    // Category weighting
    let categoryMultiplier = 1.0;
    if (input.category && existing.category) {
      const catA = input.category.toLowerCase().replace(/[^a-z]/g, "");
      const catB = existing.category.toLowerCase().replace(/[^a-z]/g, "");
      if (catA.includes(catB) || catB.includes(catA)) {
        categoryMultiplier = 1.2;
      }
    }

    // Combined score: 65% semantic + 35% proximity
    const combinedScore = (semanticSim * 0.65 + proximityScore * 0.35) * categoryMultiplier;

    if (combinedScore > highestScore) {
      highestScore = combinedScore;
      bestSemanticSim = semanticSim;
      bestMatch = existing;
      bestDistance = distanceMeters;
    }
  }

  // Duplicate threshold: semantic overlap >= 0.30 AND combinedScore >= 0.44
  const isDuplicate = Boolean(
    bestMatch && bestSemanticSim >= 0.3 && highestScore >= 0.44
  );
  const similarityNormalized = Math.min(0.98, Math.max(0, Number(highestScore.toFixed(2))));

  if (isDuplicate && bestMatch) {
    const distText =
      bestDistance !== undefined
        ? bestDistance < 1000
          ? `${bestDistance}m away`
          : `${(bestDistance / 1000).toFixed(1)}km away`
        : "in your vicinity";

    return {
      isDuplicate: true,
      similarity: similarityNormalized,
      existingComplaintId: bestMatch.id,
      matchedTitle: bestMatch.description.slice(0, 60),
      distanceMeters: bestDistance,
      reason: `A similar complaint (#${bestMatch.id}) was previously reported approximately ${distText}.`,
    };
  }

  return {
    isDuplicate: false,
    similarity: similarityNormalized,
    existingComplaintId: null,
  };
}
