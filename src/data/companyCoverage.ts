import type { ReferralContent } from "@utils/referralUrl";

interface CoverageItem {
  publication: string;
  title: string;
  href: string;
  published?: string;
  description: string;
}

export interface CompanyCoverageData {
  articles: readonly CoverageItem[];
  linkedIn: string;
  attribution: ReferralContent;
  note?: string;
}

export const companyCoverage: Record<"envia" | "neptune", CompanyCoverageData> =
  {
    neptune: {
      attribution: "experience_neptune_coverage",
      linkedIn: "https://www.linkedin.com/company/theneptuneapp",
      note: "The launch coverage includes company-reported waitlist figures. The lifetime user count in this case study comes from my own records.",
      articles: [
        {
          publication: "TechCrunch",
          title:
            "Meet Neptune, a TikTok alternative where creators can hide likes and follower counts",
          href: "https://techcrunch.com/2025/04/14/meet-neptune-a-tiktok-alternative-where-creators-can-hide-likes-and-follower-counts/",
          published: "2025-04-14",
          description:
            "An early look at the short-video app in beta and how creators could choose which engagement metrics to display.",
        },
        {
          publication: "GV Wire",
          title:
            "Neptune to Launch a Creator-First, Customizable Algorithm Social Platform to Rival TikTok",
          href: "https://gvwire.com/2025/07/30/neptune-launch-a-creator-first-customizable-algorithm-social-platform-rival-tiktok/",
          published: "2025-07-30",
          description:
            "A look at the rollout, the volunteer team behind the app, and its plans to let people tune what showed up in their feeds.",
        },
        {
          publication: "SlashGear",
          title:
            "What Is The Neptune App And Who Owns The Social Media Company?",
          href: "https://www.slashgear.com/1956439/what-is-neptune-app-who-owns-the-social-media-company/",
          published: "2025-09-05",
          description:
            "An overview of Neptune’s ownership and how it approached feed customization and engagement counts.",
        },
      ],
    },
    envia: {
      attribution: "experience_envia_coverage",
      linkedIn: "https://www.linkedin.com/company/enviatogether",
      articles: [
        {
          publication: "Portfolio.YVR",
          title:
            "Engilla Loo: Lightening the Mental Load of Parenting with Envia Technologies",
          href: "https://portfolioyvr.com/2025/10/engilla-loo-envia-technologies-parenting-platform/",
          published: "2025-10",
          description:
            "A profile of co-founder Engilla Loo and the family scheduling and communication problems Envia set out to solve.",
        },
        {
          publication: "Chuck Gamble",
          title: "Envia Together",
          href: "https://www.chuckgamble.com/envia",
          description:
            "The lead designer’s portfolio shows how research, journey maps, and prototypes informed Envia’s family calendar design.",
        },
        {
          publication: "Quiet and Strong",
          title:
            "Ep 240 – Introversion, Innovation, and AI: Helping Families Thrive with guest Engilla Loo",
          href: "https://quietandstrong.com/2025/09/ep-240-introversion-innovation-and-ai-helping-families-thrive-with-guest-engilla-loo/",
          published: "2025-09",
          description:
            "A podcast conversation with co-founder Engilla Loo about starting Envia and using AI to help families coordinate schedules.",
        },
      ],
    },
  };
