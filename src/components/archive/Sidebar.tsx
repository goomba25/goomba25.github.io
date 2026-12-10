"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useId, useState, type ReactNode } from "react";
import SearchInput from "@/components/search/SearchInput";
import { categories, categoryGroups } from "@/config/categories";
import { getTagHref, getTagSlug } from "@/lib/tag-path";
import styles from "./Sidebar.module.css";

interface SidebarProps {
  search?: ReactNode;
  categoryCounts: Record<string, number>;
  tags: readonly { name: string; count: number }[];
}

export default function Sidebar({ search, categoryCounts, tags }: SidebarProps) {
  const pathname = usePathname();
  const [openPath, setOpenPath] = useState<string | null>(null);
  const expanded = pathname !== null && openPath === pathname;
  const categoriesId = useId();
  const [, section, slug] = pathname?.split("/") ?? [];
  const category = section === "archive" ? slug : undefined;
  const selectedTag = section === "tags" ? slug : undefined;
  const current = categories.find(({ slug }) => slug === category);

  return (
    <aside className={styles.sidebar}>
      <div className={styles.panel}>
        <div className={styles.search}>{search ?? <SearchInput />}</div>
        <button
          className={styles.toggle}
          type="button"
          aria-expanded={expanded}
          aria-controls={categoriesId}
          onClick={() => setOpenPath(expanded ? null : pathname)}
        >
          <span>Categories{current && <span className={styles.current}> · {current.name} ({categoryCounts[current.slug] ?? 0})</span>}</span>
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
                        {name} ({categoryCounts[slug] ?? 0})
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </nav>
      </div>
      {tags.length > 0 && (
        <nav className={`${styles.panel} ${styles.tags} ${styles.group}`} aria-label="Tags">
          <h2>Tags</h2>
          <ul>
            {tags.map(({ name, count }) => (
              <li key={name}>
                <Link href={getTagHref(name)} aria-current={getTagSlug(name) === selectedTag ? "location" : undefined}>
                  {name} ({count})
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </aside>
  );
}
