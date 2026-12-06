import { categories } from "@/config/categories";
import { getAllPosts, getPostsByCategory } from "./posts";
import { getPageCount, getPageItems } from "./pagination";

function getArchivePosts(category?: string) {
  return category === undefined ? getAllPosts() : getPostsByCategory(category);
}

export function getArchivePageNumbers(category?: string): number[] {
  const pageCount = getPageCount(getArchivePosts(category).length);
  return Array.from({ length: pageCount }, (_, index) => index + 1);
}

export function getArchivePage(page: number, category?: string) {
  const posts = getArchivePosts(category);
  const categoryName = categories.find(({ slug }) => slug === category)?.displayName;

  return {
    title: categoryName ?? category ?? "All Posts",
    totalPosts: posts.length,
    posts: getPageItems(posts, page),
    pageCount: getPageCount(posts.length),
    basePath: category === undefined ? "/archive" : `/archive/${category}`,
  };
}
