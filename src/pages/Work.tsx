import { Arrow, PageTitle } from "@components/page/Portfolio";
import { experiencePath } from "@data/experience";
import { projectsPath } from "@data/projects";

export default function Work() {
  return (
    <>
      <PageTitle intro="Find my professional timeline or see the tools I’ve built in my own time.">
        Work
      </PageTitle>
      <div className="actions">
        <a className="button" href={experiencePath}>
          Experience <Arrow />
        </a>
        <a className="action" href={projectsPath}>
          Personal projects <Arrow />
        </a>
      </div>
    </>
  );
}
