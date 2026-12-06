import Link from "next/link";
import type { ReactNode } from "react";
import PostMeta from "@/components/posts/PostMeta";
import { getPostHref } from "@/lib/post-path";
import type { PostSummary } from "@/types/post";
import styles from "./PostList.module.css";

interface PostListProps<Post extends PostSummary> {
  posts: readonly Post[];
  renderDetails?: (post: Post) => { title?: ReactNode; excerpt?: ReactNode; extraContent?: ReactNode };
  category?: string;
  headingLevel?: "h2" | "h3";
}

export default function PostList<Post extends PostSummary>({
  posts, category, headingLevel: Heading = "h2", renderDetails,
}: PostListProps<Post>) {
  return (
    <ul className={styles.postList}>
      {posts.map((post) => {
        const linkCategory = category ?? post.categories[0];
        const details = renderDetails?.(post);
        const title = details?.title ?? post.title;

        return (
          <li key={`${linkCategory}/${post.slug}`}>
            <article className={styles.postItem}>
              <PostMeta date={post.date} categories={post.categories} />
              <Heading className={styles.postTitle}>
                {linkCategory ? (
                  <Link href={getPostHref(linkCategory, post.slug)}>{title}</Link>
                ) : title}
              </Heading>
              {post.excerpt.trim() && <p className={styles.postExcerpt}>{details?.excerpt ?? post.excerpt}</p>}
              {details?.extraContent}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
