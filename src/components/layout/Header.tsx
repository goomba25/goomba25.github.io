import Link from "next/link";
import { site } from "@/config/site";
import ThemeToggle from "@/components/theme/ThemeToggle";
import HeaderStyle from "./Header.module.css";

export default function Header() {
  return (
    <header className={HeaderStyle.global}>
      <div className={HeaderStyle.inner}>
        <Link href="/" className={HeaderStyle.page_name}>
          {site.name}
        </Link>
        <div className={HeaderStyle.actions}>
          <nav>
            <ul className={HeaderStyle.list}>
              <li>
                <Link href="/" className={HeaderStyle.nav_link}>Profile</Link>
              </li>
              <li>
                <Link href="/archive" className={HeaderStyle.nav_link}>Archive</Link>
              </li>
            </ul>
          </nav>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
