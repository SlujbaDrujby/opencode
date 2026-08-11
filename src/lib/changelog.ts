export type DocumentChange = {
  id: string;
  type: "reglement" | "loi" | "decret" | "convention";
  jurisdiction: "departement" | "national" | "international";
  title: string;
  authority: string;
  updatedAt: string;
  verified: boolean;
};

export const recentChanges: DocumentChange[] = [
  {
    id: "reglement-ef-2025-49",
    type: "reglement",
    jurisdiction: "departement",
    title: "Règlement départemental Enfance-Famille 2025",
    authority: "Département de Maine-et-Loire",
    updatedAt: "2026-08-01",
    verified: true,
  },
  {
    id: "casf-l222-5",
    type: "loi",
    jurisdiction: "national",
    title: "Code de l'action sociale et des familles — Art. L. 222-5",
    authority: "Légifrance",
    updatedAt: "2026-07-14",
    verified: true,
  },
  {
    id: "cide-1989",
    type: "convention",
    jurisdiction: "international",
    title: "Convention internationale des droits de l'enfant (1989)",
    authority: "ONU",
    updatedAt: "2026-06-30",
    verified: false,
  },
];

export const typeLabels: Record<DocumentChange["type"], string> = {
  reglement: "Règlement",
  loi: "Loi",
  decret: "Décret",
  convention: "Convention",
};
