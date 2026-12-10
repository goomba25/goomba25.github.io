import type { PostSummary } from "@/types/post";
import { PostCategory, PostDate, PostTags } from "./PostMeta";
import styles from "./PostHeader.module.css";

export default function PostHeader({ title, date, category, excerpt, tags }: Pick<PostSummary, "title" | "date" | "category" | "excerpt" | "tags">) {
  return (
    <header className={styles.header}>
      <PostCategory category={category} />
      <h1>{title}</h1>
      {excerpt.trim() && <p>{excerpt}</p>}
      <PostTags tags={tags} />
      <PostDate
        date={date}
        icon={(
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="4" y="6" width="16" height="14" rx="2" />
            <path d="M8 4v4m8-4v4M4 10h16" />
          </svg>
        )}
      />
    </header>
  );
}
