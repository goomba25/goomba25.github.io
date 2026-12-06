import Link from "next/link";
import PostList from "@/components/archive/PostList";
import SearchInput from "@/components/search/SearchInput";
import { getAllPosts } from "@/lib/posts";
import styles from "./profile.module.css";

export default function Home() {
  const recentPosts = getAllPosts().slice(0, 3);

  return (
    <div className={styles.profile}>
      <header className={styles.intro}>
        <h1>서한승 포트폴리오</h1>
        <p>안녕하세요. <br/>
          개발자 서한승입니다.</p>
      </header>
      <div className={styles.search}><SearchInput /></div>
      {recentPosts.length > 0 && (
        <section aria-labelledby="recent-posts">
          <div className={styles.sectionHeader}>
            <h2 id="recent-posts">최근 게시글</h2>
            <Link href="/archive">전체 게시글</Link>
          </div>
          <PostList posts={recentPosts} headingLevel="h3" />
        </section>
      )}
    </div>
  );
}
