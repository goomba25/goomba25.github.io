import Link from "next/link";
import { getPostHref } from "@/lib/post-path";
import type { PostSummary } from "@/types/post";
import styles from "./PostNavigation.module.css";

interface PostNavigationProps {
  category: string;
  previous?: Pick<PostSummary, "title" | "slug">;
  next?: Pick<PostSummary, "title" | "slug">;
}

export default function PostNavigation({ category, previous, next }: PostNavigationProps) {
  if (!previous && !next) return null;

  return (
    <nav className={styles.navigation} aria-label="Post navigation">
      {(["prev", "next"] as const).map((direction) => {
        const post = direction === "prev" ? previous : next;
        const content = (
          <>
            <span className={styles.label}>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d={direction === "prev" ? "M19 12H5m7 7-7-7 7-7" : "M5 12h14m-7-7 7 7-7 7"} />
              </svg>
              {direction === "prev" ? "Previous Post" : "Next Post"}
            </span>
            <span className={styles.title}>{post?.title ?? "No post"}</span>
          </>
        );

        return post ? (
          <Link key={direction} className={styles.card} data-direction={direction}
            rel={direction} href={getPostHref(category, post.slug)}>
            {content}
          </Link>
        ) : (
          <div key={direction} className={`${styles.card} ${styles.empty}`} data-direction={direction}>
            {content}
          </div>
        );
      })}
    </nav>
  );
}
