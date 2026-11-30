import { NextRequest, NextResponse } from "next/server";
import { transliterate } from "@/lib/transliterate";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const text = (searchParams.get("text") || "").trim();

  if (!text) {
    return NextResponse.json({ suggestions: [] });
  }

  // If already Devanagari or numbers only
  if (!/[a-zA-Z]/.test(text)) {
    return NextResponse.json({ suggestions: [text] });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);

    const res = await fetch(
      `https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=hi-t-i0-und&num=5`,
      {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        },
      }
    );
    clearTimeout(timeout);

    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data[0] === "SUCCESS" && Array.isArray(data[1])) {
        const candidates: string[] = data[1][0]?.[1] || [];
        if (candidates.length > 0) {
          // Unique suggestions including the original text at the end
          const unique = Array.from(new Set([...candidates, text]));
          return NextResponse.json({ suggestions: unique });
        }
      }
    }
  } catch (err) {
    // Network timeout or offline - use offline fallback
  }

  // Offline fallback
  const fallback = transliterate(text);
  const unique = Array.from(new Set([fallback, text]));
  return NextResponse.json({ suggestions: unique });
}
