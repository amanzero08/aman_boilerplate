import { ChartBar, House, UserCircle } from "@phosphor-icons/react";

export const NAV = [
  { href: "/dashboard", label: "Beranda", icon: House },
  { href: "/dashboard/analitik", label: "Analitik", icon: ChartBar },
  { href: "/dashboard/akun", label: "Akun", icon: UserCircle },
] as const;

