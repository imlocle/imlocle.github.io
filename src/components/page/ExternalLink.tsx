import type { ComponentPropsWithoutRef } from "react";

import { type ReferralContent, referralUrl } from "@utils/referralUrl";

type ExternalLinkProps = Omit<
  ComponentPropsWithoutRef<"a">,
  "href" | "target"
> & {
  href: string;
  attribution: ReferralContent | false;
};

export default function ExternalLink({
  href,
  attribution,
  download,
  rel,
  title = "Opens in a new tab",
  ...props
}: ExternalLinkProps) {
  return (
    <a
      {...props}
      href={referralUrl(
        href,
        download == null || download === false ? attribution : false
      )}
      download={download}
      target="_blank"
      rel={`noopener noreferrer${rel ? ` ${rel}` : ""}`}
      title={title}
    />
  );
}
