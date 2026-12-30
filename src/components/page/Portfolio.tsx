import type { ReactNode } from "react";

import ExternalLink from "@components/page/ExternalLink";
import { experience, experienceAnchor } from "@data/experience";
import {
  featuredProjects,
  type Project,
  projectAnchor,
  projectMark,
  sourceUrl,
} from "@data/projects";
import { stories, storyPath } from "@data/stories";
import type { ReferralContent } from "@utils/referralUrl";

export function Arrow({ external = false }: { external?: boolean }) {
  return (
    <span aria-hidden="true" className="arrow">
      {external ? "↗" : "→"}
    </span>
  );
}

export function PageTitle({
  children,
  label,
  intro,
}: {
  children: ReactNode;
  label?: string;
  intro?: ReactNode;
}) {
  return (
    <header className="page-title gentle-entrance">
      {label && <p className="eyebrow">{label}</p>}
      <h1>
        {children}
        <span className="period" aria-hidden="true">
          .
        </span>
      </h1>
      {intro && <p className="lede">{intro}</p>}
    </header>
  );
}

export function AlfredCallout() {
  return (
    <section className="about-callout">
      <h2>Meet Alfred</h2>
      <p>
        Explore short answers about my engineering experience, projects and
        technical decisions.
      </p>
      <a className="action" href={storyPath("alfred") + "#ask-alfred"}>
        Ask Alfred <Arrow />
      </a>
    </section>
  );
}

export function Portrait({ about = false }: { about?: boolean }) {
  return (
    <div
      className={about ? "portrait portrait-small" : "portrait gentle-entrance"}
    >
      <img
        src="/brand/loc-le-480.webp"
        srcSet="/brand/loc-le-320.webp 320w, /brand/loc-le-480.webp 480w, /brand/loc-le-720.webp 720w, /brand/loc-le-960.webp 960w"
        sizes={
          about
            ? "(max-width: 760px) 256px, 300px"
            : "(max-width: 390px) 68vw, (max-width: 650px) 260px, (max-width: 1134px) 34vw, 344px"
        }
        width="1122"
        height="1402"
        alt="Loc Le"
        loading={about ? "lazy" : "eager"}
        fetchPriority={about ? undefined : "high"}
      />
    </div>
  );
}

export function ExperienceRows({ preview = false }: { preview?: boolean }) {
  return (
    <ul className={preview ? "timeline timeline-preview" : "timeline"}>
      {(preview ? experience.slice(0, 3) : experience).map((role, index) => {
        const story = stories.find(item => item.id === role.story);
        const link = story ? storyPath(story.id) : experienceAnchor(role.id);
        const content = (
          <>
            <img
              className="company-mark"
              src={role.mark}
              alt=""
              loading={preview && index < 2 ? undefined : "lazy"}
            />
            <div className="role-name">
              <h3>{role.name}</h3>
              <p className="meta">{role.dates}</p>
            </div>
            <div className="role-detail">
              <p className="role-title">{role.title}</p>
              {preview && story ? (
                <p className="story-teaser">{story.title}</p>
              ) : (
                <p className="muted">{role.summary}</p>
              )}
              {!preview && role.companyUrl && (
                <ExternalLink
                  className="action"
                  href={role.companyUrl}
                  attribution="experience_company"
                >
                  Visit {role.name} <Arrow external />
                </ExternalLink>
              )}
              {!preview && story && (
                <a className="action" href={link}>
                  {story.title} <Arrow />
                </a>
              )}
            </div>
            {preview && <Arrow />}
          </>
        );
        return (
          <li
            data-reveal={Math.min(index, 3)}
            key={role.id}
            id={preview ? undefined : role.id}
            tabIndex={preview ? undefined : -1}
          >
            {preview ? (
              <a className="role-row" href={link}>
                {content}
              </a>
            ) : (
              <article className="role-row">{content}</article>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function FeaturedProjects({ listing = false }: { listing?: boolean }) {
  return (
    <ul className="project-tiles">
      {featuredProjects.map((project, index) => {
        const artwork = (
          <span className="tile-top">
            <img
              className="project-mark"
              src={projectMark(project.id)}
              alt=""
              width="56"
              height="56"
              loading="lazy"
            />
            <Arrow />
          </span>
        );
        return (
          <li
            key={project.id}
            id={listing ? project.id : undefined}
            data-reveal={index}
            tabIndex={listing ? -1 : undefined}
          >
            <a
              className="project-tile"
              href={
                project.story
                  ? storyPath(project.story)
                  : projectAnchor(project.id)
              }
            >
              {artwork}
              <h3>{project.name}</h3>
              <p>{project.summary}</p>
            </a>
            {listing && project.sources && (
              <div className="tile-sources">
                <SourceLinks
                  sources={project.sources}
                  name={project.name}
                  attribution="projects_sources"
                />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function SourceLinks({
  sources,
  name,
  attribution,
}: {
  sources: NonNullable<Project["sources"]>;
  name: string;
  attribution: ReferralContent;
}) {
  return sources.map(({ slug, label }) => (
    <ExternalLink
      className="action"
      key={slug}
      attribution={attribution}
      href={sourceUrl(slug)}
      aria-label={(label ?? "Source on GitHub") + " for " + name}
    >
      {label ?? "Source on GitHub"} <Arrow external />
    </ExternalLink>
  ));
}
