import type { Metadata } from "next";
import { mainContentId, site } from "@/config/site";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import ScrollToTopButton from "@/components/layout/ScrollToTopButton";
import { themeInitializationScript } from "@/lib/theme";
import "@/styles/globals.css";
import styles from "./layout.module.css";


export const metadata: Metadata = {
  title: site.title,
  description: site.description,
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // The theme script sets root attributes before React hydrates.
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitializationScript }} />
      </head>
      <body className={styles.shell}>
        <a className={styles.skipLink} href={`#${mainContentId}`}>Skip to content</a>
        <Header />
        <main className={styles.main} id={mainContentId} tabIndex={-1}>{children}</main>
        <Footer />
        <ScrollToTopButton />
      </body>
    </html>
  );
}
