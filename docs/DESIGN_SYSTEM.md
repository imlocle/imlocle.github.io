# Design system

[theme.css](../src/styles/theme.css) is the source of truth. Use the existing light editorial layout, tokens, and component classes when extending the site.

| Token         | Value     | Role                                         |
| ------------- | --------- | -------------------------------------------- |
| `--white`     | `#FFFFFF` | Page background and light surfaces           |
| `--ink`       | `#1C2542` | Primary text                                 |
| `--blue`      | `#3443CF` | Links, primary buttons, and focus outlines   |
| `--secondary` | `#515C75` | Metadata and supporting text                 |
| `--berry`     | `#BF386C` | Punctuation and diagram accents              |
| `--sunflower` | `#FFCB46` | Highlight and selected walkthrough treatment |
| `--mist`      | `#F5F7FF` | Story callouts and the Alfred panel          |
| `--line`      | `#DCE1F0` | Rules and borders                            |
| `--portrait`  | `#E3E9FF` | Portrait backing                             |

Use Georgia for first- and second-level headings and the system sans-serif stack for body, controls, and third-level headings. The default body is `1.125rem` with 1.6 line height. Headings and section margins use `clamp()` for fluid sizing. Paragraphs have a default `68ch` measure. The main shell caps at `68rem`, stories at `48rem`, and message forms at `42rem`.

The desktop navigation uses inline links. At 760px and below, it uses a dialog drawer when scripts are available. The 650px breakpoint stacks the hero and card layouts that need more width. The 389px breakpoint adjusts narrow phone spacing and hero text. Use fluid gutters, `minmax(0, 1fr)` in constrained grids, wrapping actions, and responsive images. Test at the existing breakpoints and at intermediate widths.

- Use the shared page title, portrait, project tile, and action patterns in [Portfolio](../src/components/page/Portfolio.tsx). Featured projects and writing use card grids, and the experience list uses editorial rows.
- Use anchors for destinations and buttons for actions. Retain link underlines in reading content and the visible 3px blue `:focus-visible` outline. Form fields share sizing and labels in `.message-form`; status text complements state styling.
- Keep employer logos with experience records and personal project marks under [public/projects/marks](../public/projects/marks). Project-specific diagrams and images belong under the project directory. Preserve the [public brand assets](../public/brand). Navigation uses `loc-le-01b.svg` as the home wordmark, About uses `loc-le-08a.svg` as a signature, and the portrait uses a responsive WebP source set. Use meaningful alt text where the image conveys information.
- Subtle entrance and scroll animations are enhancements. [The reveal hook](../src/utils/useScrollReveal.ts) observes content below the initial viewport and skips focused or targeted content. CSS gates entrance and drawer animations on motion preference. Content stays visible without the hook.
