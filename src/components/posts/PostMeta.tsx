import Link from "next/link";
import type { ReactNode } from "react";
import { categories } from "@/config/categories";
import type { PostSummary } from "@/types/post";
import styles from "./PostMeta.module.css";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function PostCategories({ categories: slugs }: Pick<PostSummary, "categories">) {
  if (slugs.length === 0) {
    return null;
  }

  return (
    <ul className={styles.categories} aria-label="Categories">
      {Array.from(new Set(slugs), (slug) => {
        const category = categories.find((item) => item.slug === slug);
        return (
          <li key={slug}>
            {category ? (
              <Link className={styles.tag} href={`/archive/${slug}`}>{category.name}</Link>
            ) : (
              <span className={styles.tag}>{slug}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

interface PostDateProps extends Pick<PostSummary, "date"> {
  icon?: ReactNode;
}

export function PostDate({ date, icon }: PostDateProps) {
  if (!date) {
    return null;
  }

  return (
    <time dateTime={date}>
      {icon}
      {dateFormatter.format(new Date(date))}
    </time>
  );
}

export default function PostMeta({ date, categories }: Pick<PostSummary, "date" | "categories">) {
  if (!date && categories.length === 0) {
    return null;
  }

  return (
    <div className={styles.meta}>
      <PostCategories categories={categories} />
      <PostDate date={date} />
    </div>
  );
}
