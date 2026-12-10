import { getTagSlug } from "./tag-path";
import { categories } from "@/config/categories";
import { getAllPosts, getAllTags, getPostsByCategory, getPostsByTag } from "./posts";
import { getPageCount, getPageItems } from "./pagination";

function getArchivePosts(category?: string) {
  return category === undefined ? getAllPosts() : getPostsByCategory(category);
}

export function getArchivePageNumbers(category?: string): number[] {
  return getPageNumbers(getArchivePosts(category).length);
}

export function getArchivePage(page: number, category?: string) {
  const posts = getArchivePosts(category);
  const categoryName = categories.find(({ slug }) => slug === category)?.displayName;

  return getArchivePageData(posts, page, categoryName ?? category ?? "All Posts",
    category === undefined ? "/archive" : `/archive/${category}`);
}

export function getTagArchiveParams() {
  const posts = getAllPosts();
  return getAllTags(posts).flatMap((tag) => {
    const tagSlug = getTagSlug(tag);
    return getPageNumbers(getPostsByTag(tagSlug, posts).length).map((page) => ({
      tagSlug,
      page: String(page),
    }));
  });
}

export function getTagArchivePage(tagSlug: string, pageParam: string) {
  const page = Number(pageParam);
  if (!Number.isSafeInteger(page) || page < 1 || String(page) !== pageParam) return undefined;

  const posts = getPostsByTag(tagSlug);
  const tag = posts[0]?.tags.find((name) => getTagSlug(name) === tagSlug);
  if (!tag || page > getPageCount(posts.length)) return undefined;

  return { ...getArchivePageData(posts, page, tag, `/tags/${tagSlug}`), page };
}

function getPageNumbers(totalPosts: number) {
  return Array.from({ length: getPageCount(totalPosts) }, (_, index) => index + 1);
}

function getArchivePageData(posts: ReturnType<typeof getAllPosts>, page: number, title: string, basePath: string) {
  return {
    title,
    totalPosts: posts.length,
    posts: getPageItems(posts, page),
    pageCount: getPageCount(posts.length),
    basePath,
  };
}
