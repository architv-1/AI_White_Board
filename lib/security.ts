import { NextRequest, NextResponse } from "next/server";

const SAFE_PROJECT_ID_RE = /^[a-zA-Z0-9_-]{8,100}$/;
const RASTER_DATA_URL_RE = /^data:image\/(webp|png|jpeg|jpg);base64,[A-Za-z0-9+/=]+$/i;
const SVG_DATA_URL_RE = /^data:image\/svg\+xml;base64,[A-Za-z0-9+/=]+$/i;

export function isPlainObject(val: unknown): val is Record<string, any> {
  return typeof val === "object" && val !== null && !Array.isArray(val);
}

export function isValidProjectId(id: unknown): id is string {
  return typeof id === "string" && SAFE_PROJECT_ID_RE.test(id.trim());
}

/**
 * Rejects dangerous keys that could trigger prototype pollution during JSON merging.
 */
function hasDangerousKeys(obj: unknown, depth = 0): boolean {
  if (depth > 25 || typeof obj !== "object" || obj === null) return false;
  if (Array.isArray(obj)) {
    return obj.some((item) => hasDangerousKeys(item, depth + 1));
  }
  for (const key of Object.keys(obj)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") {
      return true;
    }
    if (hasDangerousKeys((obj as Record<string, unknown>)[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

/**
 * Validates image data URLs and blocks embedded scripts/event handlers in SVGs.
 */
export function isSafeImageDataUrl(
  value: unknown,
  { allowSvg = false, maxLength = 500_000 } = {}
): boolean {
  if (typeof value !== "string") return false;
  if (value.length === 0 || value.length > maxLength) return false;

  if (RASTER_DATA_URL_RE.test(value)) return true;

  if (allowSvg && SVG_DATA_URL_RE.test(value)) {
    try {
      const base64Part = value.split(",")[1] || "";
      const decoded = Buffer.from(base64Part, "base64").toString("utf8").toLowerCase();
      if (
        decoded.includes("<script") ||
        decoded.includes("javascript:") ||
        /\son[a-z]+\s*=/.test(decoded) ||
        decoded.includes("<foreignobject")
      ) {
        return false;
      }
      return true;
    } catch {
      return false;
    }
  }

  return false;
}

/**
 * Reads and parses a JSON body safely with size bounds, returning a clean 400/413 on bad inputs.
 */
export async function parseJsonBody<T = Record<string, any>>(
  req: NextRequest,
  maxBytes = 1_500_000
): Promise<{ data?: T; errorResponse?: NextResponse }> {
  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return {
      errorResponse: NextResponse.json({ error: "Unable to read request body" }, { status: 400 }),
    };
  }

  if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
    return {
      errorResponse: NextResponse.json({ error: "Request payload too large" }, { status: 413 }),
    };
  }

  if (!rawText.trim()) {
    return {
      errorResponse: NextResponse.json({ error: "Request body is required" }, { status: 400 }),
    };
  }

  try {
    const parsed = JSON.parse(rawText);
    if (!isPlainObject(parsed)) {
      return {
        errorResponse: NextResponse.json({ error: "JSON body must be an object" }, { status: 400 }),
      };
    }
    if (hasDangerousKeys(parsed)) {
      return {
        errorResponse: NextResponse.json({ error: "Invalid property name in payload" }, { status: 400 }),
      };
    }
    return { data: parsed as T };
  } catch {
    return {
      errorResponse: NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 }),
    };
  }
}
