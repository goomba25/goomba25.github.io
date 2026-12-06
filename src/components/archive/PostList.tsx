import Link from "next/link";
import PostMeta from "@/components/posts/PostMeta";
import type { PostSummary } from "@/types/post";
import styles from "./PostList.module.css";

interface PostListProps {
  posts: readonly PostSummary[];
  category?: string;
  headingLevel?: "h2" | "h3";
}

export default function PostList({ posts, category, headingLevel: Heading = "h2" }: PostListProps) {
  return (
    <ul className={styles.postList}>
      {posts.map((post) => {
        const linkCategory = category ?? post.categories[0];

        return (
          <li key={`${linkCategory}/${post.slug}`}>
            <article className={styles.postItem}>
              <PostMeta date={post.date} categories={post.categories} />
              <Heading className={styles.postTitle}>
                {linkCategory ? (
                  <Link href={`/archive/${linkCategory}/${post.slug}`}>{post.title}</Link>
                ) : post.title}
              </Heading>
              {post.excerpt.trim() && <p className={styles.postExcerpt}>{post.excerpt}</p>}
            </article>
          </li>
        );
      })}
    </ul>
  );
}
