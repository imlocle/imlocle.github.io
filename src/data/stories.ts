import { companyCoverage } from "@data/companyCoverage";
import { experience, experienceAnchor, experiencePath } from "@data/experience";
import {
  projectAnchor,
  projectMark,
  projects,
  projectsPath,
} from "@data/projects";

const storyContent = {
  envia: {
    title: "How do you invite someone to a shared family calendar?",
    intro:
      "A shared calendar starts with an invitation. I worked on making that invitation connect the right person to the right account, even when they had yet to sign up.",
    sections: [
      {
        title: "What I owned",
        text: "I reported to the CTO on technical work. I worked on account services and notification scheduling in Python, with SQLAlchemy, MariaDB, and AWS. I also worked on the flow that delivered invitations.",
      },
      {
        title: "The invitation and the account",
        text: "I kept invitation delivery separate from account access. The invitation job went into an SQS queue. AWS Step Functions handled the email send through SES and updated the delivery status. A delivery status answers whether the email went out. The account service handles who is accepting the invitation.",
      },
      {
        title: "An example",
        text: "Imagine Alex sends Sam an invitation before Sam has an account. The notification points Sam to the invitation. Once Sam signs in with the intended identity, the account service can connect Sam to the calendar.",
      },
      {
        title: "The trade-off",
        text: "A queued send adds a step between pressing Invite and seeing the email. Tracking that step makes it easier to see where a delivery failed. Sending and accepting an invitation are two different actions, even if they feel like one flow to a family.",
      },
    ],
  },
  neptune: {
    title: "How many people came back this week?",
    intro:
      "The Neptune App was an iOS social app. It reached more than 12,000 users over its lifetime according to my records. The app has since closed. As the backend lead, I wanted the team to be able to tell how many people used it on a given day or week.",
    sections: [
      {
        title: "From app events to a query",
        text: "The main API used TypeScript, Node.js, Lambda, API Gateway, and DynamoDB. I wrote a scheduled Python export that read new DynamoDB events, normalized them with an explicit PyArrow schema, and put date-organized Parquet in S3. Glue cataloged the data so we could query daily and weekly usage in Athena.",
      },
      {
        title: "Six events, three people",
        text: "An illustrative example: three people each open the app twice. That gives us six open events and three distinct people. The same table can answer both questions. Weekly usage needs its own distinct count because the same person can show up on several days.",
      },
      {
        title: "Why batch the export?",
        text: "I chose scheduled exports to keep analysis separate from the main API. The team could query the dates it needed without making the live application serve those queries. The trade-off was waiting for the next batch before new events showed up. That was a reasonable wait for daily and weekly questions.",
      },
    ],
  },
  filesling: {
    title: "What happens when a file transfer fails?",
    intro:
      "I built FileSling because I wanted one place on my Mac to move files to a Raspberry Pi or an Android device. I also wanted to see which files made it across when a connection dropped.",
    sections: [
      {
        title: "One queue, two kinds of connection",
        text: "The desktop app uses Python and PySide6. Paramiko handles SSH and SFTP for hosts such as a Raspberry Pi. Android transfers use ADB. I gave both connection methods a common interface for file operations. That lets one queue show what is waiting, running, done, or failed for either type of device.",
      },
      {
        title: "Retry the failed item",
        text: "Say I queue two files and the connection drops during the second. The queue lets me see that the first finished and that the second needs attention. Once the connection is back, I can retry the failed item.",
      },
      {
        title: "The limit",
        text: "A retry still needs a reachable device and the right permissions. I wanted failure to be visible and recoverable from the queue. Recovery still depends on the connection.",
      },
    ],
  },
  alfred: {
    title: "Can a chatbot help you explore this site?",
    intro:
      "I built Alfred so visitors could ask about a project in their own words.",
    sections: [
      {
        title: "Behind the reply",
        text: "I wrote the backend in Python for AWS Lambda, with Amazon Bedrock Nova for answers, DynamoDB for caching and daily limits, and Terraform for infrastructure. The demo requires a configured API. The project stories are always available to read.",
      },
      {
        title: "A budget for questions",
        text: "The demo limits questions per visitor and caps model attempts across all visitors. It can reuse answers to a small set of public questions. The site stays readable when the demo is paused or reaches a limit.",
      },
      {
        title: "What I trust it with",
        text: "Alfred can help you find something to read. Its answers can be wrong. I use the project pages as the reference for my work.",
      },
    ],
  },
  "code-intelligence": {
    title: "Which files help answer a question about this codebase?",
    intro:
      "I built a Python command-line experiment to find a few relevant pieces of code before asking a question about a project.",
    sections: [
      {
        title: "Select context first",
        text: "I used embeddings to rank pieces of source code against the question, then passed selected context to the answering step. When configured with an external model provider, this workflow can send source text to that provider. I use toy or shareable code for examples.",
      },
      {
        title: "An example from a toy library app",
        text: "If I ask how overdue books are found, a relevant excerpt might contain the due-date comparison in loans.py. That gives the model something concrete to explain. The search can still miss a rule defined in another file.",
      },
      {
        title: "What the tests tell me",
        text: "Mocked tests check how the command passes data between steps. They do not measure retrieval accuracy. Selecting a few excerpts keeps the prompt smaller, but the quality of the answer depends on what the search finds.",
      },
    ],
  },
} satisfies Record<
  string,
  { title: string; intro: string; sections: { title: string; text: string }[] }
>;

export const stories = [
  ...experience.flatMap(role =>
    role.story
      ? [
          {
            id: role.story,
            name: role.name,
            mark: role.mark,
            context: role.title,
            dates: role.dates,
            parentName: "Experience",
            parentPath: experiencePath,
            returnPath: experienceAnchor(role.id),
            sources: [],
            coverage: companyCoverage[role.story],
            ...storyContent[role.story],
          },
        ]
      : []
  ),
  ...projects.flatMap(project =>
    project.story
      ? [
          {
            id: project.story,
            name: project.name,
            mark: projectMark(project.id),
            context: project.category,
            dates: undefined,
            parentName: "Personal Projects",
            parentPath: projectsPath,
            returnPath: projectAnchor(project.id),
            sources: project.sources ?? [],
            coverage: undefined,
            ...storyContent[project.story],
          },
        ]
      : []
  ),
];

export type Story = (typeof stories)[number];

export function storyPath(id: Story["id"]) {
  const story = stories.find(item => item.id === id);
  if (!story) throw new Error("Missing story record: " + id);
  return story.parentPath + id + "/";
}
