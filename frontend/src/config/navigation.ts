import {
  Building2Icon,
  HandshakeIcon,
  PackageIcon,
  TagsIcon,
  LayoutDashboardIcon,
  UsersIcon,
  type LucideIcon,
} from "lucide-react";
import type { UserRole } from "@/types/auth";

export type NavItem = {
  title: string;
  href: string;
  icon: LucideIcon;
  /** Kosong = semua role boleh melihat. Harus selaras dengan Policy backend. */
  roles?: UserRole[];
};

export type NavGroup = {
  label: string;
  items: NavItem[];
};

export const NAVIGATION: NavGroup[] = [
  {
    label: "Utama",
    items: [
      { title: "Dashboard", href: "/dashboard", icon: LayoutDashboardIcon },
      { title: "Peminjaman", href: "/loans", icon: HandshakeIcon },
    ],
  },
  {
    label: "Inventaris",
    items: [
      { title: "Aset", href: "/assets", icon: PackageIcon },
      { title: "Kategori", href: "/categories", icon: TagsIcon },
    ],
  },
  {
    label: "Organisasi",
    items: [
      { title: "Divisi", href: "/divisions", icon: Building2Icon },
      // UserPolicy: hanya admin.
      { title: "Pengguna", href: "/users", icon: UsersIcon, roles: ["admin"] },
    ],
  },
];

export function filterNavigation(role: UserRole): NavGroup[] {
  return NAVIGATION.map((group) => ({
    ...group,
    items: group.items.filter((item) => !item.roles || item.roles.includes(role)),
  })).filter((group) => group.items.length > 0);
}

/** Item navigasi yang cocok dengan pathname (prefix terpanjang). */
export function findActiveNavItem(pathname: string): NavItem | undefined {
  return NAVIGATION.flatMap((group) => group.items)
    .filter((item) => pathname === item.href || pathname.startsWith(`${item.href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0];
}
