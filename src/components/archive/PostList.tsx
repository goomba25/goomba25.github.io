import Link from "next/link";
import type { PostSummary } from "@/types/post";
import styles from "./PostList.module.css";

interface PostListProps {
  posts: readonly PostSummary[];
  category?: string;
}

export default function PostList({ posts, category }: PostListProps) {
  return (
    <ul className={styles.postList}>
      {posts.map((post) => {
        const linkCategory = category ?? post.categories[0];

        return (
          <li key={`${post.categories[0]}/${post.slug}`} className={styles.postItem}>
            {linkCategory ? (
              <Link href={`/archive/${linkCategory}/${post.slug}`} className={styles.postTitle}>
                {post.title}
              </Link>
            ) : (
              <span className={styles.postTitle}>{post.title}</span>
            )}
            <p className={styles.postDate}>{new Date(post.date).toLocaleDateString()}</p>
            <p className={styles.postExcerpt}>{post.excerpt}</p>
            <ul>
              {post.categories.map((postCategory) => (
                <li key={postCategory}>{postCategory}</li>
              ))}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}
