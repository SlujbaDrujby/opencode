export function Tx({
  k,
  children,
}: {
  k: string;
  children: React.ReactNode;
}) {
  return <span data-i18n={k}>{children}</span>;
}
