import { Suspense } from "react";
import ArchiveLayout from "@/components/archive/ArchiveLayout";
import archiveStyles from "@/components/archive/ArchivePage.module.css";
import SearchInput, { SearchQueryInput } from "@/components/search/SearchInput";
import SearchResults from "@/components/search/SearchResults";

export default function SearchPage() {
  return (
    <ArchiveLayout search={<Suspense fallback={<SearchInput />}><SearchQueryInput /></Suspense>}>
      <Suspense fallback={<header className={archiveStyles.header}><h1>Search Results</h1></header>}>
        <SearchResults />
      </Suspense>
      <noscript><p>Enable JavaScript to search posts.</p></noscript>
    </ArchiveLayout>
  );
}
