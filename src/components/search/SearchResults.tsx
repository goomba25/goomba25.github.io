"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Pagination from "@/components/archive/Pagination";
import PostList from "@/components/archive/PostList";
import { getPostHref } from "@/lib/post-path";
import { getPageCount, getPageItems } from "@/lib/pagination";
import SearchSnippet, { HighlightedText } from "./SearchSnippet";
import { findPosts, getSearchDetails, getSearchTerms, isSearchIndex, readSearchPage, searchHref, type SearchPost } from "@/lib/search";
import styles from "@/components/archive/ArchivePage.module.css";

let indexRequest: Promise<SearchPost[]> | undefined;

function loadIndex() {
  indexRequest ??= fetch("/search/index.json", { cache: "no-cache" }).then(async (response) => {
    if (!response.ok) throw new Error("Search index unavailable");
    const posts: unknown = await response.json();
    if (!isSearchIndex(posts)) throw new Error("Invalid search index");
    return posts;
  }).catch((error: unknown) => {
    indexRequest = undefined;
    throw error;
  });

  return indexRequest;
}

export default function SearchResults() {
  const params = useSearchParams();
  const query = params.get("q")?.trim() ?? "";
  const hasQuery = Boolean(query);
  const [index, setIndex] = useState<SearchPost[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!hasQuery) return;
    let active = true;

    loadIndex().then((posts) => {
      if (active) {
        setIndex(posts);
        setFailed(false);
      }
    }, () => {
      if (active) setFailed(true);
    });

    return () => { active = false; };
  }, [hasQuery, attempt]);

  const matches = useMemo(() => index ? findPosts(index, query) : [], [index, query]);
  const terms = getSearchTerms(query);
  const pageCount = getPageCount(matches.length);
  const page = readSearchPage(params.get("page"), pageCount);

  const status = !hasQuery ? "Enter a search term."
    : failed ? "Search data could not be loaded."
    : !index ? "Loading search results…"
    : matches.length === 0 ? "No posts found."
    : null;

  return (
    <>
      <header className={styles.header} aria-live="polite">
        <h1>Search Results</h1>
        {hasQuery && (
          <p>{index ? `${matches.length} ${matches.length === 1 ? "result" : "results"} for` : "Search for"} “{query}”</p>
        )}
      </header>
      {status ? (
        <div className={styles.empty} role="status">
          {status}
          {hasQuery && failed && (
            <> <button type="button" onClick={() => { setFailed(false); setAttempt((previous) => previous + 1); }}>Retry</button></>
          )}
        </div>
      ) : (
        <>
          <PostList
            posts={getPageItems(matches, page)}
            renderDetails={(post) => ({
              title: <HighlightedText text={post.title} terms={terms} />,
              excerpt: <HighlightedText text={post.excerpt} terms={terms} />,
              extraContent: (
                <SearchSnippet details={getSearchDetails(post, terms)} terms={terms}
                  href={getPostHref(post.categories[0], post.slug)} />
              ),
            })}
          />
          <Pagination currentPage={page} pageCount={pageCount} getHref={(number) => searchHref(query, number)} />
        </>
      )}
    </>
  );
}
