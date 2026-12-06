"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import SearchInput from "@/components/search/SearchInput";
import { categories, categoryGroups } from "@/config/categories";
import styles from "./Sidebar.module.css";

export default function Sidebar({ search }: { search?: ReactNode }) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const expanded = pathname !== null && openPath === pathname;
  const categoriesId = useId();
  const category = pathname?.split("/")[2];
  const current = categories.find(({ slug }) => slug === category);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.search}>{search ?? <SearchInput />}</div>
      <button
        className={styles.toggle}
        type="button"
        aria-expanded={expanded}
        aria-controls={categoriesId}
        onClick={() => setOpenPath(expanded ? null : pathname)}
      >
        <span>Categories{current && <span className={styles.current}> · {current.name}</span>}</span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>
      <nav id={categoriesId} aria-label="Categories" className={styles.categories} data-expanded={expanded}>
        {categoryGroups.map(({ title, items }) => (
          <section key={title} className={styles.group}>
            <h2>{title}</h2>
            <ul>
              {items.map(({ slug, name }) => {
                const href = `/archive/${slug}`;
                const active = slug === category;
                return (
                  <li key={slug}>
                    <Link href={href} aria-current={active ? (pathname === href ? "page" : "location") : undefined}>
                      {name}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </nav>
    </aside>
  );
}
