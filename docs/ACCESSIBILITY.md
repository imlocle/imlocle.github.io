# Accessibility

[The app shell](../src/App.tsx) provides a skip link and main landmark. Shared navigation, page headings, ordered story sections, and breadcrumbs organize the rendered pages. Images with accompanying identity text can use empty alt text; informative images and figures need descriptions that convey their purpose. External links use descriptive labels, and decorative icons are hidden where their text already conveys the action.

- [Navbar](../src/components/bar/Navbar.tsx) uses a native dialog on mobile with explicit dismissal and focus restoration. Check Escape, the close control, and navigation back to desktop widths.
- Alfred's reviewed questions use native details and summary controls. The custom form has explicit labels, character-count guidance, request and verification announcements, and a labeled reply log. The form manages focus on invalid input, verification, and cancellation.
- The Contact form labels its fields and announces request results. A social link remains available when the user cannot use the form. Case study figures use radios and linked descriptions for keyboard access.
- [Shared CSS](../src/styles/theme.css) defines visible focus, flexible layouts, and reduced-motion rules. Body content, navigation links, and case study controls work from the static pages. With scripting disabled, small-screen navigation shows inline links, Alfred's reviewed answers still expand, and configured forms require a scripting-capable browser.
- Preserve focus visibility where control dimensions change. Allow labels and answers to wrap at small widths. Test controls with keyboard, zoom, and motion preferences, and verify error states and third-party verification separately.

The automated browser checks verify selected Chromium behavior. They do not establish formal WCAG conformance or cross-browser screen-reader support. Include assistive technology checks when assessing widget, dialog, or live-region changes. See [Testing](TESTING.md).
