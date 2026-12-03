# CivicFix visual system

CivicFix pairs an emerald gradient with white headings and lime primary actions. The homepage pairs its emerald hero with a clearly labeled example report on a theme-aware surface. CivicFix uses light mode only, including when the device or a saved preference requests dark mode. Reading surfaces stay warm white. The color definitions live in src/app/globals.css. Shared layout treatments live in src/app/neighborhood.css.

The public site leads with reporting and tracking. The category directory links directly into report intake. Citizen screens use a shared progress indicator and draft feedback. Municipal screens emphasize the complaint queue, readable tables, and labeled status badges.

Manrope serves headings and controls. Map markers, badges, and charts use distinct colors for status. Status labels remain visible alongside color. Keyboard focus and reduced-motion support apply across both themes.

Landing page: hero with example report, issue categories, a combined reporting walkthrough, FAQs, and a final reporting action. Example content is explicitly illustrative, never live activity or verified resolution evidence. Keep the primary action consistent across navigation and mobile. Sign-in requirements are stated before reporting.

Branding is the text-only name CivicFix throughout the app, without a logo symbol. The shared theme provider is forced to light, and appearance switches are not exposed.
