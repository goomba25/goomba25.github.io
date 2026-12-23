import rehypeShiki from "@shikijs/rehype";
import { compileMDX } from "next-mdx-remote/rsc";
import { markdownRemarkPlugins } from "./markdown-options";
import type { ReactNode } from "react";
import CopyButton from "@/components/posts/CopyButton";
import { rehypeCopyControls } from "./copy-controls";
import { rehypeHeadingAnchors, type Heading, type MarkupNode } from "./headings";

// Notion Callout은 첫 문단이 아이콘으로 시작하는 인용문으로 저장됩니다.
const calloutIcon = /^(?:[\p{Extended_Pictographic}\p{Regional_Indicator}\p{Emoji_Modifier}\u200d\ufe0f]|[0-9#*]\ufe0f?\u20e3)+(?=\s|$)/u;

function rehypeCallouts() {
  return function visit(node: MarkupNode) {
    node.children?.forEach(visit);
    if (node.tagName !== "blockquote" || !node.children) return;

    const paragraph = node.children.find(child => child.type !== "text");
    if (paragraph?.tagName !== "p" || !paragraph.children) return;
    const first = paragraph.children[0];
    if (first?.type !== "text" || !first.value) return;
    const icon = first.value.match(calloutIcon)?.[0];
    if (!icon) return;

    first.value = first.value.slice(icon.length).trimStart();
    if (!first.value) paragraph.children.shift();
    const content = paragraph.children.length
      ? node.children
      : node.children.filter(child => child !== paragraph);

    node.properties = { ...node.properties, className: ["callout"] };
    node.children = [
      { type: "element", tagName: "span", properties: {}, children: [{ type: "text", value: icon }] },
      { type: "element", tagName: "div", properties: {}, children: content },
    ];
  };
}

export async function renderMarkdown(source: string) {
  const headings: Heading[] = [];
  const { content } = await compileMDX({
    source,
    components: {
      CopyableCodeBlock: ({ children }: { children?: ReactNode }) => (
        <div className="markdown-copy-code" data-copy-code>
          <div className="markdown-copy-toolbar"><CopyButton kind="code" /></div>
          {children}
        </div>
      ),
      CopyHeadingLink: ({ headingId }: { headingId: string }) => (
        <CopyButton kind="heading" headingId={headingId} />
      ),
      table: (props) => (
        <div className="markdown-table-scroll" role="region" aria-label="Table" tabIndex={0}>
          <table {...props} />
        </div>
      ),
      pre: (props) => <pre tabIndex={0} aria-label="Code block" {...props} />,
    },
    options: {
      mdxOptions: {
        remarkPlugins: markdownRemarkPlugins,
        rehypePlugins: [[rehypeHeadingAnchors, headings], [rehypeShiki, {
          // 구문 강조 팔레트는 여기서 교체
          themes: { light: "github-light-high-contrast", dark: "github-dark-high-contrast" },
          defaultColor: false,
          // 밝은 코드 배경에서도 주석이 읽히도록 기본 보조 텍스트 색을 사용
          colorReplacements: { "#66707b": "var(--color-muted)" },
          langs: [],
          lazy: true,
          fallbackLanguage: "text",
          stripEndNewline: false,
        }], rehypeCallouts, rehypeCopyControls],
      },
    },
  });

  return { content, headings };
}
