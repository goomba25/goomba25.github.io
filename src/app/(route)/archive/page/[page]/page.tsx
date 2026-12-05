import ArchivePage from "@/components/archive/ArchivePage";
import { getArchivePage, getArchivePageNumbers } from "@/lib/archive";

export function generateStaticParams() {
  return getArchivePageNumbers().map((page) => ({ page: String(page) }));
}

export default function PaginatedArchive({ params }: { params: { page: string } }) {
  const page = Number(params.page);
  return <ArchivePage {...getArchivePage(page)} page={page} />;
}
