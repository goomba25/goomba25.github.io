import { categories } from "@/config/categories";
import { getAllPosts, getPostsByCategory } from "./posts";

const postsPerPage = 5;

function getArchivePosts(category?: string) {
  return category === undefined ? getAllPosts() : getPostsByCategory(category);
}

function getPageCount(totalPosts: number): number {
  return Math.ceil(totalPosts / postsPerPage);
}

export function getArchivePageNumbers(category?: string): number[] {
  const pageCount = getPageCount(getArchivePosts(category).length);
  return Array.from({ length: pageCount }, (_, index) => index + 1);
}

export function getArchivePage(page: number, category?: string) {
  const posts = getArchivePosts(category);
  const categoryName = categories.find(({ slug }) => slug === category)?.displayName;
  const start = (page - 1) * postsPerPage;

  return {
    title: categoryName ?? category ?? "All Posts",
    totalPosts: posts.length,
    posts: posts.slice(start, start + postsPerPage),
    pageCount: getPageCount(posts.length),
    basePath: category === undefined ? "/archive" : `/archive/${category}`,
  };
}
