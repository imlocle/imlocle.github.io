import ExternalLink from "@components/page/ExternalLink";
import type { StoryIllustration } from "@data/caseStudies";
import { sourceUrl } from "@data/projects";

import { FlowSteps, ScenarioFigure } from "./ScenarioFigure";

function ProjectFigure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: string;
}) {
  return (
    <figure className="project-figure">
      <img
        src={src}
        alt={alt}
        width="960"
        height="560"
        loading="lazy"
        decoding="async"
      />
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function Hardware() {
  return (
    <>
      <ProjectFigure
        src="/projects/ai-server/hardware.svg"
        alt="An older laptop connected to an illustrated processor, memory, and solid-state drive"
        caption="The laptop became a headless Ubuntu Server. I ran inference on the CPU."
      />
      <dl className="hardware-specs">
        <div>
          <dt>Model</dt>
          <dd>15-inch Retina MacBook Pro, late 2013</dd>
        </div>
        <div>
          <dt>Processor</dt>
          <dd>Intel Core i7-4850HQ</dd>
        </div>
        <div>
          <dt>CPU topology</dt>
          <dd>4 physical cores, 8 logical processors</dd>
        </div>
        <div>
          <dt>Memory</dt>
          <dd>16 GB DDR3</dd>
        </div>
        <div>
          <dt>Storage</dt>
          <dd>500 GB-class SSD</dd>
        </div>
        <div>
          <dt>Runtime</dt>
          <dd>Ubuntu Server, CPU inference</dd>
        </div>
      </dl>
    </>
  );
}

function ServerWorkflows() {
  return (
    <ScenarioFigure
      id="server-workflows"
      title="Follow a request across the two machines"
      scenarios={[
        {
          label: "Generate a response",
          steps: [
            "A CLI or application sends a bounded prompt to Ollama on Ubuntu. A heavy application job can wait in the client queue first.",
            "Ollama runs Qwen3 on the laptop's CPU.",
            "The reply returns to the client, which decides whether to keep it.",
          ],
        },
        {
          label: "Transcribe audio",
          steps: [
            "The separate client sends prepared audio over HTTP to whisper.cpp.",
            "The service converts speech into text and returns timestamped segments.",
            "The client can save the transcript and use its timestamps to return to the recording.",
          ],
        },
        {
          label: "Find a relevant document",
          steps: [
            "The client sends the search text to Ollama, where Nomic Embed Text generates a 768-dimensional vector.",
            "The vector returns to the client. PostgreSQL with pgvector searches previously embedded passages there.",
            "The client returns matching passages or uses them as context for a later generation request.",
          ],
        },
        {
          label: "Extract a webpage",
          steps: [
            "The client sends a known public URL through an SSH forward to Firecrawl Local on Ubuntu.",
            "Firecrawl fetches the public webpage over the external network.",
            "Markdown returns through the forward. The client decides what to retain, including source provenance.",
          ],
        },
      ]}
    >
      <div className="server-zones">
        <div className="flow-zone">
          <h3>Development machine</h3>
          <ul aria-label="Client components">
            <li data-path="1 2 3 4">Applications and CLI clients</li>
            <li data-path="1 2">Application workload queue</li>
            <li data-path="3">PostgreSQL and pgvector</li>
          </ul>
        </div>
        <div className="flow-zone">
          <h3>Network boundary</h3>
          <ul aria-label="Connection options">
            <li data-path="1 2 3">Historical private HTTP access</li>
            <li data-path="1 2 3 4">
              SSH forwarding to loopback in the reference setup
            </li>
          </ul>
        </div>
        <div className="flow-zone">
          <h3>Ubuntu AI Server</h3>
          <ul aria-label="Server services">
            <li data-path="1">Ollama · Qwen3</li>
            <li data-path="3">Ollama · Nomic Embed Text</li>
            <li data-path="2">whisper.cpp</li>
            <li data-path="4">Firecrawl Local · optional</li>
          </ul>
        </div>
        <div className="flow-zone">
          <h3>External network</h3>
          <ul aria-label="External destination">
            <li data-path="4">Public websites</li>
          </ul>
        </div>
      </div>
    </ScenarioFigure>
  );
}

function WorkloadQueue() {
  return (
    <ScenarioFigure
      id="workload-queue"
      title="From the client queue to a single active slot"
      scenarios={[
        {
          label: "Audio is running",
          steps: [
            "Transcribing a recording holds the client's active slot.",
            "Generating a summary and processing a document wait in order. This example uses fictional jobs.",
          ],
        },
        {
          label: "Audio finishes",
          steps: [
            "The client frees the slot when transcription finishes.",
            "Generating the summary becomes active. Document processing still waits.",
          ],
        },
      ]}
    >
      <div className="queue-states">
        <p data-result="1">
          <strong>Active</strong> Transcribe a recording
          <br />
          <strong>Queued</strong> Generate a summary → Process a document
        </p>
        <p data-result="2">
          <strong>Active</strong> Generate a summary
          <br />
          <strong>Queued</strong> Process a document
        </p>
      </div>
    </ScenarioFigure>
  );
}

function AiComparison() {
  return (
    <dl className="ai-comparison">
      <div>
        <dt>AI Server · self-hosted</dt>
        <dd>
          I own the hardware, patch Ubuntu and maintain the models and
          forwarding. Capacity tracks the laptop's CPU and memory. Power,
          upkeep, and downtime are my responsibility. Local inference can keep
          prompts on machines I control, with access and service exposure still
          to manage.
        </dd>
      </div>
      <div>
        <dt>Alfred · managed inference</dt>
        <dd>
          AWS operates the model hardware. The public endpoint sends selected
          context and the visitor's question to Bedrock. Scaling depends on
          regional capacity and service limits. I manage infrastructure
          configuration, application quotas, provider failures, and usage-based
          charges.
        </dd>
      </div>
    </dl>
  );
}

function AlfredFlow() {
  return (
    <ScenarioFigure
      id="alfred-flow"
      title="Three paths through the public endpoint"
      scenarios={[
        {
          label: "New question",
          steps: [
            "API Gateway passes the request to Lambda. The handler checks the request, verifies Turnstile, and records visitor admission.",
            "On an eligible cache miss, Lambda selects public S3 records and checks the tokens in the serialized payload.",
            "A DynamoDB transaction reserves an attempt. The model runs, Lambda checks the reply, and a complete eligible answer can enter the cache.",
          ],
        },
        {
          label: "Cached question",
          steps: [
            "The request completes the same validation, Turnstile verification, and visitor admission.",
            "A fresh answer for the approved question and revision returns from DynamoDB. The generation path is skipped.",
          ],
        },
        {
          label: "Usage limit reached",
          steps: [
            "In this example, the visitor passes admission and the request reaches the shared inference reservation.",
            "A full allowance causes the conditional transaction to decline. The endpoint returns a limit response and never invokes generation for this request.",
          ],
        },
      ]}
    >
      <FlowSteps
        label="Alfred request stages"
        nodes={[
          { label: "Visitor → API Gateway", paths: "1 2 3" },
          { label: "Lambda validates the request", paths: "1 2 3" },
          { label: "Turnstile verification", paths: "1 2 3" },
          { label: "DynamoDB visitor limits", paths: "1 2 3" },
          {
            label: "DynamoDB answer cache",
            detail: "Fresh hit → reply",
            paths: "1 2 3",
          },
          { label: "S3 public knowledge", paths: "1 3" },
          { label: "Token checks", paths: "1 3" },
          { label: "DynamoDB inference reservation", paths: "1 3" },
          {
            label: "Allowance exhausted → limit reply",
            paths: "3",
            exception: true,
          },
          { label: "Bedrock · Nova Lite", paths: "1" },
          { label: "Validate reply → conditional cache write", paths: "1" },
        ]}
      />
    </ScenarioFigure>
  );
}

function RequestAccounting() {
  return (
    <figure className="project-figure accounting">
      <figcaption>How an admitted request is counted</figcaption>
      <dl>
        <div>
          <dt>Cached answer</dt>
          <dd>Visitor allowance used. No inference reservation.</dd>
        </div>
        <div>
          <dt>New generated answer</dt>
          <dd>
            Visitor allowance used. Shared inference capacity reserved before
            calling the model.
          </dd>
        </div>
        <div>
          <dt>Failure after reservation</dt>
          <dd>
            Visitor allowance used. The reservation stays counted even if a
            reply never arrives.
          </dd>
        </div>
      </dl>
    </figure>
  );
}

function MacPreview() {
  return (
    <ProjectFigure
      src="/projects/maccleaner/application-preview.svg"
      alt="Illustrated MacCleaner window showing the storage overview, navigation sidebar, and a cleanup review with an unchecked cache and a protected archive"
      caption="Illustrative preview based on the SwiftUI interface. Storage categories and cleanup examples use synthetic data."
    />
  );
}

function CleanupFlow() {
  return (
    <ScenarioFigure
      id="cleanup-flow"
      title="From a read-only scan to a Trash operation"
      scenarios={[
        {
          label: "Eligible developer cache",
          steps: [
            "The exact Xcode DerivedData rule identifies regenerable output. A complete inspection must clear it for review.",
            "The user reads the rebuild consequences, selects the candidate, and confirms.",
            "The app reinspects the contents and rechecks the path immediately before asking Finder to move the item to Trash. It records the result. A validation failure stops that move and is recorded as a failure.",
          ],
        },
        {
          label: "Protected source",
          steps: [
            "Consider a synthetic Swift project found inside an otherwise eligible cache location.",
            "Source files or project markers cause the content check to protect the candidate. The item stays disabled.",
          ],
        },
        {
          label: "Incomplete inspection",
          steps: [
            "A synthetic developer cache matches an exact rule, but the inspection hits its entry limit.",
            "The candidate remains unclassified and disabled because the app could not inspect the whole directory.",
          ],
        },
      ]}
    >
      <FlowSteps
        label="Cleanup stages and stop conditions"
        nodes={[
          { label: "Read-only scan", paths: "1 2 3" },
          { label: "Classification", paths: "1 2 3" },
          {
            label: "Unknown location → no cleanup offer",
            paths: "",
            exception: true,
          },
          { label: "Eligibility review", paths: "1 2 3" },
          {
            label: "Protected content → disabled",
            paths: "2",
            exception: true,
          },
          {
            label: "Incomplete inspection → disabled",
            paths: "3",
            exception: true,
          },
          { label: "Explicit selection → confirmation", paths: "1" },
          { label: "Final validation", paths: "1" },
          {
            label: "Validation failure → record failure",
            paths: "",
            exception: true,
          },
          { label: "Move to Trash → record result", paths: "1" },
        ]}
      />
    </ScenarioFigure>
  );
}

function MacBuild() {
  return (
    <p>
      <ExternalLink
        href={sourceUrl("mac-cleaner") + "#build-and-run"}
        attribution="project_story_sources"
      >
        Build MacCleaner from source <span aria-hidden="true">↗</span>
      </ExternalLink>
    </p>
  );
}

const illustrations = {
  hardware: Hardware,
  "server-workflows": ServerWorkflows,
  "workload-queue": WorkloadQueue,
  "ai-comparison": AiComparison,
  "alfred-flow": AlfredFlow,
  "request-accounting": RequestAccounting,
  "mac-preview": MacPreview,
  "cleanup-flow": CleanupFlow,
  "mac-build": MacBuild,
};

export default function CaseStudyIllustration({
  name,
}: {
  name: StoryIllustration;
}) {
  const Illustration = illustrations[name];
  return <Illustration />;
}
