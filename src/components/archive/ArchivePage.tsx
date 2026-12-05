import type { PostSummary } from "@/types/post";
import Pagination from "./Pagination";
import PostList from "./PostList";
import styles from "./ArchivePage.module.css";

interface ArchivePageProps {
  title: string;
  totalPosts: number;
  posts: readonly PostSummary[];
  page: number;
  pageCount: number;
  basePath: string;
  category?: string;
}

export default function ArchivePage({
  title,
  totalPosts,
  posts,
  page,
  pageCount,
  basePath,
  category,
}: ArchivePageProps) {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>{title} ({totalPosts})</h1>
      {category !== undefined && totalPosts === 0 ? (
        <p className={styles.noPostsMessage}>No Post.</p>
      ) : (
        <>
          <PostList posts={posts} category={category} />
          <Pagination currentPage={page} pageCount={pageCount} basePath={basePath} />
        </>
      )}
    </div>
  );
}
