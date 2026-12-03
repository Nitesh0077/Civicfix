export type AllowedAICategory =
  | "road_potholes"
  | "garbage"
  | "street_lights"
  | "water"
  | "drainage"
  | "other";

export interface AIClassificationOutput {
  category: AllowedAICategory;
  confidence: number; // 0.0 to 1.0
  suggestedDepartment: string;
}

export const CATEGORY_TO_DEPARTMENT: Record<AllowedAICategory, string> = {
  road_potholes: "Roads",
  garbage: "Sanitation",
  street_lights: "Electrical",
  water: "Water",
  drainage: "Drainage",
  other: "Other",
};

export const CATEGORY_LABELS: Record<AllowedAICategory, string> = {
  road_potholes: "Road & Potholes",
  garbage: "Garbage / Waste",
  street_lights: "Street Lights",
  water: "Water",
  drainage: "Drainage",
  other: "Other",
};

export const LABEL_TO_CATEGORY: Record<string, AllowedAICategory> = {
  "road & potholes": "road_potholes",
  "roads & potholes": "road_potholes",
  road_potholes: "road_potholes",
  "garbage / waste": "garbage",
  garbage: "garbage",
  waste: "garbage",
  "street lights": "street_lights",
  street_lights: "street_lights",
  water: "water",
  "water supply": "water",
  drainage: "drainage",
  other: "other",
};

interface RuleCategory {
  category: AllowedAICategory;
  department: string;
  keywords: string[];
  phrases: string[];
}

const RULE_CATEGORIES: RuleCategory[] = [
  {
    category: "road_potholes",
    department: "Roads",
    keywords: [
      "pothole", "potholes", "road", "roads", "crater", "asphalt", "tar",
      "pavement", "footpath", "sidewalk", "divider", "speedbreaker", "curb",
      "cracks", "macadam"
    ],
    phrases: [
      "bad road", "broken road", "road damage", "deep pothole", "huge pothole",
      "damaged footpath", "road cave in"
    ],
  },
  {
    category: "garbage",
    department: "Sanitation",
    keywords: [
      "garbage", "trash", "waste", "dump", "dumpster", "dustbin", "bin",
      "rubbish", "litter", "filth", "stink", "smell", "debris", "plastic"
    ],
    phrases: [
      "garbage dump", "waste accumulation", "overflowing bin", "uncollected trash",
      "garbage pile", "bad smell", "dead animal"
    ],
  },
  {
    category: "street_lights",
    department: "Electrical",
    keywords: [
      "streetlight", "streetlights", "light", "lights", "lamp", "lamppost",
      "pole", "dark", "darkness", "blackout", "bulb", "transformer", "wiring",
      "wire", "spark", "electric", "electricity"
    ],
    phrases: [
      "street light", "street lights", "broken light", "light not working",
      "hanging wire", "loose wire", "complete darkness", "flickering light"
    ],
  },
  {
    category: "water",
    department: "Water",
    keywords: [
      "water", "pipe", "pipeline", "leak", "leakage", "leaking", "tap",
      "drinking", "contamination", "shortage", "burst", "pressure"
    ],
    phrases: [
      "water leakage", "pipe leak", "burst pipe", "drinking water",
      "no water", "dirty water", "contaminated water", "water supply"
    ],
  },
  {
    category: "drainage",
    department: "Drainage",
    keywords: [
      "drain", "drains", "drainage", "sewer", "sewerage", "sewage", "overflow",
      "overflowing", "clog", "clogged", "blockage", "gutter", "gutters",
      "waterlogging", "manhole", "culvert"
    ],
    phrases: [
      "clogged drain", "open drain", "overflowing sewage", "sewer line",
      "stagnant water", "water logging", "blocked gutter", "open manhole"
    ],
  },
];

/**
 * Deterministic rule-based classifier used as reliable engine and instant fallback
 */
function classifyWithRules(description: string): AIClassificationOutput {
  const normalized = description.toLowerCase().trim();
  if (!normalized) {
    return {
      category: "other",
      confidence: 0,
      suggestedDepartment: "Other",
    };
  }

  let bestCategory: AllowedAICategory | null = null;
  let highestScore = 0;

  for (const item of RULE_CATEGORIES) {
    let score = 0;
    for (const phrase of item.phrases) {
      if (normalized.includes(phrase)) score += 35;
    }
    for (const kw of item.keywords) {
      const regex = new RegExp(`\\b${kw}\\b`, "i");
      if (regex.test(normalized)) score += 20;
    }
    if (score > highestScore) {
      highestScore = score;
      bestCategory = item.category;
    }
  }

  if (!bestCategory || highestScore === 0) {
    return {
      category: "other",
      confidence: 0,
      suggestedDepartment: "Other",
    };
  }

  const rawPercent = Math.min(96, Math.max(80, 70 + Math.round(highestScore * 0.4)));
  const confidence = Number((rawPercent / 100).toFixed(2));

  return {
    category: bestCategory,
    confidence,
    suggestedDepartment: CATEGORY_TO_DEPARTMENT[bestCategory],
  };
}

/**
 * Calls remote AI model if AI_API_KEY is configured
 */
async function callRemoteAI(
  description: string,
  apiKey: string
): Promise<AIClassificationOutput | null> {
  const allowedList: AllowedAICategory[] = [
    "road_potholes",
    "garbage",
    "street_lights",
    "water",
    "drainage",
    "other",
  ];

  const prompt = `You are a municipal issue classification system for CivicFix.
Analyze this civic complaint description:
"${description}"

Classify it into EXACTLY ONE of these allowed categories:
- road_potholes
- garbage
- street_lights
- water
- drainage
- other

Respond ONLY with valid JSON:
{"category": "<one of the allowed categories>", "confidence": <float between 0.60 and 0.98>}
Do NOT include markdown formatting or extra text.`;

  try {
    const model = process.env.AI_MODEL || "gemini-1.5-flash";
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: { responseMimeType: "application/json" },
      }),
      signal: AbortSignal.timeout(4500),
    });

    if (!res.ok) {
      return null;
    }

    const data = await res.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) return null;

    const parsed = JSON.parse(rawText.trim());
    const matchedCategory = (LABEL_TO_CATEGORY[String(parsed.category).toLowerCase()] ||
      parsed.category) as AllowedAICategory;

    if (allowedList.includes(matchedCategory)) {
      let conf = Number(parsed.confidence) || 0.85;
      if (conf > 1) conf = Number((conf / 100).toFixed(2));

      return {
        category: matchedCategory,
        confidence: conf,
        suggestedDepartment: CATEGORY_TO_DEPARTMENT[matchedCategory] || "Other",
      };
    }
  } catch {
    // Fail silently to trigger rule-based fallback
  }

  return null;
}

/**
 * Primary AI classification entry point.
 * Never throws: if AI fails, returns category = "other", confidence = 0, suggestedDepartment = "Other".
 */
export async function classifyComplaint(
  description: string
): Promise<AIClassificationOutput> {
  if (!description || typeof description !== "string" || !description.trim()) {
    return {
      category: "other",
      confidence: 0,
      suggestedDepartment: "Other",
    };
  }

  try {
    const apiKey = process.env.AI_API_KEY;
    if (apiKey && apiKey.trim().length > 0) {
      const remoteResult = await callRemoteAI(description, apiKey);
      if (remoteResult) {
        return remoteResult;
      }
    }

    // High precision deterministic rule-based classifier
    const ruleResult = classifyWithRules(description);
    return ruleResult;
  } catch (err) {
    console.error("AI Classification error:", err);
    return {
      category: "other",
      confidence: 0,
      suggestedDepartment: "Other",
    };
  }
}
