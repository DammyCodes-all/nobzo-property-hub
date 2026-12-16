# Keystone Design System

Keystone is the design system for **Nobzo Property Hub**. It is warm and editorial without falling into the default cream + high-contrast serif + terracotta cluster. The interface should feel like a well-made estate brochure that happens to be an app: photography first, calm surfaces, precise details, no decorative noise.

Visual preview: [`design-system.html`](./design-system.html)

## Direction

**Thesis.** A property browser that earns trust through clarity and material restraint, not through dashboard chrome. It refuses the generic SaaS card grid and the stock “premium real estate” palette.

**Own-world.** Warm limestone ground, near-black ink, forest green for actions, laterite for annotation and emphasis. Gloock gives property names and prices an editorial voice; Archivo keeps controls, labels, and data precise. Cards are framed photographs: a one-pixel border, an inset image, no shadow. Details use a surveyor-style spec sheet with hairlines and tabular numerals.

**Story.** The visitor lands on a working listing screen, understands price, location, and size at a glance, and opens a property with confidence. Administrators get the same clarity in Swagger; the design system does not pretend there is an admin UI.

**First viewport.** A compact brand line at the top, the display heading “Available homes,” an inline property count, a search field, property-type chips, and the first property card beginning above the fold. No hero image, no eyebrow label, no metric block.

**Form.** Warm editorial / estate brochure, refined. The direction was approved by the user; no concept-seed roll was run.

**Finish.** Unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance.

## Principles

1. **Photography first.** The listing image is the largest, most detailed element on the card. The interface does not compete with it.
2. **One accent, used for meaning.** Forest is for actions and active state. Laterite is for annotation, “for sale,” and emphasis. Semantic colors only carry status.
3. **Borders and space, not shadows.** Cards use a hairline border. Shadows belong to floating controls only.
4. **Editorial hierarchy, functional UI.** Gloock for names and prices; Archivo for everything a person operates. Never the reverse.
5. **Motion explains.** One authored moment per surface, not an identical entrance on every card.
6. **Accessible is premium.** Contrast, touch targets, dynamic type, and reduced motion are part of the finish.

## Color

All values are CSS hex; React Native receives the same values in `tokens.ts` (Phase 5).

| Token | Value | Role |
|---|---|---|
| `canvas` | `#F4F1EA` | App background, warm limestone |
| `surface` | `#FFFFFF` | Cards, sheets, inputs |
| `surfaceSunken` | `#EDE8DE` | Image placeholders, skeleton base |
| `ink` | `#171513` | Primary text |
| `inkSecondary` | `#5C574E` | Secondary text |
| `inkTertiary` | `#6E675B` | Captions and metadata (AA on canvas) |
| `border` | `#E2DCD0` | Hairlines, card outlines |
| `borderStrong` | `#D2C9BA` | Inputs, stronger dividers |
| `brand` | `#153D2F` | Primary actions, links, active state |
| `brandPressed` | `#0C2A20` | Pressed primary |
| `brandSoft` | `#E2EBE4` | Selected chips, soft fills |
| `accent` | `#9C4426` | Laterite: emphasis, “for sale,” focus ring |
| `accentSoft` | `#F4E5DE` | Accent badges and fills |
| `success` | `#1D7A4B` | Available |
| `successSoft` | `#E2F0E7` | Available badge background |
| `warning` | `#8A570C` | Attention |
| `warningSoft` | `#F5EBD8` | Warning badge background |
| `danger` | `#B23A2E` | Errors, destructive actions |
| `dangerSoft` | `#F8E4E1` | Error background |
| `info` | `#2C5578` | Rented / informational |
| `infoSoft` | `#E4EDF3` | Info badge background |
| `skeleton` | `#E8E2D7` | Loading placeholders |
| `overlay` | `rgba(23, 21, 19, 0.48)` | Image scrims only when text needs protection |

Contrast: ink on canvas ≈ 15:1; white on brand ≈ 12:1; laterite on white ≈ 6.4:1; tertiary on canvas ≈ 5:1 and on `surfaceSunken` ≈ 4.6:1. Tertiary is for captions only, never body copy. Never place small text on `accentSoft` without checking contrast; use `ink` or `accent`.

No gradients. No glass or blur. No colored side borders. No shadow-plus-border cards.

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

- The overline token is for **labels inside content** (spec sheets, badges), never as an eyebrow above a page heading.
- Prices use Gloock. Spec values use Archivo 600 with `font-variant-numeric: tabular-nums`.
- Body measure on tablet/web: 65–75 characters. On mobile the screen gutter controls it.
- Do not use monospace for decoration. Numerals use Archivo tabular figures.

## Space, radius, depth, motion

**Spacing:** 4-based: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`.
Screen gutter `20`; card gap `20`; section gap `32`; content max width `720` on tablets.

**Radius:** `8, 10, 12, 16, 999`.
Cards `16`; buttons and inputs `12`; images inside cards `12`; badges and chips `999`. No card radius above 16.

**Depth:** declare elevation once.
- Cards: `1px solid border`, no shadow.
- Floating controls (back button, sheet handle): shadow only, no border.
- `shadowFloating`: `0 8px 24px rgba(23, 21, 19, 0.12)`.
- `shadowDevice` is for the design-preview phone frame only; never inside the app.
- The detector exception in `.impeccable/config.json` is limited to `docs/design-system.html`: the approved limestone canvas and the preview's full-bleed image wells. It does not apply to app code.

**Motion:**
- Press: `120ms`, darken or scale to `0.98`.
- Content enter: `220ms`, opacity + 8px translate.
- Detail sheet: `280ms`, ease-out.
- Skeleton: `1400ms` opacity pulse, no gradient shimmer.
- Easing: `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- Respect `prefers-reduced-motion` / `AccessibilityInfo.isReduceMotionEnabled`: remove transforms and pulses, keep content visible.
- One authored moment per surface. The listing cards do not all animate identically; the detail sheet is the signature transition.

## Components

### Buttons

- Height `48` (default) and `52` (large); radius `12`; label `label` token.
- **Primary:** brand background, white text, pressed `brandPressed`.
- **Secondary:** surface background, `borderStrong` border, ink text.
- **Ghost:** transparent, brand text, no border.
- **Destructive:** danger background, white text.
- **Disabled:** `surfaceSunken` background, `inkTertiary` text, no press state.
- **Loading:** keep width; replace label with a small spinner and “Working…” for screen readers.
- Minimum hit area 44×44. No shadows on buttons.

### Inputs

- Height `52`, radius `12`, `surface` background, `borderStrong` border.
- Label above the field, always visible. Placeholder is an example, never the label.
- Focus: `2px` laterite ring outside the border, no layout shift.
- Error: danger border plus a caption below; use `aria-invalid` / `accessibilityState`.
- Search field includes a 20px search icon; clear button has an accessible label.

### Chips and badges

- Chips are filters: height `36`, pill, border; selected uses `brandSoft`, brand text, brand border.
- Badges are status: height `24`, pill, 11px overline text.
  - Available: `successSoft` / `success`.
  - For sale: `accentSoft` / `accent`.
  - For rent: `surfaceSunken` / `inkSecondary`.
  - Rented: `infoSoft` / `info`.
  - Sold: `surfaceSunken` / `inkTertiary`.
- Status is always written, not color-only.

### Property card

- `surface`, `1px border`, radius `16`, padding `8`.
- Image: full width, 16:10, radius `12`, `expo-image` with placeholder `surfaceSunken`, fade `200ms`, fallback icon + “Image unavailable.”
- Content padding `12px 8px 8px`.
- Price (`priceM`, Gloock), title (`title`, Archivo 600), location (`bodyS`, pin icon), meta row (`bodyS`, tabular numerals) with hairline separators.
- Badge over the image, top-left, 12px inset.
- Whole card is pressable; accessible label reads title, price, location, and status.
- No shadow. No nested card.

### Spec sheet (detail)

Two-column grid with hairline dividers. Each cell: overline label + Archivo 600 value, tabular numerals. Cells: Bedrooms, Bathrooms, Area, Type. Null values are omitted, not shown as “0.”

### Empty and error states

- Large 32px icon (no icon tile), heading in `title`, one sentence of body copy, one action.
- Empty: “No properties match your filters.” Action: “Clear filters.”
- Error: “We couldn't load properties.” Body: “Check your connection and try again.” Action: “Try again.”
- No illustrations of houses; the product's own photography is the visual material.

### Loading

- Listing: three skeleton cards with the same geometry as the real card. No spinner.
- Detail: hero block, title block, spec block, description lines.
- Skeletons use `skeleton` on `surfaceSunken`, opacity pulse, and are hidden from screen readers (`accessibilityElementsHidden`).

## Screens

### Listing — “Available homes”

1. Compact top bar: `NOBZO` wordmark in Archivo 700, tracked; no eyebrow.
2. Display heading “Available homes” (Gloock 36/40).
3. Inline count: “12 properties in Lagos and Abuja” (Archivo 14, secondary).
4. Search field, full width.
5. Type chips: All, Apartments, Houses, Duplexes.
6. Property cards, single column on phones; two columns ≥700px with max width 720.
7. Pull to refresh. No bottom tab bar; the app has one job in v1.

### Detail

1. Full-bleed image gallery (4:3), horizontal paging, counter pill, floating back button.
2. Content sheet with top radius `24`, `surface`.
3. Title (Gloock 30/36), location with pin icon, price (Gloock 28).
4. Badges: listing type and property type.
5. Spec sheet.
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

- Phase 5 creates `mobile/src/theme/tokens.ts`, `typography.ts`, and `index.ts` from these tables.
- Fonts: `@expo-google-fonts/gloock` and `@expo-google-fonts/archivo`, loaded with `expo-font` and `expo-splash-screen`.
- Icons: Feather via `@expo/vector-icons`, one stroke weight, 20/24px.
- Images: `expo-image`.
- The design preview is documentation, not the app. It uses the same tokens, fonts, and photography so the visual direction can be approved before React Native work begins.

## Image provenance

The design preview uses Unsplash photographs downloaded into `docs/assets/images/` so the preview is reproducible offline. They are illustrative, not real listings. The seed data in Phase 1 uses the same image URLs.
