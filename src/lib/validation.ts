import { StateUpdate, ALL_TOGGLE_KEYS } from "./types";

const VALID_KEYS = new Set([...ALL_TOGGLE_KEYS, "slide"]);

export function validateStateUpdate(fields: unknown): StateUpdate | null {
  if (!fields || typeof fields !== "object" || Array.isArray(fields)) return null;

  const result: Record<string, number> = {};
  const entries = Object.entries(fields as Record<string, unknown>);

  if (entries.length === 0 || entries.length > 8) return null;

  for (const [key, value] of entries) {
    if (!VALID_KEYS.has(key)) return null;
    if (typeof value !== "number") return null;

    if (key === "slide") {
      if (!Number.isInteger(value) || value < 0 || value > 100) return null;
    } else {
      if (value !== 0 && value !== 1) return null;
    }

    result[key] = value;
  }

  return result as StateUpdate;
}
