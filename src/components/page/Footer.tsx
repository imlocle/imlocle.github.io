import { navigation } from "@/routes";
import ExternalLink from "@components/page/ExternalLink";
import { GITHUB_LINK, LINKEDIN_LINK } from "@utils/constants";

const contact = navigation.find(item => item.path === "/contact/")!;

export default function Footer() {
  return (
    <footer className="site-footer">
      <span className="footer-title">Get in touch</span>
      <nav aria-label="Footer">
        <ExternalLink href={GITHUB_LINK} attribution="site_footer">
          GitHub <span aria-hidden="true">↗</span>
        </ExternalLink>
        <ExternalLink href={LINKEDIN_LINK} attribution="site_footer">
          LinkedIn <span aria-hidden="true">↗</span>
        </ExternalLink>
        <a href={contact.path}>
          {contact.label} <span aria-hidden="true">→</span>
        </a>
      </nav>
    </footer>
  );
}
