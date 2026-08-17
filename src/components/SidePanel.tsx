export function SidePanel({ children }: { children: React.ReactNode }) {
  return (
    <aside className="hidden w-72 shrink-0 overflow-y-auto border-s border-zinc-200/70 bg-zinc-50/40 lg:block dark:border-zinc-800 dark:bg-zinc-950/40">
      {children}
    </aside>
  );
}
