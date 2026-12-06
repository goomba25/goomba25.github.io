import rehypeShiki from "@shikijs/rehype";
import { compileMDX } from "next-mdx-remote/rsc";
import { markdownRemarkPlugins } from "./markdown-options";
import type { ReactNode } from "react";
import CopyButton from "@/components/posts/CopyButton";
import { rehypeCopyControls } from "./copy-controls";
import { rehypeHeadingAnchors, type Heading } from "./headings";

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
        }], rehypeCopyControls],
      },
    },
  });

  return { content, headings };
}
