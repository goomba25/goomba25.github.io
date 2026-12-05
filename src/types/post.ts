export interface PostSummary {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  categories: readonly string[];
}

export interface Post extends PostSummary {
  content: string;
}
