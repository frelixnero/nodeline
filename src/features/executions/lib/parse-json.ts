/**
 * Best-effort JSON parsing for LLM outputs. Handles plain JSON as well as
 * markdown code-fenced JSON (```json ... ```) that models often emit.
 */
export const tryParseJson = <T = unknown>(text: string): T | null => {
  const trimmed = text?.trim();
  if (!trimmed) {
    return null;
  }

  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i)?.[1] ?? trimmed;

  try {
    return JSON.parse(fenced) as T;
  } catch {
    return null;
  }
};
