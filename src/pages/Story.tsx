import { lazy, Suspense, useState } from "react";

import CompanyCoverage from "@components/page/CompanyCoverage";
import { Arrow, SourceLinks } from "@components/page/Portfolio";
import CaseStudyIllustration from "@components/story/CaseStudyIllustrations";
import { relatedStories, type Story, storyPath } from "@data/stories";
import AlfredAlternatives from "@components/feature/AlfredAlternatives";
import { alfredConfig, alfredEnabled } from "@config/alfred";
import { PAUSED, UNAVAILABLE } from "@utils/alfredApi";

const AlfredChat = lazy(() => import("@components/feature/AlfredChat"));

const LocalAlfred =
  import.meta.env.ALFRED_DEV_SERVER &&
  import.meta.env.DEV &&
  import.meta.env.VITE_ALFRED_MOCK === "true"
    ? lazy(() => import("@components/feature/LocalAlfred"))
    : null;

function AlfredDemo() {
  const [opened, setOpened] = useState(false);
  if (
    LocalAlfred &&
    typeof window !== "undefined" &&
    window.location.origin === "http://localhost:5173"
  ) {
    return (
      <Suspense fallback={<p role="status">Loading the local demo…</p>}>
        <LocalAlfred />
      </Suspense>
    );
  }
  return (
    <section className="demo-panel" id="ask-alfred" tabIndex={-1}>
      <h2>Ask Alfred</h2>
      <p>
        This demo allows up to five questions per UTC day per network address.
        Please avoid sharing sensitive information. Alfred answers each question
        independently, and AI-generated answers may contain inaccuracies.
      </p>
      {!alfredConfig ? (
        <>
          <br />
          <p>{alfredEnabled ? UNAVAILABLE : PAUSED}</p>
          <AlfredAlternatives />
        </>
      ) : opened ? (
        <Suspense fallback={<p role="status">Loading the demo…</p>}>
          <AlfredChat
            endpoint={alfredConfig.endpoint}
            siteKey={alfredConfig.siteKey}
          />
        </Suspense>
      ) : (
        <button
          type="button"
          className="button"
          onClick={() => setOpened(true)}
        >
          Open the demo
        </button>
      )}
    </section>
  );
}

export default function StoryPage({ story }: { story: Story }) {
  const related = relatedStories(story);
  return (
    <article className="story">
      <nav aria-label="Breadcrumb" className="breadcrumb">
        <a href={story.parentPath}>{story.parentName}</a>
        <span aria-hidden="true">/</span>
        <span>{story.name}</span>
      </nav>
      <header>
        <div className="story-identity gentle-entrance">
          <img src={story.mark} alt="" width="72" height="72" />
          <div>
            <strong>{story.name}</strong>
            {story.dates && <p className="meta">{story.dates}</p>}
          </div>
        </div>
        <h1>{story.title}</h1>
        <p className="lede">{story.intro}</p>
        <p className="story-context">{story.context}</p>
      </header>
      {story.sections.map(section => (
        <section
          key={section.title}
          data-reveal="0"
          className={
            section.title === "An example" ||
            section.title === "Six events, three people" ||
            section.title === "Retry the failed item" ||
            section.title.startsWith("An example ")
              ? "story-example"
              : undefined
          }
        >
          <h2>{section.title}</h2>
          <p>{section.text}</p>
          {section.illustration && (
            <CaseStudyIllustration name={section.illustration} />
          )}
        </section>
      ))}
      {story.id === "alfred" && <AlfredDemo />}
      {story.coverage && (
        <CompanyCoverage company={story.name} coverage={story.coverage} />
      )}
      <nav className="story-links" data-reveal="0" aria-label="More to explore">
        <div className="actions">
          <a className="action" href={story.returnPath}>
            <span aria-hidden="true">←</span> Back to {story.name} on{" "}
            {story.parentName}
          </a>
          <SourceLinks
            sources={story.sources}
            name={story.name}
            attribution="project_story_sources"
          />
        </div>
        <h2>Related stories</h2>
        <ul>
          {related.map(item => (
            <li key={item.id}>
              <a className="action" href={storyPath(item.id)}>
                {item.name}: {item.title} <Arrow />
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </article>
  );
}
