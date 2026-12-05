import Link from "next/link";
import styles from "./Pagination.module.css";

interface PaginationProps {
  currentPage: number;
  pageCount: number;
  basePath: string;
}

export default function Pagination({ currentPage, pageCount, basePath }: PaginationProps) {
  const pageNumbers = Array.from({ length: pageCount }, (_, index) => index + 1);
  const getHref = (page: number) => `${basePath}/page/${page}`;

  return (
    <nav className={styles.pagination}>
      <ul className={styles.pagination_list}>
        {currentPage > 1 && (
          <li>
            <Link href={getHref(currentPage - 1)} className={styles.pagination_link}>
              〈
            </Link>
          </li>
        )}
        {pageNumbers.map((page) => (
          <li key={page}>
            <Link
              href={getHref(page)}
              aria-current={currentPage === page ? "page" : undefined}
              className={currentPage === page
                ? `${styles.pagination_link} ${styles.active}`
                : styles.pagination_link}
            >
              {page}
            </Link>
          </li>
        ))}
        {currentPage < pageCount && (
          <li>
            <Link href={getHref(currentPage + 1)} className={styles.pagination_link}>
              〉
            </Link>
          </li>
        )}
      </ul>
    </nav>
  );
}
