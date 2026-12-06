import { Fragment } from "react";
import { getSearchDetails, matchText } from "@/lib/search";
import styles from "./SearchSnippet.module.css";

export function HighlightedText({ text, terms }: { text: string; terms: readonly string[] }) {
  const ranges: { start: number; end: number }[] = [];

  for (const match of matchText(text, terms)) {
    const previous = ranges[ranges.length - 1];
    if (previous && match.start < previous.end) {
      previous.end = Math.max(previous.end, match.end);
    } else {
      ranges.push({ start: match.start, end: match.end });
    }
  }

  return (
    <>
      {ranges.map(({ start, end }, index) => (
        <Fragment key={start}>
          {text.slice(ranges[index - 1]?.end ?? 0, start)}
          <mark className={styles.match}>{text.slice(start, end)}</mark>
        </Fragment>
      ))}
      {text.slice(ranges[ranges.length - 1]?.end ?? 0)}
    </>
  );
}

function SectionLink({ section, href, terms }: {
  section: { title?: string; id?: string };
  href: string;
  terms: readonly string[];
}) {
  if (!section.title) return null;
  const label = <HighlightedText text={section.title} terms={terms} />;
  return section.id ? <a href={`${href}#${encodeURIComponent(section.id)}`}>{label}</a> : label;
}

export default function SearchSnippet({ details, href, terms }: {
  details: ReturnType<typeof getSearchDetails>;
  href: string;
  terms: readonly string[];
}) {
  const { locations, snippets, heading } = details;
  const hasBodyMatch = locations.includes("Body");
  const labels = locations.filter((label) => label !== "Title" && label !== "Body" && !(hasBodyMatch && label === "Heading"));

  const showHeading = !hasBodyMatch && !snippets.some(({ section }) => section === heading) ? heading : undefined;
  if (labels.length === 0 && snippets.length === 0 && !showHeading) return null;

  return (
    <div className={styles.context}>
      {labels.length > 0 && <p>Matches in {labels.join(", ")}</p>}
      {showHeading && (
        <p><SectionLink section={showHeading} href={href} terms={terms} /></p>
      )}
      {snippets.map(({ kind, text, section }, index) => (
        <div className={styles.snippet} key={index}>
          {kind === "Code" && (
            <p>Code{section.title && <> · <SectionLink section={section} href={href} terms={terms} /></>}</p>
          )}
          <p><HighlightedText text={text} terms={terms} /></p>
        </div>
      ))}
    </div>
  );
}
