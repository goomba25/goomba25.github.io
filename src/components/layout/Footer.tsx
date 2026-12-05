import FooterStyle from "./Footer.module.css"

export default function Footer() {
  return (
    <footer className={FooterStyle.global}>
      <p className={FooterStyle.copyright}>
        &copy; Goomba&apos;s github blog. All Rights Reserved.
      </p>
    </footer>
  );
}