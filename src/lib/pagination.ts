const postsPerPage = 5;

export function getPageCount(totalPosts: number) {
  return Math.ceil(totalPosts / postsPerPage);
}

export function getPageItems<T>(items: readonly T[], page: number) {
  const start = (page - 1) * postsPerPage;
  return items.slice(start, start + postsPerPage);
}
