import ContactForm from "@components/form/ContactForm";
import { Arrow, PageTitle } from "@components/page/Portfolio";
import { LINKEDIN_LINK } from "@utils/constants";

export default function Contact() {
  return (
    <div className="contact">
      <PageTitle intro="I’d like to hear what you’re working on or what brought you here.">
        Send me a note
      </PageTitle>
      <ContactForm />
      <div className="contact-links">
        <a className="action" href={LINKEDIN_LINK}>
          Find me on LinkedIn <Arrow external />
        </a>
        <a className="action" href="/consulting/">
          Consulting through Aethra Systems <Arrow />
        </a>
      </div>
    </div>
  );
}
