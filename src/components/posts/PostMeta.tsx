import Link from "next/link";
import type { ReactNode } from "react";
import { categories } from "@/config/categories";
import { getTagHref } from "@/lib/tag-path";
import type { PostSummary } from "@/types/post";
import styles from "./PostMeta.module.css";

const dateFormatter = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" });

export function PostCategory({ category: slug }: Pick<PostSummary, "category">) {
  if (!slug) return null;

  const category = categories.find((item) => item.slug === slug);

  return (
    <ul className={styles.labels} aria-label="Categories">
      <li>
        {category ? (
          <Link className={`${styles.label} ${styles.category}`} href={`/archive/${slug}`}>{category.name}</Link>
        ) : (
          <span className={`${styles.label} ${styles.category}`}>{slug}</span>
        )}
      </li>
    </ul>
  );
}

export function PostTags({ tags }: Pick<PostSummary, "tags">) {
  if (tags.length === 0) return null;

  return (
    <ul className={styles.labels} aria-label="Tags">
      {tags.map((tag) => (
        <li key={tag}><Link className={`${styles.label} ${styles.tag}`} href={getTagHref(tag)}>#{" "}{tag}</Link></li>
      ))}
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

export default function PostMeta({ date, category }: Pick<PostSummary, "date" | "category">) {
  if (!date && !category) {
    return null;
  }

  return (
    <div className={styles.meta}>
      <PostCategory category={category} />
      <PostDate date={date} />
    </div>
  );
}
