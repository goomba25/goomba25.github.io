import Link from "next/link";
import styles from "./Pagination.module.css";

interface PaginationProps {
  currentPage: number;
  pageCount: number;
  basePath: string;
}

export default function Pagination({ currentPage, pageCount, basePath }: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index + 1);
  const getHref = (page: number) => `${basePath}/page/${page}`;

  return (
    <nav aria-label="Pagination" className={styles.pagination}>
      <ul className={styles.list}>
        <li>
          {currentPage > 1 ? (
            <Link href={getHref(currentPage - 1)} rel="prev">Previous</Link>
          ) : (
            <span role="link" aria-disabled="true">Previous</span>
          )}
        </li>
        {pageNumbers.map((page) => (
          <li key={page}>
            <Link href={getHref(page)} aria-current={currentPage === page ? "page" : undefined}>
              {page}
            </Link>
          </li>
        ))}
        <li>
          {currentPage < pageCount ? (
            <Link href={getHref(currentPage + 1)} rel="next">Next</Link>
          ) : (
            <span role="link" aria-disabled="true">Next</span>
          )}
        </li>
      </ul>
    </nav>
  );
}
