import ExternalLink from "@components/page/ExternalLink";
import {
  AlfredCallout,
  Arrow,
  FeaturedProjects,
  PageTitle,
  SourceLinks,
} from "@components/page/Portfolio";
import { alfredEnabled } from "@config/alfred";
import { projectAnchor, projectMark, remainingProjects } from "@data/projects";
import { storyPath } from "@data/stories";
import { GITHUB_LINK } from "@utils/constants";

export default function Projects() {
  return (
    <>
      <div className="index-heading">
        <PageTitle
          label="Tools and experiments"
          intro="Sometimes I want to move a file. Sometimes I want to see what my racing data can tell me. Here's what I've built in my own time."
        >
          Personal projects
        </PageTitle>
        <ExternalLink
          className="action index-action"
          href={GITHUB_LINK}
          attribution="projects_github"
        >
          My GitHub <Arrow external />
        </ExternalLink>
      </div>
      <section>
        <h2 className="sr-only">Featured personal projects</h2>
        <FeaturedProjects listing />
      </section>
      {alfredEnabled ? <AlfredCallout /> : <p></p>}
      <section className="more-projects">
        <h2 data-reveal="0">More things I've built</h2>
        <ul className="project-rows">
          {remainingProjects.map((project, index) => (
            <li
              key={project.id}
              id={project.id}
              tabIndex={-1}
              data-reveal={Math.min(index, 3)}
            >
              <img
                className="project-mark"
                src={projectMark(project.id)}
                alt=""
                width="44"
                height="44"
                loading="lazy"
              />
              <h3>{project.name}</h3>
              <div className="project-detail">
                <p>
                  {project.summary}{" "}
                  {project.id === "gt7-telemetry" && (
                    <a href={projectAnchor("apex")}>
                      See the related Apex experiment
                    </a>
                  )}
                </p>
                <div className="actions">
                  {project.story && (
                    <a className="action" href={storyPath(project.story)}>
                      Read the {project.name} story <Arrow />
                    </a>
                  )}
                  {project.sources && (
                    <SourceLinks
                      sources={project.sources}
                      name={project.name}
                      attribution="projects_sources"
                    />
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
