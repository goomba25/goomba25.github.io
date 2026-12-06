import type { Heading } from "@/lib/headings";
import styles from "./TableOfContents.module.css";

interface Section extends Heading {
  children: Section[];
}

function makeSections(headings: readonly Heading[]) {
  const sections: Section[] = [];
  const parents: Section[] = [];

  for (const heading of headings) {
    while (parents.length && parents[parents.length - 1].level >= heading.level) {
      parents.pop();
    }

    const section: Section = { ...heading, children: [] };
    const siblings = parents[parents.length - 1]?.children ?? sections;
    siblings.push(section);
    parents.push(section);
  }

  return sections;
}

function HeadingList({ sections }: { sections: readonly Section[] }) {
  return (
    <ul className={styles.list}>
      {sections.map(({ id, title, children }) => (
        <li key={id}>
          <a href={`#${encodeURIComponent(id)}`}>{title}</a>
          {children.length > 0 && <HeadingList sections={children} />}
        </li>
      ))}
    </ul>
  );
}

export default function TableOfContents({ headings }: { headings: readonly Heading[] }) {
  if (headings.length === 0) return null;

  return (
    <details className={styles.contents} open>
      <summary className={styles.summary}>Table of Contents</summary>
      <nav aria-label="Table of Contents">
        <HeadingList sections={makeSections(headings)} />
      </nav>
    </details>
  );
}
