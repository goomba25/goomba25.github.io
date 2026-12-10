import Link from "next/link";
import type { ReactNode } from "react";
import PostMeta, { PostTags } from "@/components/posts/PostMeta";
import { getPostHref } from "@/lib/post-path";
import type { PostSummary } from "@/types/post";
import styles from "./PostList.module.css";

interface PostListProps<Post extends PostSummary> {
  posts: readonly Post[];
  renderDetails?: (post: Post) => { title?: ReactNode; excerpt?: ReactNode; extraContent?: ReactNode };
  headingLevel?: "h2" | "h3";
}

export default function PostList<Post extends PostSummary>({
  posts, headingLevel: Heading = "h2", renderDetails,
}: PostListProps<Post>) {
  return (
    <ul className={styles.postList}>
      {posts.map((post) => {
        const { category } = post;
        const details = renderDetails?.(post);
        const title = details?.title ?? post.title;

        return (
          <li key={`${category}/${post.slug}`}>
            <article className={styles.postItem}>
              <PostMeta date={post.date} category={category} />
              <Heading className={styles.postTitle}>
                {category ? (
                  <Link href={getPostHref(category, post.slug)}>{title}</Link>
                ) : title}
              </Heading>
              {post.excerpt.trim() && <p className={styles.postExcerpt}>{details?.excerpt ?? post.excerpt}</p>}
              <PostTags tags={post.tags} />
              {details?.extraContent}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
