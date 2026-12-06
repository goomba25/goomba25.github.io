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
  params: { category: string; slug: string };
}) {
  const entry = getPostWithNeighbors(params.category, params.slug);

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
      <PostNavigation category={params.category} previous={previous} next={next} />
    </article>
  );
}
