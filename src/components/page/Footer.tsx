import { navigation } from "@/routes";
import { GITHUB_LINK, LINKEDIN_LINK } from "@utils/constants";

const contact = navigation.find(item => item.path === "/contact/")!;

export default function Footer() {
  return (
    <footer className="site-footer">
      <span className="footer-title">Get in touch</span>
      <nav aria-label="Footer">
        <a href={GITHUB_LINK}>
          GitHub <span aria-hidden="true">↗</span>
        </a>
        <a href={LINKEDIN_LINK}>
          LinkedIn <span aria-hidden="true">↗</span>
        </a>
        <a href={contact.path}>
          {contact.label} <span aria-hidden="true">→</span>
        </a>
      </nav>
    </footer>
  );
}
