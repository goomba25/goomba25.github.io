import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { getTagSlug } from "./tag-path";
import matter from "gray-matter";
import type { Post } from "@/types/post";

const postsDirectory = path.join(process.cwd(), "_posts");
const postAssetsDirectory = path.join(postsDirectory, "assets");
let buildPosts: readonly Post[] | undefined;

function readPosts(directory: string): Post[] {
  const posts: Post[] = [];

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const filePath = path.join(directory, entry.name);

    if (entry.isDirectory() && entry.name !== ".git" && entry.name !== "node_modules" &&
        filePath !== postAssetsDirectory) {
      posts.push(...readPosts(filePath));
    } else if (entry.isFile() && /\.mdx?$/.test(entry.name)) {
      posts.push(parsePost(filePath));
    }
  }

  return posts;
}

function parsePost(filePath: string): Post {
  const { data, content } = matter(fs.readFileSync(filePath, "utf8"));
  const { title, date, excerpt, category, tags }: Record<string, unknown> = data;
  const relativePath = path.relative(postsDirectory, filePath);

  if (typeof title !== "string") {
    throw new Error(`Missing or invalid title in ${relativePath}`);
  }

  let parsedDate: Date | undefined;
  if (date) {
    if (date instanceof Date) parsedDate = date;
    else if (typeof date === "string" || typeof date === "number") parsedDate = new Date(date);
    else throw new Error(`Invalid date in ${relativePath}`);
  }

  if (parsedDate && Number.isNaN(parsedDate.getTime())) {
    throw new Error(`Invalid date in ${relativePath}`);
  }

  return {
    slug: path.basename(filePath).replace(/\.mdx?$/, ""),
    title,
    date: parsedDate?.toISOString().slice(0, 10) ?? "",
    excerpt: typeof excerpt === "string" ? excerpt : "",
    category: typeof category === "string" ? category : "",
    tags: Array.isArray(tags)
      ? [...new Set(tags.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean))]
      : [],
    content,
  };
}

export const getAllPosts = cache(function getAllPosts(): readonly Post[] {
  if (buildPosts) {
    return buildPosts;
  }

  const posts = readPosts(postsDirectory).sort((first, second) =>
    second.date.localeCompare(first.date) ||
    first.title.localeCompare(second.title, "en", { sensitivity: "base" })
  );

  if (process.env.NODE_ENV === "production") {
    buildPosts = posts;
  }

  return posts;
});

export function getPostsByCategory(category: string): readonly Post[] {
  return getAllPosts().filter((post) => post.category === category);
}

export function getAllTags(posts = getAllPosts()): string[] {
  return [...new Set(posts.flatMap(({ tags }) => tags))].sort((first, second) =>
    first.localeCompare(second, "en", { sensitivity: "base" })
  );
}

export function getPostsByTag(tagSlug: string, posts = getAllPosts()): readonly Post[] {
  return posts.filter(({ tags }) => tags.some((tag) => getTagSlug(tag) === tagSlug));
}

export function getPostWithNeighbors(category: string, slug: string) {
  const seen = new Set<string>();
  const posts = getPostsByCategory(category).filter((post) => {
    if (seen.has(post.slug)) return false;
    seen.add(post.slug);
    return true;
  });
  const index = posts.findIndex((post) => post.slug === slug);
  if (index < 0) return undefined;

  return {
    post: posts[index],
    previous: posts[index + 1],
    next: posts[index - 1],
  };
}
