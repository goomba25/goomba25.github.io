import ArchivePage from "@/components/archive/ArchivePage";
import { categories } from "@/config/categories";
import { getArchivePage, getArchivePageNumbers } from "@/lib/archive";

export function generateStaticParams() {
  return categories.flatMap(({ slug }) =>
    getArchivePageNumbers(slug).map((page) => ({ category: slug, page: String(page) }))
  );
}

export default async function PaginatedCategory({
  params,
}: {
  params: Promise<{ category: string; page: string }>;
}) {
  const { category, page: pageParam } = await params;
  const page = Number(pageParam);
  return <ArchivePage {...getArchivePage(page, category)} page={page} category={category} />;
}
