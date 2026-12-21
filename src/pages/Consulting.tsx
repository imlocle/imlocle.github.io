import { Arrow, PageTitle } from "@components/page/Portfolio";
import { AETHRA_URL } from "@data/experience";

export default function Consulting() {
  return (
    <>
      <PageTitle intro="I do my consulting work through Aethra Systems. If you’d like to talk about technical discovery, architecture, or connecting your systems, you can reach us there.">
        Consulting
      </PageTitle>
      <a className="action" href={AETHRA_URL}>
        Visit Aethra Systems <Arrow external />
      </a>
    </>
  );
}
