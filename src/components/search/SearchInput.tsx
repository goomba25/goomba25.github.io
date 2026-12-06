"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, type FormEvent } from "react";
import { searchHref } from "@/lib/search";
import styles from "./SearchInput.module.css";

export function SearchQueryInput() {
  const query = useSearchParams().get("q")?.trim() ?? "";
  return <SearchInput key={query} initialQuery={query} />;
}

export default function SearchInput({ initialQuery = "" }: { initialQuery?: string }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const composing = useRef(false);

  useEffect(() => {
    function focusSearch(event: KeyboardEvent) {
      const target = event.target;
      if (
        event.defaultPrevented || event.isComposing || event.altKey || event.shiftKey ||
        !(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k" ||
        (target instanceof HTMLElement && (target.isContentEditable || target.closest("input, textarea, select, [role='textbox']")))
      ) return;

      event.preventDefault();
      input.current?.focus();
    }

    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = input.current?.value.trim();
    if (!query || composing.current) return;

    if (input.current) input.current.value = query;
    router.push(searchHref(query));
  }

  return (
    <form action="/search" role="search" className={styles.form} onSubmit={submit}>
      <input
        ref={input}
        name="q"
        type="search"
        aria-label="Search posts"
        placeholder="Search posts..."
        defaultValue={initialQuery}
        enterKeyHint="search"
        onCompositionStart={() => { composing.current = true; }}
        onCompositionEnd={() => { composing.current = false; }}
        onKeyDown={(event) => {
          if (event.key === "Enter" && (composing.current || event.nativeEvent.isComposing || event.keyCode === 229)) {
            event.preventDefault();
          }
        }}
      />
      <button type="submit" aria-label="Search">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.75" strokeLinecap="round">
          <circle cx="10.5" cy="10.5" r="6" />
          <path d="m15 15 4 4" />
        </svg>
      </button>
    </form>
  );
}
