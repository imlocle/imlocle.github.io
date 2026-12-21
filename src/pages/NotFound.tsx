import { Arrow, PageTitle } from "@components/page/Portfolio";
import { experiencePath } from "@data/experience";
import { projectsPath } from "@data/projects";

export default function NotFound() {
  return (
    <>
      <PageTitle intro="I couldn’t find that page. These links can help you get back on track.">
        Page not found
      </PageTitle>
      <div className="actions">
        <a className="button" href="/">
          Home <Arrow />
        </a>
        <a className="action" href={experiencePath}>
          Experience <Arrow />
        </a>
        <a className="action" href={projectsPath}>
          Personal projects <Arrow />
        </a>
      </div>
    </>
  );
}
