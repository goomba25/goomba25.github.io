import { notFound } from "next/navigation";
import PostNavigation from "@/components/posts/PostNavigation";
import PostHeader from "@/components/posts/PostHeader";
import TableOfContents from "@/components/posts/TableOfContents";
import { renderMarkdown } from "@/lib/markdown";
import { getAllPosts, getPostWithNeighbors } from "@/lib/posts";

export function generateStaticParams() {
  return getAllPosts().flatMap(({ categories, slug }) =>
    Array.from(new Set(categories), (category) => ({ category, slug }))
  );
}

export default async function PostPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category, slug } = await params;
  const entry = getPostWithNeighbors(category, slug);

  if (!entry) {
    notFound();
  }

  const { post, previous, next } = entry;
  const { content, headings } = await renderMarkdown(post.content);

  return (
    <article>
      <PostHeader {...post} />
      <TableOfContents headings={headings} />
      <div className="markdown">{content}</div>
      <PostNavigation category={category} previous={previous} next={next} />
    </article>
  );
}
