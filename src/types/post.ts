export interface PostSummary {
  slug: string;
  title: string;
  date: string;
  excerpt: string;
  category: string;
  tags: readonly string[];
}

export interface Post extends PostSummary {
  content: string;
}
