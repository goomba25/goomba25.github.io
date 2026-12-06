import { markupProperty, type MarkupNode } from "./headings";

// Run after anchors and highlighting so controls are never part of the title or code source.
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
