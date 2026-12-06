import { markupProperty, type MarkupNode } from "./headings";

// 앵커 생성과 구문 강조 후에 실행해 버튼이 제목이나 코드 원문에 포함되지 않도록 합니다.
export function rehypeCopyControls() {
  return (root: MarkupNode) => {
    function visit(node: MarkupNode): MarkupNode {
      const tag = node.tagName ?? node.name ?? "";

      if (tag === "pre") {
        return { type: "mdxJsxFlowElement", name: "CopyableCodeBlock", attributes: [], children: [node] };
      }

      node.children = node.children?.map(visit);
      if (/^h[1-6]$/.test(tag)) {
        const id = markupProperty(node, "id");
        if (id && node.children) {
          node.children.push({
            type: "mdxJsxTextElement",
            name: "CopyHeadingLink",
            attributes: [{ type: "mdxJsxAttribute", name: "headingId", value: id }],
            children: [],
          });
        }
      }

      return node;
    }

    visit(root);
  };
}
