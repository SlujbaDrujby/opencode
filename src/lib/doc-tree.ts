export type DocNode = {
  id: string;
  level: number;
  title: string;
  content: string;
  children: DocNode[];
};

const HEADING_RE = /^(#{2,6})\s+(.+)$/;

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function buildDocTree(md: string): {
  intro: string;
  tree: DocNode[];
} {
  const lines = md.split(/\r?\n/);
  const fragments: string[] = [];
  const intro: string[] = [];

  const root: DocNode = { id: "", level: 2, title: "", content: "", children: [] };
  const stack: DocNode[] = [root];
  let started = false;

  const flush = () => {
    const current = stack[stack.length - 1];
    const text = fragments.join("\n").trim();
    if (text) current.content += (current.content ? "\n\n" : "") + text;
    fragments.length = 0;
  };

  for (const line of lines) {
    const m = line.match(HEADING_RE);
    if (!m) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      if (started) fragments.push(line);
      else intro.push(line);
      continue;
    }

    started = true;
    flush();

    const level = m[1].length;
    const title = m[2].trim();
    const node: DocNode = {
      id: slugify(title),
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
