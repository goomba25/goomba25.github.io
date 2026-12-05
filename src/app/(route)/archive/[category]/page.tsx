import ArchivePage from "@/components/archive/ArchivePage";
import { categories } from "@/config/categories";
import { getArchivePage } from "@/lib/archive";

export function generateStaticParams() {
  return categories.map(({ slug }) => ({ category: slug }));
}

export default function CategoryArchive({ params }: { params: { category: string } }) {
  const { category } = params;
  return <ArchivePage {...getArchivePage(1, category)} page={1} category={category} />;
}
