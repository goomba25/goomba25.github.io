import Link from "next/link";
import { site } from "@/config/site";
import ThemeToggle from "@/components/theme/ThemeToggle";
import HeaderNav from "./HeaderNav";
import HeaderStyle from "./Header.module.css";

export default function Header() {
  return (
    <header className={HeaderStyle.global}>
      <div className={HeaderStyle.inner}>
        <Link href="/" className={HeaderStyle.page_name}>
          {site.name}
        </Link>
        <div className={HeaderStyle.actions}>
          <HeaderNav />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
