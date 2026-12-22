import { experiencePath } from "@data/experience";
import { projectsPath } from "@data/projects";

export default function AlfredAlternatives() {
  return (
    <p>
      <a href={experiencePath}>Explore my experience</a>,{" "}
      <a href={projectsPath}>browse my projects</a> or{" "}
      <a href="/contact/">contact me directly</a>.
    </p>
  );
}
