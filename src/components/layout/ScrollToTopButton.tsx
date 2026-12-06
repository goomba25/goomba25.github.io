'use client'

import styles from "./ScrollToTopButton.module.css"

export default function ScrollToTopButton() {


  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"
    })
  }

  return (
    <button type="button" aria-label="Scroll to top" onClick={scrollToTop} className={styles.scrollToTop}>
      ↑
    </button>
  )
}