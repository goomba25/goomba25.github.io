import ArchivePage from "@/components/archive/ArchivePage";
import { getArchivePage, getArchivePageNumbers } from "@/lib/archive";

export function generateStaticParams() {
  return getArchivePageNumbers().map((page) => ({ page: String(page) }));
}

export default async function PaginatedArchive({ params }: { params: Promise<{ page: string }> }) {
  const { page: pageParam } = await params;
  const page = Number(pageParam);
  return <ArchivePage {...getArchivePage(page)} page={page} />;
}
