export type DocNode = {
  id: string;
  level: number;
  title: string;
  content: string;
  children: DocNode[];
};

const HEADING_RE = /^(#{1,6})\s+(.+)$/;

const LABEL_MAX_LEN = 60;

const BLOCK_START_RE = /^(?:#{1,6}\s|>|\{|\||[-‐‑‒–—―*•·‣▪◦→]|\d+[.)])/u;

function labelShape(t: string): boolean {
  if (t.length < 4 || t.length > LABEL_MAX_LEN) return false;
  if (BLOCK_START_RE.test(t)) return false;
  if (!/\p{L}/u.test(t)) return false;
  const core = t.replace(/[:：]\s*$/u, "").trimEnd();
  if (!core || /[:\p{P}\p{S}]$/u.test(core)) return false;
  return /^[\p{Lu}\p{Lt}«"'(]/u.test(core);
}

const REPEATED_LABEL_MAX_WORDS = 5;

export function normalizeDocLabels(md: string): string {
  const lines = md.split(/\r?\n/);
  const freq = new Map<string, number>();
  for (const l of lines) {
    const t = l.trim();
    if (
      labelShape(t) &&
      !t.endsWith(":") &&
      !t.endsWith("：") &&
      t.split(/\s+/u).length <= REPEATED_LABEL_MAX_WORDS
    )
      freq.set(t, (freq.get(t) ?? 0) + 1);
  }
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    const isLabel =
      labelShape(t) &&
      (t.endsWith(":") ||
        t.endsWith("：") ||
        (t.split(/\s+/u).length <= REPEATED_LABEL_MAX_WORDS &&
          (freq.get(t) ?? 0) >= 2));
    if (!isLabel) {
      out.push(lines[i]);
      continue;
    }
    if (out.length > 0 && out[out.length - 1].trim() !== "") out.push("");
    out.push(lines[i]);
    if (i + 1 < lines.length && lines[i + 1].trim() !== "") out.push("");
  }
  return out.join("\n");
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/^-+|-+$/g, "");
}

export function buildDocTree(md: string): {
  intro: string;
  tree: DocNode[];
} {
  const lines = normalizeDocLabels(md).split(/\r?\n/);
  const fragments: string[] = [];
  const intro: string[] = [];

  const root: DocNode = { id: "", level: 2, title: "", content: "", children: [] };
  const stack: DocNode[] = [root];
  let started = false;
  const usedIds = new Set<string>();

  const flush = () => {
    const current = stack[stack.length - 1];
    const text = fragments.join("\n").replace(/^\n+/, "");
    if (text) current.content += (current.content ? "\n\n" : "") + text;
    fragments.length = 0;
  };

  for (const line of lines) {
    const m = line.match(HEADING_RE);
    if (!m) {
      const trimmed = line.trim();
      if (!trimmed) {
        const stream = started ? fragments : intro;
        stream.push("");
        continue;
      }
      if (started) fragments.push(line);
      else intro.push(line);
      continue;
    }

    started = true;
    flush();

    const level = m[1].length;
    const title = m[2].trim();
    let id = slugify(title) || "section";
    if (usedIds.has(id)) {
      let i = 2;
      while (usedIds.has(`${id}-${i}`)) i++;
      id = `${id}-${i}`;
    }
    usedIds.add(id);
    const node: DocNode = {
      id,
      level,
      title,
      content: "",
      children: [],
    };

    while (stack.length > 1 && stack[stack.length - 1].level >= level) {
      stack.pop();
    }
    stack[stack.length - 1].children.push(node);
    stack.push(node);
  }
  flush();

  return { intro: intro.join("\n").trim(), tree: root.children };
}

export function walk(nodes: DocNode[]): DocNode[] {
  const out: DocNode[] = [];
  for (const n of nodes) {
    out.push(n, ...walk(n.children));
  }
  return out;
}

export function plainText(nodes: DocNode[]): string {
  return walk(nodes)
    .map((n) => `${n.title}\n${n.content}`)
    .join("\n");
}
