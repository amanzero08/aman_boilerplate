export type Project = {
  slug: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  cover: string;
};

export const projects: Project[] = [
  {
    slug: "rumah-cahaya",
    title: "Rumah Cahaya",
    category: "Arsitektur interior",
    year: "2025",
    summary:
      "Ruang tinggal dengan permainan cahaya alami dan material kayu yang dibiarkan bersuara.",
    cover: "/portfolio/rumah-cahaya.jpg",
  },
  {
    slug: "kopi-senja",
    title: "Kopi Senja",
    category: "Identitas merek",
    year: "2024",
    summary:
      "Sistem visual untuk kedai kopi kecil, dari kemasan hingga papan nama.",
    cover: "/portfolio/kopi-senja.jpg",
  },
  {
    slug: "lintas-buku",
    title: "Lintas Buku",
    category: "Tata letak editorial",
    year: "2024",
    summary:
      "Seri buku fotografi dengan ritme halaman yang lambat dan terukur.",
    cover: "/portfolio/lintas-buku.jpg",
  },
];

