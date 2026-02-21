/**
 * grokAnalyze.ts
 * ─────────────────────────────────────────────────────────────────────────────
 * Uses OpenRouter API for AI-powered safety analysis of URLs, text, and images.
 * Same request/response shape as before; only the backend is switched to OpenRouter.
 *
 * Env:
 *   VITE_OPENROUTER_API_KEY  — your OpenRouter API key (you provide this)
 *   VITE_OPENROUTER_MODEL   — optional; default text model (e.g. google/gemini-2.0-flash-exp:free)
 *   VITE_OPENROUTER_MODEL_VISION — optional; default vision model (can be same as above)
 *
 * When VITE_OPENROUTER_API_KEY is not set: uses built-in engine (analyzeUrl) for
 * links/text and a demo result for images — unlimited requests for demos.
 * ─────────────────────────────────────────────────────────────────────────────
 */

import { analyzeInput } from "./analyzeUrl";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";
const OPENROUTER_API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY as string | undefined;
const OPENROUTER_MODEL_TEXT =
  (import.meta.env.VITE_OPENROUTER_MODEL as string) || "google/gemini-2.0-flash-exp:free";
const OPENROUTER_MODEL_VISION =
  (import.meta.env.VITE_OPENROUTER_MODEL_VISION as string) || OPENROUTER_MODEL_TEXT;

const DEMO_MODEL = "PulseGuard Demo (free)";

export type GrokStatus = "safe" | "unsafe";

export interface GrokResult {
  status: GrokStatus;
  score: number;
  reason: string;
  threats: string[];
  model: string;
}

// ─── Prompts ─────────────────────────────────────────────────────────────────

const URL_SYSTEM_PROMPT = `You are an expert cybersecurity AI for the PulseGuard family safety platform.
Your job is to analyze URLs, links, and text messages for safety threats.

Analyze for: phishing, malware, scams, brand impersonation, fake prizes, 
social engineering, advance fee fraud, suspicious domains, data harvesting,
cryptocurrency scams, fake government sites, and any other online threats.

You MUST respond with ONLY a valid JSON object in this exact format:
{
  "status": "safe" | "unsafe",
  "score": <integer 0-100, where 0=extremely dangerous, 100=completely safe>,
  "reason": "<one clear sentence explaining your verdict>",
  "threats": ["<threat1>", "<threat2>"]
}

Rules:
- score 70-100 → status must be "safe"
- score 0-69 → status must be "unsafe"
- threats array is empty [] if status is "safe"
- reason must be specific and actionable
- Do NOT include any text outside the JSON object`;

const IMAGE_SYSTEM_PROMPT = `You are an expert cybersecurity AI for the PulseGuard family safety platform.
Your job is to analyze images for online safety threats targeting users and families.

Analyze the image for: scam screenshots, phishing messages, fake prize notifications,
suspicious QR codes, fake bank alerts, malware warnings, social engineering content,
fake tech support, inappropriate content for children, misleading financial schemes,
dangerous instructions, and any other safety threats.

You MUST respond with ONLY a valid JSON object in this exact format:
{
  "status": "safe" | "unsafe",
  "score": <integer 0-100, where 0=extremely dangerous, 100=completely safe>,
  "reason": "<one clear sentence explaining your verdict>",
  "threats": ["<threat1>", "<threat2>"]
}

Rules:
- score 70-100 → status must be "safe"
- score 0-69 → status must be "unsafe"
- threats array is empty [] if status is "safe"
- reason must be specific and actionable
- Do NOT include any text outside the JSON object`;

// ─── FREE fallback (no API key) ───────────────────────────────────────────────

function fallbackAnalyzeText(input: string): GrokResult {
  const isLink =
    /^https?:\/\//i.test(input.trim()) ||
    /^[a-z0-9-]+\.[a-z]{2,}/i.test(input.trim());
  const result = analyzeInput(input, isLink ? "link" : "text");
  const status: GrokStatus = result.category === "SAFE" ? "safe" : "unsafe";
  const threatSignals = result.signals.filter((s) =>
    /🚨|dangerous|phishing|scam|impersonation|malware|suspicious/i.test(s)
  );
  const reason =
    result.signals.length > 0
      ? result.signals.slice(0, 3).join(" ")
      : status === "safe"
        ? "No known threat patterns detected."
        : "Risk indicators were found.";
  return {
    status,
    score: result.score,
    reason,
    threats:
      threatSignals.length > 0
        ? threatSignals
        : status === "unsafe"
          ? result.signals.slice(0, 5)
          : [],
    model: DEMO_MODEL,
  };
}

function fallbackAnalyzeImage(_file: File): GrokResult {
  return {
    status: "safe",
    score: 85,
    reason:
      "Image scan in demo mode. With OpenRouter API key, a vision model would analyze this image for scams, phishing, and dangerous content.",
    threats: [],
    model: DEMO_MODEL,
  };
}

// ─── OpenRouter API call ─────────────────────────────────────────────────────

async function callOpenRouter(
  model: string,
  systemPrompt: string,
  userContent: string | Array<{ type: "text"; text: string } | { type: "image_url"; image_url: { url: string; detail?: string } }>
): Promise<GrokResult> {
  if (!OPENROUTER_API_KEY?.trim()) {
    throw new Error("VITE_OPENROUTER_API_KEY is not set in .env");
  }

  const messages: Array<{ role: "system" | "user"; content: string | typeof userContent }> = [
    { role: "system", content: systemPrompt },
    { role: "user", content: userContent },
  ];

  const response = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "HTTP-Referer": typeof window !== "undefined" ? window.location.origin : "https://pulseguard.demo",
    },
    body: JSON.stringify({
      model,
      stream: false,
      temperature: 0,
      messages,
    }),
  });

  if (!response.ok) {
    const err = await response.text();
    throw new Error(`OpenRouter API error ${response.status}: ${err}`);
  }

  const data = await response.json();
  const raw: string = data.choices?.[0]?.message?.content ?? "";

  const cleaned = raw.replace(/```json\s*/gi, "").replace(/```\s*/g, "").trim();

  let parsed: Partial<GrokResult>;
  try {
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error("Model returned non-JSON content");
  }

  return {
    status: parsed.status === "unsafe" ? "unsafe" : "safe",
    score:
      typeof parsed.score === "number"
        ? Math.max(0, Math.min(100, parsed.score))
        : parsed.status === "unsafe"
          ? 25
          : 85,
    reason: parsed.reason ?? "No reason provided.",
    threats: Array.isArray(parsed.threats) ? parsed.threats : [],
    model: (typeof data.model === "string" ? data.model : data.model?.id) ?? model,
  };
}

// ─── Public API ─────────────────────────────────────────────────────────────

/**
 * Analyze a URL or text message.
 * Uses OpenRouter when VITE_OPENROUTER_API_KEY is set; otherwise built-in engine (free).
 */
export async function analyzeText(input: string): Promise<GrokResult> {
  if (!OPENROUTER_API_KEY?.trim()) {
    return Promise.resolve(fallbackAnalyzeText(input));
  }
  const userContent = `Analyze this content for safety threats:\n\n${input}`;
  try {
    return await callOpenRouter(OPENROUTER_MODEL_TEXT, URL_SYSTEM_PROMPT, userContent);
  } catch (_err) {
    return Promise.resolve(fallbackAnalyzeText(input));
  }
}

/**
 * Analyze an uploaded image.
 * Uses OpenRouter vision model when API key is set; otherwise demo result (free).
 */
export async function analyzeImage(file: File): Promise<GrokResult> {
  if (!OPENROUTER_API_KEY?.trim()) {
    return Promise.resolve(fallbackAnalyzeImage(file));
  }

  try {
    const dataUrl: string = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const base64 = dataUrl.split(",")[1];
    const mimeType = file.type || "image/jpeg";
    const imageUrl = `data:${mimeType};base64,${base64}`;

    const userContent: Array<
      { type: "image_url"; image_url: { url: string; detail?: string } } | { type: "text"; text: string }
    > = [
      {
        type: "image_url",
        image_url: { url: imageUrl, detail: "high" },
      },
      {
        type: "text",
        text: "Analyze this image for safety threats, scams, phishing, or dangerous content.",
      },
    ];

    return await callOpenRouter(OPENROUTER_MODEL_VISION, IMAGE_SYSTEM_PROMPT, userContent);
  } catch (_err) {
    return Promise.resolve(fallbackAnalyzeImage(file));
  }
}
