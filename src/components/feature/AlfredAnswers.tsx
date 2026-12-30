import ExternalLink from "@components/page/ExternalLink";
import { alfredAnswers, type ReviewedAnswer } from "@data/alfredAnswers";

export default function AlfredAnswers({
  showAttribution,
}: {
  showAttribution: boolean;
}) {
  return (
    <div className="alfred-answers">
      {alfredAnswers.map(({ id, question, answer, links }) => (
        <details key={id}>
          <summary>{question}</summary>
          <div className="alfred-answer">
            {showAttribution && <p className="meta">Portfolio answer</p>}
            <p>{answer}</p>
            <AlfredAnswerLinks links={links} />
          </div>
        </details>
      ))}
    </div>
  );
}

export function AlfredAnswerLinks({
  links,
}: {
  links: ReviewedAnswer["links"];
}) {
  return (
    <ul className="alfred-links">
      {links.map(({ href, label, external }) => (
        <li key={href}>
          {external ? (
            <ExternalLink href={href} attribution={false}>
              {label}
            </ExternalLink>
          ) : (
            <a href={href}>{label}</a>
          )}
        </li>
      ))}
    </ul>
  );
}
