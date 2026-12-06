import { categories } from "@/config/categories";
import type { PostSummary } from "@/types/post";

export interface SearchBlock {
  kind: "Body" | "Code";
  text: string;
}

export interface SearchSection {
  title?: string;
  id?: string;
  blocks: SearchBlock[];
}

export interface SearchPost extends PostSummary {
  sections: SearchSection[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object";
}

function isSearchSection(value: unknown): value is SearchSection {
  return isRecord(value) && (value.title === undefined || typeof value.title === "string")
    && (value.id === undefined || typeof value.id === "string")
    && Array.isArray(value.blocks) && value.blocks.every((block: unknown) =>
      isRecord(block) && (block.kind === "Body" || block.kind === "Code") && typeof block.text === "string"
    );
}

export function isSearchIndex(value: unknown): value is SearchPost[] {
  return Array.isArray(value) && value.every((post: unknown) =>
    isRecord(post) && typeof post.slug === "string" && typeof post.title === "string"
    && typeof post.date === "string" && (!post.date || !Number.isNaN(Date.parse(post.date)))
    && typeof post.excerpt === "string"
    && Array.isArray(post.categories) && post.categories.length > 0
    && post.categories.every((category: unknown) => typeof category === "string" && category.length > 0)
    && Array.isArray(post.sections) && post.sections.every(isSearchSection)
  );
}

export function searchHref(query: string, page = 1) {
  const params = new URLSearchParams({ q: query });
  if (page > 1) params.set("page", String(page));
  return `/search?${params}`;
}

export function readSearchPage(page: string | null, pageCount: number) {
  const number = Number(page);
  return /^\d+$/.test(page ?? "") && Number.isSafeInteger(number) && number >= 1 && number <= pageCount
    ? number : 1;
}

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase();
}

function categoryNames(post: SearchPost) {
  return post.categories.map((slug) => {
    const category = categories.find((item) => item.slug === slug);
    return category ? `${slug} ${category.name} ${category.displayName}` : slug;
  });
}

function searchFields(post: SearchPost) {
  const headings = post.sections.map(({ title }) => title ?? "").join(" ");
  const body = post.sections.flatMap(({ blocks }) => blocks.map(({ text }) => text)).join(" ");
  return [post.title, categoryNames(post).join(" "), post.excerpt, headings, body].map(normalize);
}

export function getSearchTerms(query: string) {
  return [...new Set(normalize(query).trim().split(/\s+/).filter(Boolean))];
}

export function findPosts(posts: readonly SearchPost[], query: string) {
  const terms = getSearchTerms(query);
  if (terms.length === 0) return [];

  const matches = posts.flatMap((post) => {
    const fields = searchFields(post);
    const score = fields.map(() => 0);

    for (const term of terms) {
      const priority = fields.findIndex((field) => field.includes(term));
      if (priority < 0) return [];
      score[priority]++;
    }

    return [{ post, score }];
  });

  // 점수가 같으면 안정 정렬로 인덱스의 기존 게시글 순서를 유지합니다.
  return matches.sort((a, b) => {
    for (const [index, count] of b.score.entries()) {
      if (count !== a.score[index]) return count - a.score[index];
    }
    return 0;
  }).map(({ post }) => post);
}

interface TextMatch {
  start: number;
  end: number;
}

const segmenter = typeof Intl.Segmenter === "function"
  ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
  : undefined;

export function matchText(text: string, terms: readonly string[]): TextMatch[] {
  const normalized = normalize(text);
  if (!terms.some((term) => normalized.includes(term))) return [];

  // 정규화로 문자 길이가 달라질 수 있으므로 정규화된 위치를 원문의 글자 단위로 되돌립니다.
  const starts: number[] = [];
  const ends: number[] = [];
  let offset = 0;
  for (const { segment } of segmenter?.segment(text) ?? Array.from(text, (segment) => ({ segment }))) {
    for (let i = 0; i < normalize(segment).length; i++) {
      starts.push(offset);
      ends.push(offset + segment.length);
    }
    offset += segment.length;
  }

  return terms.flatMap((term) => {
    const matches: TextMatch[] = [];
    for (let index = normalized.indexOf(term); index >= 0; index = normalized.indexOf(term, index + term.length)) {
      matches.push({ start: starts[index], end: ends[index + term.length - 1] });
    }
    return matches;
  }).sort((a, b) => a.start - b.start || b.end - a.end);
}

const contextBefore = 40;
const snippetLength = 144;
const snippetLimit = 2;

interface Snippet {
  kind: SearchBlock["kind"];
  text: string;
  section: SearchSection;
  terms: Set<string>;
}

function snippetsForBlock(block: SearchBlock, section: SearchSection, terms: readonly string[]) {
  const matches = matchText(block.text, terms);
  const snippets: Snippet[] = [];
  let previousEnd = 0;

  for (const match of matches) {
    if (match.end <= previousEnd) continue;
    const before = Array.from(block.text.slice(0, match.start)).slice(-contextBefore).join("");
    const rest = Array.from(block.text.slice(match.start)).slice(0, snippetLength - contextBefore).join("");
    const start = match.start - before.length;
    const end = match.start + rest.length;
    previousEnd = end;

    snippets.push({
      kind: block.kind,
      text: `${start > 0 ? "…" : ""}${(before + rest).trim()}${end < block.text.length ? "…" : ""}`,
      section,
      terms: new Set(terms.filter((term) => normalize(before + rest).includes(term))),
    });
  }

  return snippets;
}

export function getSearchDetails(post: SearchPost, terms: readonly string[]) {
  const locations: string[] = [];
  for (const [label, text] of [
    ["Title", post.title],
    ["Category", categoryNames(post).join(" ")],
    ["Description", post.excerpt],
    ["Heading", post.sections.map(({ title }) => title ?? "").join(" ")],
  ]) {
    if (terms.some((term) => normalize(text).includes(term))) locations.push(label);
  }

  const candidates = post.sections.flatMap((section) =>
    section.blocks.flatMap((block) => snippetsForBlock(block, section, terms))
  );
  for (const kind of ["Body", "Code"]) {
    if (candidates.some((snippet) => snippet.kind === kind)) locations.push(kind);
  }

  const snippets: Snippet[] = [];
  const covered = new Set<string>();
  while (snippets.length < snippetLimit && candidates.length > 0) {
    const score = (candidate: Snippet) => [...candidate.terms].filter((term) => !covered.has(term)).length;
    candidates.sort((a, b) => score(b) - score(a)
      || Number(b.kind !== snippets[0]?.kind) - Number(a.kind !== snippets[0]?.kind)
      || b.terms.size - a.terms.size);
    const [next] = candidates.splice(0, 1);
    if (snippets[0]?.kind === next.kind && score(next) === 0) break;
    snippets.push(next);
    next.terms.forEach((term) => covered.add(term));
  }

  const heading = post.sections.find(({ title }) => title && terms.some((term) => normalize(title).includes(term)));
  return { locations, snippets, heading };
}
