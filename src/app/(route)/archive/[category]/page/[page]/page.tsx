import ArchivePage from "@/components/archive/ArchivePage";
import { categories } from "@/config/categories";
import { getArchivePage, getArchivePageNumbers } from "@/lib/archive";

export function generateStaticParams() {
  return categories.flatMap(({ slug }) =>
    getArchivePageNumbers(slug).map((page) => ({ category: slug, page: String(page) }))
  );
}

export default function PaginatedCategory({
  params,
}: {
  params: { category: string; page: string };
}) {
  const { category } = params;
  const page = Number(params.page);
  return <ArchivePage {...getArchivePage(page, category)} page={page} category={category} />;
}
