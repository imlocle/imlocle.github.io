import type { ReactNode } from "react";

export interface Scenario {
  label: string;
  steps: string[];
}

export function ScenarioFigure({
  id,
  title,
  scenarios,
  children,
}: {
  id: string;
  title: string;
  scenarios: Scenario[];
  children: ReactNode;
}) {
  return (
    <figure className="scenario-figure" aria-labelledby={id + "-title"}>
      <figcaption id={id + "-title"}>{title}</figcaption>
      <fieldset className="scenario">
        <legend className="sr-only">Choose an illustrative scenario</legend>
        <div className="scenario-choices">
          {scenarios.map(({ label }, index) => (
            <label key={label}>
              <input
                className="sr-only"
                type="radio"
                name={id}
                value={index + 1}
                defaultChecked={index === 0}
                aria-describedby={id + "-steps-" + (index + 1)}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
        {children}
        {scenarios.map(({ label, steps }, index) => (
          <div
            className="scenario-result"
            data-result={index + 1}
            id={id + "-steps-" + (index + 1)}
            key={label}
          >
            <h3>{label}</h3>
            <ol>
              {steps.map(step => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </div>
        ))}
      </fieldset>
    </figure>
  );
}

interface FlowNode {
  label: string;
  paths: string;
  detail?: string;
  exception?: boolean;
}

export function FlowSteps({
  nodes,
  label,
}: {
  nodes: FlowNode[];
  label: string;
}) {
  return (
    <ol className="flow-steps" aria-label={label}>
      {nodes.map(node => (
        <li
          key={node.label}
          data-path={node.paths}
          className={node.exception ? "flow-exception" : undefined}
        >
          <strong>{node.label}</strong>
          {node.detail && <span>{node.detail}</span>}
        </li>
      ))}
    </ol>
  );
}
