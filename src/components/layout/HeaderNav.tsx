"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Header.module.css";

export default function HeaderNav() {
  const pathname = usePathname();
  const archiveCurrent = pathname === "/archive" ? "page"
    : pathname?.startsWith("/archive/") ? "location" : undefined;

  return (
    <nav aria-label="Main navigation">
      <ul className={styles.list}>
        <li>
          <Link href="/" className={styles.nav_link} aria-current={pathname === "/" ? "page" : undefined}>
            Profile
          </Link>
        </li>
        <li>
          <Link href="/archive" className={styles.nav_link} aria-current={archiveCurrent}>
            Archive
          </Link>
        </li>
      </ul>
    </nav>
  );
}
