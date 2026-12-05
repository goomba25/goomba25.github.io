import { notFound } from "next/navigation";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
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

  const { content } = await compileMDX({
    source: post.content,
    components: {
      table: (props) => (
        <div className="markdown-table-scroll" role="region" aria-label="Table" tabIndex={0}>
          <table {...props} />
        </div>
      ),
    },
    options: { mdxOptions: { remarkPlugins: [remarkGfm] } },
  });

  return (
    <article>
      <h1>{post.title}</h1>
      <div>
        <time>{new Date(post.date).toLocaleDateString()}</time>
        <ul>
          {post.categories.map((category) => (
            <li key={category}>{category}</li>
          ))}
        </ul>
      </div>
      <div className="markdown">{content}</div>
    </article>
  );
}
