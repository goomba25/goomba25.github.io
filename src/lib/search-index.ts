import { serialize } from "next-mdx-remote/serialize";
import { markupProperty, readMarkupText, rehypeHeadingAnchors, type MarkupNode } from "./headings";
import { markdownRemarkPlugins } from "./markdown-options";
import { getAllPosts } from "./posts";
import type { SearchPost, SearchSection } from "./search";

async function indexContent(source: string) {
  let section: SearchSection = { blocks: [] };
  const sections: SearchSection[] = [section];

  await serialize(source, {
    mdxOptions: {
      remarkPlugins: markdownRemarkPlugins,
      rehypePlugins: [[rehypeHeadingAnchors, []], function collectSearchText() {
        return (root: MarkupNode) => {
          function visit(node: MarkupNode) {
            const tag = node.tagName ?? node.name ?? "";
            if (/^h[1-6]$/.test(tag)) {
              section = {
                title: readMarkupText(node).replace(/\s+/g, " ").trim(),
                id: markupProperty(node, "id"),
                blocks: [],
              };
              sections.push(section);
              return;
            }
            if (/^(p|pre|th|td)$/.test(tag) || !node.children?.length) {
              const text = readMarkupText(node).replace(/\s+/g, " ").trim();
              if (text) section.blocks.push({ kind: tag === "pre" ? "Code" : "Body", text });
              return;
            }
            node.children.forEach(visit);
          }
          visit(root);
        };
      }],
    },
  });

  return sections.filter(({ title, blocks }) => title || blocks.length);
}

export async function getSearchIndex(): Promise<SearchPost[]> {
  const indexed = new Set<string>();
  const documents: SearchPost[] = [];

  for (const { title, slug, date, excerpt, categories, content } of getAllPosts()) {
    const category = categories[0];
    const key = `${category}/${slug}`;
    if (!category || indexed.has(key)) continue;

    indexed.add(key);
    documents.push({ title, slug, date, excerpt, categories, sections: await indexContent(content) });
  }

  return documents;
}
