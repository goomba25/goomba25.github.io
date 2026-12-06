import { mainContentId, tableOfContentsLevels } from "@/config/site";

export interface Heading {
  id: string;
  title: string;
  level: number;
}

interface Expression {
  data?: { estree?: { body: Array<{ expression?: { type: string; value?: unknown } }> } };
}

export interface MarkupNode extends Expression {
  type: string;
  tagName?: string;
  name?: string | null;
  children?: MarkupNode[];
  value?: string;
  properties?: Record<string, unknown>;
  attributes?: Array<{ type: string; name?: string; value?: string | Expression | null }>;
}

function literalText(value: unknown): string | undefined {
  return typeof value === "string" || typeof value === "number" ? String(value) : undefined;
}

function expressionText(expression: Expression) {
  const literal = expression.data?.estree?.body[0]?.expression;
  return literal?.type === "Literal" ? literalText(literal.value) : undefined;
}

export function markupProperty(node: MarkupNode, name: string) {
  const attribute = node.attributes?.find((entry) => entry.name === name);
  const value = attribute?.value ?? node.properties?.[name];
  return value && typeof value === "object" ? expressionText(value as Expression) : literalText(value);
}

export function readMarkupText(node: MarkupNode): string {
  if (node.type === "text") return node.value ?? "";
  if (node.type === "mdxTextExpression" || node.type === "mdxFlowExpression") {
    return expressionText(node) ?? "";
  }

  const tag = node.tagName ?? node.name;
  if (tag === "img") return markupProperty(node, "alt") ?? "";
  if (tag === "br") return " ";
  return node.children?.map(readMarkupText).join("") ?? "";
}

export function rehypeHeadingAnchors(headings: Heading[]) {
  return (root: MarkupNode) => {
    const candidates: { node: MarkupNode; level: number; id?: string }[] = [];
    const occupied = new Set([mainContentId]);

    function visit(node: MarkupNode, inFootnotes = false) {
      const tag = node.tagName ?? node.name ?? "";
      const id = markupProperty(node, "id");
      const legacyName = tag === "a" ? markupProperty(node, "name") : undefined;
      if (id) occupied.add(id);
      if (legacyName) occupied.add(legacyName);

      const footnotes = inFootnotes || node.properties?.dataFootnotes !== undefined;
      if (!footnotes && /^h[1-6]$/.test(tag)) {
        candidates.push({ node, level: Number(tag[1]), id });
      }
      for (const child of node.children ?? []) visit(child, footnotes);
    }

    visit(root);
    for (const { node, level, id: explicitId } of candidates) {
      const title = readMarkupText(node).replace(/\s+/g, " ").trim();
      let id = explicitId;
      if (!id) {
        // JSX에서 실행 중 결정되는 ID와 spread는 작성자 설정을 우선합니다.
        if (node.attributes?.some((attribute) => attribute.name === "id" || attribute.type === "mdxJsxExpressionAttribute")) {
          continue;
        }
        const base = title.normalize("NFKC").toLowerCase()
          .replace(/[^\p{L}\p{M}\p{N}_-]+/gu, "-")
          .replace(/^-+|-+$/g, "") || "section";
        id = base;
        for (let suffix = 2; occupied.has(id); suffix++) id = `${base}-${suffix}`;
        occupied.add(id);

        if (node.attributes) {
          node.attributes.push({ type: "mdxJsxAttribute", name: "id", value: id });
        } else {
          node.properties = { ...node.properties, id };
        }
      }

      if (title && level >= tableOfContentsLevels.min && level <= tableOfContentsLevels.max) {
        headings.push({ id, title, level });
      }
    }
  };
}
