import ExternalLink from "@components/page/ExternalLink";
import { Arrow } from "@components/page/Portfolio";
import type { CompanyCoverageData } from "@data/companyCoverage";

const exactDate = new Intl.DateTimeFormat("en-US", {
  dateStyle: "long",
  timeZone: "UTC",
});
const monthDate = new Intl.DateTimeFormat("en-US", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export default function CompanyCoverage({
  company,
  coverage,
}: {
  company: string;
  coverage: CompanyCoverageData;
}) {
  return (
    <section className="company-coverage" aria-labelledby="company-coverage">
      <h2 id="company-coverage">Company coverage</h2>
      <ul className="coverage-list" role="list">
        {coverage.articles.map(
          ({ publication, title, href, published, description }) => (
            <li key={href}>
              <div className="coverage-meta meta">
                <span>{publication}</span>
                {published && (
                  <>
                    <span aria-hidden="true">·</span>
                    <time dateTime={published}>
                      {(published.length === 7 ? monthDate : exactDate).format(
                        new Date(published)
                      )}
                    </time>
                  </>
                )}
              </div>
              <h3>
                <ExternalLink href={href} attribution={coverage.attribution}>
                  {title} <Arrow external />
                </ExternalLink>
              </h3>
              <p>{description}</p>
            </li>
          )
        )}
      </ul>
      {coverage.note && <p className="coverage-note meta">{coverage.note}</p>}
      <ExternalLink
        className="action"
        href={coverage.linkedIn}
        attribution={coverage.attribution}
      >
        {company} on LinkedIn <Arrow external />
      </ExternalLink>
    </section>
  );
}
