import type { ReactNode } from "react";
import ArchiveLayout from "@/components/archive/ArchiveLayout";

export default function Layout({ children }: { children: ReactNode }) {
  return <ArchiveLayout>{children}</ArchiveLayout>;
}
