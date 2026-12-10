import type { ReactNode } from "react";
import { getAllPosts, getAllTags } from "@/lib/posts";
import Sidebar from "./Sidebar";
import styles from "./ArchiveLayout.module.css";

export default function ArchiveLayout({ children, search }: { children: ReactNode; search?: ReactNode }) {
  const posts = getAllPosts();
  const categoryCounts = new Map<string, number>();
  const tagCounts = new Map<string, number>();

  for (const { category, tags } of posts) {
    categoryCounts.set(category, (categoryCounts.get(category) ?? 0) + 1);
    for (const tag of tags) {
      tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    }
  }

  const tags = getAllTags(posts).map((name) => ({ name, count: tagCounts.get(name) ?? 0 }));

  return (
    <div className={styles.layout}>
      <Sidebar search={search} categoryCounts={Object.fromEntries(categoryCounts)} tags={tags} />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
