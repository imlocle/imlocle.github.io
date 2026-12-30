# Content management

Content is reviewed in Git and rendered at build time. Keep employer work on Experience and work done independently on Personal Projects. Preserve established slugs and anchors. Changes that add pages or reorder featured items may require updating explicit expectations in [the site tests](../scripts/check-site.mjs) and [browser checks](../scripts/check-case-study-browser.mjs).

## Biography and experience

1. Update the landing introduction in [Home](../src/pages/Home.tsx) and the longer biography in [About](../src/pages/About.tsx). Review the corresponding descriptions in [routes.ts](../src/routes.ts) and any related Alfred answers. Keep copy in the author's voice and support claims from approved public records.
2. Add or update a record in [experience.ts](../src/data/experience.ts). The timeline follows array order. Supply a stable `id`, `name`, `title`, `dates`, imported `mark`, and `summary`. A record can have a `companyUrl` and a supported `story`. For example, Neptune uses `id: "neptune"` and `story: "neptune"`.
3. Put employer marks in [src/assets](../src/assets) and update their imports. Use [stories.ts](../src/data/stories.ts) for employer story sections and [companyCoverage.ts](../src/data/companyCoverage.ts) for optional historical coverage. Verify title, dates, scope, and public attribution across the timeline, story, and reviewed answers.
4. There is no current resume link or hosted resume in the repository. If an approved public resume is added, choose one stable destination and place the link in an approved page such as About. Review the PDF text, links, and metadata for private details before publication.

## Projects and case studies

1. Add the record to [projects.ts](../src/data/projects.ts) with `id`, `name`, and `summary`. Optional fields include `category`, `story`, and `sources`. For example, MacCleaner uses `id: "maccleaner"` and `sources: [{ slug: "mac-cleaner" }]`. Source links resolve under the public GitHub profile. Multi-repository projects can use individual labels.
2. Create or replace [the project mark](../public/projects/marks) at `<id>.svg`. Keep asset sizing and meaning consistent with the cards. Put project screenshots or diagrams in `public/projects/<id>/`; adding a file alone does not display it. Reference it through the story illustration component or the relevant page. Use representative public examples and descriptive alt text for informative artwork.
3. For a case study, add its content to [caseStudies.ts](../src/data/caseStudies.ts) or follow an existing story in [stories.ts](../src/data/stories.ts). Supply `title`, `intro`, and ordered `sections` of `title` and `text`. Optionally provide a description, social metadata, or a supported illustration identifier. Match the project's `story` field and update the supported story type. [The illustration registry](../src/components/story/CaseStudyIllustrations.tsx) powers optional interactive walkthroughs. The story record generates the route and its return link.
4. Edit `featuredProjectIds` to control the shared featured order on Home and Projects. Remaining projects follow array order on Projects. Update related stories and expectations if the ordering or relationships change.

## Writing

1. Run `make update-medium` to fetch the public feed in strict mode. It writes [medium-posts.json](../src/data/medium-posts.json) and attempts to cache WebP covers in [public/writing](../public/writing). This is a networked operation. Review the generated diff and preview Writing.
2. [Writing](../src/pages/Writing.tsx) reads saved records. An entry includes an `id`, `title`, `link`, and `pubDate`; imported records also carry text, image, and categories. The optional `cover` names a local file such as `a6SGdG-6GQhonm_YVHoQCA.webp`. Use a valid Medium article URL and the ID at the end of its path.
3. Put article IDs in display order in [medium-featured.json](../src/data/medium-featured.json). Medium RSS does not supply profile pins. The importer preserves featured entries that age out of the feed. Writing displays featured IDs in list order and remaining posts in saved order.
4. For a cover replacement, update the cached file and record together. Check that the importer will preserve the reviewed result on the next refresh. Unavailable covers degrade to the card's text layout. See [Deployment](DEPLOYMENT.md) for publishing after the scheduled import.

## Contact, Alfred, and previews

- Update public profile destinations in [constants.ts](../src/utils/constants.ts), and the Contact copy in [Contact](../src/pages/Contact.tsx). Consult the [deployment configuration](DEPLOYMENT.md) for changing the Web3Forms form destination. Check shared footer and structured-data links when changing a public profile URL.
- Update [alfredAnswers.ts](../src/data/alfredAnswers.ts) with stable `id`, `question`, `answer`, and `links` containing `label` and `href`. Set `external: true` for an outbound link. The array defines display order. Keep responses concise and verify their destinations and facts against the portfolio.
- For metadata and social previews, use the [SEO guide](SEO.md). Preserve the 1200 × 630 preview dimensions and confirm the actual file ships under its declared path.

Build with `VITE_ALFRED_ENABLED=false npm run build`, run `npm run test:site` and `npm run test:alfred`, then open the affected pages and direct links. Run the browser checks for new layouts, interactive figures, or changed answers.
