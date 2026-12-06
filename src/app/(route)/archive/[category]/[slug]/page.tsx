import { notFound } from "next/navigation";
import PostHeader from "@/components/posts/PostHeader";
import TableOfContents from "@/components/posts/TableOfContents";
import { renderMarkdown } from "@/lib/markdown";
import { getAllPosts, getPost } from "@/lib/posts";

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
  const post = getPost(params.category, params.slug);

  if (!post) {
    notFound();
  }

  const { content, headings } = await renderMarkdown(post.content);

  return (
    <article>
      <PostHeader {...post} />
      <TableOfContents headings={headings} />
      <div className="markdown">{content}</div>
    </article>
  );
}
