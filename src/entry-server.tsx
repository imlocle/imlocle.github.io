import { renderToString } from "react-dom/server";

import App from "@/App";
import { loadPage } from "@/pageLoader";

export { canonicalPages, notFound, legacyPaths, workDirectory } from "@/routes";
export { legacyDestination } from "@/routes";
export {
  GITHUB_LINK,
  LINKEDIN_LINK,
  SITE_NAME,
  SITE_URL,
  THEME_COLOR,
} from "@utils/constants";

export async function render(path: string) {
  const Page = await loadPage(path);
  return renderToString(<App Page={Page} path={path} />);
}

export { alfredAnswers, findReviewedAnswer } from "@data/alfredAnswers";
export { experience } from "@data/experience";
export { projects } from "@data/projects";
export { stories } from "@data/stories";
export { referralUrl } from "@utils/referralUrl";
export { alfredEndpoint } from "@utils/requests";

export { alfredConfig, alfredEnabled, getAlfredConfig } from "@config/alfred";
export { alfredError, askAlfred, questionSize } from "@utils/alfredApi";

export { contactCaptchaEnabled } from "@config/config";
