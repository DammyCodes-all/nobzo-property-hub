# Keystone Design System

Keystone is the design system for **Nobzo Property Hub**. It is dark: a deep warm-charcoal background, ivory text, and property photos lit against the dark. Think of an architectural model seen in the evening. The photos come first. Everything else stays quiet, with no decoration for its own sake. (An earlier light version, white surfaces on cream, was dropped after user review because it felt summery.)

Visual preview: [`design-system.html`](./design-system.html)

## Direction

This app earns trust by being clear and holding back, not by looking like a busy dashboard. It avoids the standard card grid that every SaaS product uses, and it avoids the usual shiny "premium estate agent" colours.

The look itself: deep warm-charcoal background, ivory text, and laterite orange for main buttons and selections. Gloock gives property names and prices their character. Archivo keeps controls, labels and numbers precise. Cards are framed photos: a one-pixel border slightly lighter than the background, the image inset inside it, no shadow. On the detail page, the facts sit along an open measuring line (a hairline with end ticks, like dimension marks on a floor plan) instead of inside a boxed table.

The story on screen: a visitor lands on the listing, understands the price, location and size at a glance, and opens a property feeling sure of what they will find. Admins get the same clarity in the app, where they can add, edit and delete listings.

First screen: a compact brand line, the heading "Available homes," a small property count, a search field, property-type filters, and the first card starting right there. No big hero image, no small label above the heading, no block of statistics.

Form: dark, architectural and editorial, refined after user review. The user approved this direction.

Finish: a design is not finished until it has been looked at again, written down, and every photo in the app knows where it came from.

## Principles

1. Photos first. The listing photo is the biggest, most detailed thing on the card. The interface does not compete with it.
2. One accent colour, used on purpose. Laterite marks the main action and what is selected. It is the one strong colour, so which button to tap is never in doubt. Other colours only carry status (available, sold, error).
3. Borders and space, not shadows. Cards get a hairline border slightly lighter than the background. Shadows belong only to things that float above the page, like the back button.
4. Gloock for names and prices, Archivo for everything a person operates. Never the other way round.
5. Motion explains. One movement per screen, chosen on purpose, not the same entrance animation on every card.
6. Accessible is part of the finish. Contrast, touch targets, text that can grow, and reduced motion are built in, not added later.

## Color

All values are CSS hex; React Native receives the same values in `tokens.ts` (Phase 5).

| Token | Value | Role |
|---|---|---|
| `canvas` | `#16130F` | App background, deep warm charcoal |
| `surface` | `#201B15` | Cards, sheets, inputs |
| `surfaceSunken` | `#1A1610` | Image wells, disabled fills |
| `skeleton` | `#2C261C` | Loading placeholders |
| `neutralSoft` | `#2A251E` | For rent / sold badge backgrounds |
| `ink` | `#F3EEE3` | Primary text |
| `inkPressed` | `#E6DCC3` | Pressed labels on light fills |
| `inkSecondary` | `#BFB5A3` | Secondary text |
| `inkTertiary` | `#9C927F` | Captions and metadata (AA on canvas) |
| `border` | `#393227` | Hairlines, card outlines |
| `borderStrong` | `#554A38` | Inputs, stronger dividers |
| `accent` | `#E07A52` | Laterite: primary actions, selection, focus ring |
| `accentText` | `#E89B78` | “For sale” badge text |
| `accentSoft` | `#3D251B` | Accent badge backgrounds |
| `success` | `#6FCB95` | Available (text on `successSoft`) |
| `successSoft` | `#173325` | Available badge background |
| `warning` | `#E3B25C` | Attention (text on `warningSoft`) |
| `warningSoft` | `#3A2C14` | Warning badge background |
| `danger` | `#F08271` | Error text; destructive fill with dark label |
| `dangerSoft` | `#3B211C` | Error background |
| `info` | `#97BEDE` | Rented / informational (text on `infoSoft`) |
| `infoSoft` | `#1C2F47` | Info badge background |
| `overlay` | `rgba(10, 8, 5, 0.52)` | Image scrims only when text needs protection |

Contrast on the dark background: ink on canvas is about 16:1. Secondary ink is about 9:1. Laterite on canvas is about 6.2:1. Tertiary ink is about 6:1 on the canvas and 5.9:1 on `surfaceSunken`. Every badge pairing is at least 4.9:1. The standard to pass is AA (the usual accessibility level). Tertiary ink is for captions only, never body text. There are no white surfaces anywhere.

No gradients. No glass or blur effects. No coloured side borders. No cards with both a shadow and a border.

## Type

Display: **Gloock** (400 only; hierarchy comes from size and color).
UI: **Archivo** (variable; 400/500/600/700).

| Token | Family | Size / line | Use |
|---|---|---|---|
| `displayXL` | Gloock | 36 / 40, -0.02em | Screen title |
| `displayL` | Gloock | 30 / 36, -0.02em | Detail title |
| `displayM` | Gloock | 24 / 30, -0.015em | Card price, section lead |
| `priceL` | Gloock | 28 / 34 | Detail price |
| `priceM` | Gloock | 22 / 28 | Card price |
| `title` | Archivo 600 | 17 / 24 | Card titles, section headers |
| `body` | Archivo 400 | 16 / 24 | Descriptions |
| `bodyS` | Archivo 400 | 14 / 20 | Metadata |
| `label` | Archivo 600 | 13 / 18 | Buttons, chips |
| `caption` | Archivo 400 | 12 / 16 | Helper text |
| `overline` | Archivo 600 | 11 / 16, +1.2 tracking, uppercase | Spec labels and status only |

Rules:

- The `overline` token (small, spaced-out capital letters) is for labels inside the content, like spec rail labels and badges. Never use it as a small label above a page heading.
- Prices use Gloock. Spec values use Archivo 600 with fixed-width numbers (`font-variant-numeric: tabular-nums`), so digits line up in columns.
- Body text on tablet and web runs 65 to 75 characters per line. On mobile, the screen edge padding controls it.
- Do not use a monospace font for decoration. Numbers use Archivo's fixed-width figures.

## Space, radius, depth, motion

Spacing: 4-based: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.
Screen edge padding `20`; card gap `20`; section gap `32`; content max width `720` on tablets.

Radius (corner rounding): `8, 10, 12, 16, 999`.
Cards `16`; buttons and inputs `12`; images inside cards `12`; badges and filters `999`. No card radius above 16.

Depth: decide elevation once, in one place.
- Cards: `1px solid border`, no shadow.
- Floating controls (back button, sheet handle): shadow only, no border.
- `shadowFloating`: `0 8px 24px rgba(23, 21, 19, 0.12)`.
- `shadowDevice` is for the design-preview phone frame only; never inside the app.
- The design checker has one exception, limited to `docs/design-system.html`: in the preview, photos sit flush inside their frames (photographs touching their containers, not text). That exception does not apply to app code.

Motion:
- Press: `120ms`, darken or scale to `0.98`.
- Content entering: `220ms`, fade in and move up 8px.
- Detail sheet: `280ms`, ease-out (fast start, gentle stop).
- Skeleton loading blocks: `1400ms` opacity pulse, no moving gradient.
- Easing (the speed curve): `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Respect reduced motion (`prefers-reduced-motion` on web, `AccessibilityInfo.isReduceMotionEnabled` in the app): remove transforms and pulses, keep the content visible.
- One chosen movement per screen. Listing cards do not all animate the same way. The detail sheet sliding up is the signature transition.

## Components

### Buttons

- Height `48` (default) and `52` (large); radius `12`; label `label` token.
- Primary: laterite (`accent`) background, canvas text, pressed `accentText`. This is the main action colour. One primary button per screen.
- Secondary: surface background, `borderStrong` border, ink text.
- Ghost: transparent, ink text, no border.
- Destructive (delete): danger background, dark label (`#22100B`).
- Disabled: `surfaceSunken` background, `inkTertiary` text, no press state.
- Loading: keep the button the same width. Swap the label for a small spinner, and tell screen readers "Working…".
- Minimum tap area 44×44. No shadows on buttons.

### Inputs

- Height `52`, radius `12`, `surface` background, `borderStrong` border.
- Label above the field, always visible. Placeholder is an example, never the label.
- Focus: `2px` laterite ring outside the border, no layout shift.
- Error: danger border plus a caption below. Mark the field invalid for screen readers (`aria-invalid` on web, `accessibilityState` in the app).
- Search is an always-visible full-width field in the listing header: height `44`, radius `12`, `surface` background, `borderStrong` border, laterite focus border. Typing filters live (debounced by the screen); a clear (✕) button appears only when text is present. No pop-open dialog.

### Chips and badges

- Chips are filters: height `36`, pill, border; selected uses the laterite (`accent`) background and border with canvas text.
- Badges are status: height `24`, pill, 11px overline text.
  - Available: `successSoft` / `success`.
  - For sale: `accentSoft` / `accentText`.
  - For rent: `neutralSoft` / `inkSecondary`.
  - Rented: `infoSoft` / `info`.
  - Sold: `neutralSoft` / `inkTertiary`.
- Status is always written, not color-only.

### Property card

- `surface`, `1px border`, radius `16`, padding `8`.
- Image: full width, 16:10, radius `12`, `expo-image` with placeholder `surfaceSunken`, fade `200ms`, fallback icon + “Image unavailable.”
- Content padding `12px 8px 8px`.
- Price (`priceM`, Gloock), title (`title`, Archivo 600), location (`bodyS`, pin icon), meta row (`bodyS`, tabular numerals) with hairline separators.
- Badge over the image, top-left, 12px inset.
- Whole card is pressable; accessible label reads title, price, location, and status.
- No shadow. No nested card.

### Spec rail (detail)

An open measuring rail, not a table: a hairline with small end ticks (like dimension marks on a floor plan), with the specs spread along it and separated by vertical hairlines. No cell boxes, no outer border. Each spec is an overline label plus an Archivo 600 value at 22px, with fixed-width numbers. Specs: Bedrooms, Baths, Area, Type. At phone widths the labels shorten to Beds, Baths, Area, Type so all four fit on one line, and values render at 17px in tight layouts. Empty values are left out entirely, never shown as "0."

### Empty and error states

- Centred in the remaining screen height on mobile; icon, heading, body, and action centred as a group. Large 32px icon (no icon tile), heading in `title`, one sentence of body copy, one action.
- Empty: “No properties match your filters.” Action: “Clear filters.”
- Error: “We couldn't load properties.” Body: “Check your connection and try again.” Action: “Try again.”
- No illustrations of houses; the product's own photography is the visual material.

### Loading

- Listing: three skeleton cards with the same geometry as the real card. No spinner.
- Detail: hero block, title block, spec block, description lines.
- Skeletons use `skeleton` on `surfaceSunken`, opacity pulse, and are hidden from screen readers (`accessibilityElementsHidden`).

## Screens

### Listing — “Available homes”

1. Compact top line: `NOBZO` wordmark in Gloock 20/24 (the display face, so the top line matches the heading and prices). No small label above it.
2. Display heading “Available homes” (Gloock 36/40).
3. Inline count: “12 properties in Lagos and Abuja” (Archivo 14, secondary).
4. Full-width search field under the count (height 44); filters as you type, ✕ clears. The top bar holds only the wordmark and the account icon.
5. Type chips: All, Apartments, Houses, Duplexes.
6. Property cards, single column on phones; two columns ≥700px with max width 720.
7. Pull to refresh. No bottom tab bar; the app has one job in v1.

### Detail

1. Full-bleed image gallery (4:3), horizontal paging, counter pill, floating back button.
2. Content sheet with top radius `24`, `surface`.
3. Title (Gloock 30/36), location with pin icon, price (Gloock 28).
4. Badges: listing type and property type.
5. Spec rail.
6. Description.
7. No fake “Contact agent” CTA. The screen is informational; a real contact flow needs real data.

### Copy

Plain, specific, calm. “Available homes,” “For rent,” “3 bedrooms.” No “Discover your dream home,” no exclamation marks, no hype. Errors name the problem and the recovery.

## Accessibility

- AA contrast for all text and controls.
- 44pt minimum touch target; 48pt preferred.
- Dynamic type: no fixed-height text containers; test at 1.3× and 2×.
- Screen-reader labels for images, icons, cards, and controls.
- Status conveyed by text plus color.
- Focus rings visible on web preview; native focus handled by the platform.
- Reduced motion respected.
- Image alt text describes the property, not the filename.

## Do / Don't

**Do**

- Use real property photography with a consistent crop.
- Let the heading carry the page; no eyebrow above it.
- Use a hairline border or a shadow, never both.
- Use tabular numerals for prices, area, beds, and baths.
- Keep one primary action per screen.

**Don't**

- No gradient text, glass, decorative blur, or colored side borders.
- No icon-plus-heading-plus-text card grids as page structure.
- No hero metric blocks.
- No section numbers unless the sequence carries meaning.
- No monospace as a “technical” costume.
- No emoji or Unicode glyphs as icons.
- No fake controls or fake commercial claims.

## Implementation mapping

- Phase 5 created `mobile/src/theme/tokens.ts`, `typography.ts`, and `index.ts` from these tables.
- Fonts: `@expo-google-fonts/gloock` and `@expo-google-fonts/archivo`, loaded with `expo-font` and `expo-splash-screen`.
- Icons: Hugeicons (`@hugeicons/react-native` + `@hugeicons/core-free-icons`) behind the shared `Icon` component (`mobile/src/components/Icon.tsx`). One stroke weight (1.8) everywhere. Sizes by context: 12px for small metadata, 18px for actions, 28 to 40px for placeholders.
- Images: `expo-image`.
- The design preview is documentation, not the app. It uses the same colours, fonts and photos, so the look can be checked before any React Native work.

## Image provenance

The design preview uses Unsplash photos saved into `docs/assets/images/`, so the preview works offline. They are pictures for looking at, not real listings. The seed data from phase 1 uses the same image links.
