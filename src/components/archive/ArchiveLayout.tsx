import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import styles from "./ArchiveLayout.module.css";

export default function ArchiveLayout({ children, search }: { children: ReactNode; search?: ReactNode }) {
  return (
    <div className={styles.layout}>
      <Sidebar search={search} />
      <div className={styles.content}>{children}</div>
    </div>
  );
}
