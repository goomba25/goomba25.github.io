import { notFound } from "next/navigation";
import ArchivePage from "@/components/archive/ArchivePage";
import { getTagArchivePage, getTagArchiveParams } from "@/lib/archive";

export function generateStaticParams() {
  const params = getTagArchiveParams();
  // Static export requires one param. "_" cannot be a tag slug and will return 404.
  return params.length > 0 ? params : [{ tagSlug: "_", page: "1" }];
}

export default async function TagArchive({ params }: { params: Promise<{ tagSlug: string; page: string }> }) {
  const { tagSlug, page } = await params;
  const archive = getTagArchivePage(tagSlug, page);
  if (!archive) notFound();

  return <ArchivePage {...archive} />;
}
