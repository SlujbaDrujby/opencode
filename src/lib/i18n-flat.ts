export type Messages = Record<string, unknown>;

export function flattenMessages(
  obj: Messages,
  prefix = "",
  out: Record<string, string> = {},
): Record<string, string> {
  for (const [k, v] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === "object") {
      flattenMessages(v as Messages, path, out);
    } else if (typeof v === "string") {
      out[path] = v;
    }
  }
  return out;
}

export function applyOverrides(
  messages: Messages,
  overrides: Record<string, string>,
): Messages {
  const clone = structuredClone(messages);
  for (const [path, value] of Object.entries(overrides)) {
    setPath(clone, path, value);
  }
  return clone;
}

function setPath(obj: Messages, path: string, value: string): void {
  const parts = path.split(".");
  let cur: Messages = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    const next = cur[parts[i]];
    if (next === null || typeof next !== "object") {
      cur[parts[i]] = {};
    }
    cur = cur[parts[i]] as Messages;
  }
  cur[parts[parts.length - 1]] = value;
}
