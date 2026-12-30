# SEO and social previews

[Routes](../src/routes.ts) owns canonical path, title, description, and optional schema and social metadata. [Prerendering](../scripts/prerender.mjs) writes those fields into the generated document. The home title is special-cased; other titles include the site name. Canonicals and Open Graph URLs use the site origin in [constants.ts](../src/utils/constants.ts).

| Output              | Current behavior                                                                                                 |
| ------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Canonical pages     | Full HTML with title, description, canonical URL, Open Graph metadata, and large-image Twitter card type         |
| Social image        | Default wordmark image or story override, with image alt text and declared 1200 × 630 pixels                     |
| JSON-LD             | `ProfilePage` on Home with a person, `Article` on stories with an author, and `WebPage` on other canonical pages |
| Compatibility pages | Legacy destinations have a destination canonical and `noindex, follow`; the Work directory is also noindex       |
| 404                 | Generated `404.html` with no canonical and `noindex, follow`                                                     |
| Sitemap and robots  | Sitemap lists canonical pages. Generated `robots.txt` allows crawling and points to the sitemap.                 |

For a new page, add its page loader and canonical record, or let the story record generate metadata for a new case study. Set a concise description and use a permitted image with the matching dimensions if overriding the default. Put social preview files in `public/` and reference the stable absolute site path in the story record. Check generated HTML, image bytes, alt text, and sitemap entries. Verify actual indexed or social preview behavior separately when necessary; the build controls markup, while crawlers and social platforms control ingestion.
