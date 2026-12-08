import ArchivePage from "@/components/archive/ArchivePage";
import { categories } from "@/config/categories";
import { getArchivePage } from "@/lib/archive";

export function generateStaticParams() {
  return categories.map(({ slug }) => ({ category: slug }));
}

export default async function CategoryArchive({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  return <ArchivePage {...getArchivePage(1, category)} page={1} category={category} />;
}
