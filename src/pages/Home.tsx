import {
  AlfredCallout,
  Arrow,
  ExperienceRows,
  FeaturedProjects,
  Portrait,
} from "@components/page/Portfolio";
import { alfredEnabled } from "@config/alfred";
import { experiencePath } from "@data/experience";
import { projectsPath } from "@data/projects";

export default function Home() {
  return (
    <>
      <section className="hero" aria-labelledby="home-title">
        <div className="gentle-entrance">
          <p className="eyebrow">
            Software engineer <span aria-hidden="true">/</span> Las Vegas, NV
          </p>
          <h1 id="home-title">
            Hi, I'm Loc<span className="period">.</span>
          </h1>
          <p className="lede">
            I'm a software engineer with 10 years of experience building backend
            systems, cloud infrastructure and data platforms. I'm currently the
            co-founder and CTO of Aethra Systems.
            <br></br>
            <br></br>
            Outside of work, I build Mac apps, experiment with self-hosted AI
            and explore racing telemetry.
          </p>
          <div className="actions hero-actions">
            <a className="button" href={experiencePath}>
              See my experience <Arrow />
            </a>
            <a className="action" href={projectsPath}>
              Personal projects <Arrow />
            </a>
          </div>
        </div>
        <Portrait />
      </section>
      <section className="home-experience">
        <div className="section-heading" data-reveal="0">
          <h2>Experience</h2>
          <a className="action" href={experiencePath}>
            All seven roles <Arrow />
          </a>
        </div>
        <ExperienceRows preview />
      </section>
      <section className="home-projects">
        <div className="section-heading" data-reveal="0">
          <h2>Personal projects</h2>
          <a className="action" href={projectsPath}>
            All my projects <Arrow />
          </a>
        </div>
        <FeaturedProjects />
      </section>
      {alfredEnabled ? <AlfredCallout /> : <p></p>}
      <section className="about-callout" data-reveal="0">
        <h2>Before software, I studied history.</h2>
        <p>
          I researched a documentary at UC Santa Cruz, contributed to a book
          about working life in Vietnam, and taught English in Japan.
        </p>
        <a className="action" href="/about/">
          Read my story <Arrow />
        </a>
      </section>
    </>
  );
}
