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
    <>
      <header className={styles.header}>
        <h1>{title}</h1>
        <p>{totalPosts} {totalPosts === 1 ? "post" : "posts"}</p>
      </header>
      {totalPosts === 0 ? (
        <p className={styles.empty}>No posts yet.</p>
      ) : (
        <>
          <PostList posts={posts} category={category} />
          <Pagination currentPage={page} pageCount={pageCount} getHref={(number) => `${basePath}/page/${number}`} />
        </>
      )}
    </>
  );
}
