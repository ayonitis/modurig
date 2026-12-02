# ModuRig design system

Use the [brand guidelines](BRAND_GUIDELINES.md) for artwork, voice and approved logo variants. This document defines implementation values for Phase 3.

## Colour and themes

| Role | Light | Dark | Use |
| --- | --- | --- | --- |
| `canvas` | #F6F6F2 | #171C19 | Page background |
| `surface` | #FFFFFF | #222A25 | Cards, inputs and overlays |
| `surface-subtle` | #E9EDE8 | #303A33 | Selected or hovered quiet surfaces |
| `text` | #202521 | #F6F6F2 | Headings and body |
| `text-secondary` | #4B554F | #C4CBC6 | Supporting copy |
| `text-muted` | #58635C | #A8B4AB | Dates, metadata and placeholders |
| `border` | #D5DCD5 | #415047 | Decorative dividers |
| `control-border` | #68766D | #87938B | Essential input and control edges |
| `action` | #185C46 | #8CD6B5 | Primary fill, links and secondary action ink |
| `action-hover` | #134B39 | #A5E4C7 | Hovered primary fill and link ink |
| `action-active` | #103D30 | #74C4A0 | Pressed primary fill and link ink |
| `action-ink` | #FFFFFF | #171C19 | Text and icons on primary fills |
| `focus` | #185C46 | #8CD6B5 | Keyboard focus outline |
| `disabled-fill` | #E9EDE8 | #303A33 | Inactive controls |
| `disabled-ink` | #58635C | #A8B4AB | Inactive control labels |
| `sponsor-fill` | #E7A94B | #E7A94B | Sponsored disclosure |
| `sponsor-ink` | #202521 | #202521 | Sponsored disclosure text |
| `success-fill` | #E5F4EB | #25392E | Compatible and successful actions |
| `success-ink` | #275644 | #B8E7CA | Success text/icons |
| `warning-fill` | #FFF0CC | #40351E | Needs checking and partial estimates |
| `warning-ink` | #654108 | #F5CF7C | Warning text/icons |
| `error-fill` | #FCEAE7 | #442B2A | Incompatible and errors |
| `error-ink` | #8A2D29 | #F5B3AC | Error text/icons and form error edges |
| `info-fill` | #EAF2F7 | #263B49 | Demo notes and informational messages |
| `info-ink` | #2D4F64 | #B9D8EB | Informational text/icons |

Keep these role names in both themes and map them to CSS custom properties during implementation. Use semantic ink and fill as a pair. Warning, error and success also display text such as Needs checking, Incompatible and Compatible. The Sponsored label uses its own amber fill and graphite ink. Decorative borders never serve as the only control boundary. Keep conventional link underlines in running text. Use the corresponding hover and active values for links and primary controls. Secondary controls use `action`, `action-hover` and `action-active` as foreground colours on neutral surfaces, a `control-border` edge, and `surface-subtle` for hover and selected states. Quiet controls use the same foreground roles and subtle hover surface. Reserve `action-ink` for filled primary controls. Convey pressed and selected states with the applicable native or ARIA state.

Light, Dark and System are user preferences. Default to System, follow live OS changes in System, and preserve an explicit choice across page loads on the same browser origin. Fall back to System if storage is unreadable. Keep the stored preference separate from the resolved scheme and apply the latter to native widgets through `color-scheme`. Phase 3 should apply the resolved palette before first paint where practical and verify preference controls after hydration.

### Contrast and focus

WCAG AA design targets are 4.5:1 for ordinary text, 3:1 for large text and 3:1 for essential control boundaries and focus indicators against their adjacent surfaces. These results use linearized sRGB and are rounded for display. Threshold comparisons used unrounded values.

| Checked pair group | Lowest light ratio | Lowest dark ratio |
| --- | --- | --- |
| Body, secondary and muted text on canvas, surface and subtle surface | 5.29 | 5.50 |
| Primary ink against default, hover and active fills | 7.90 | 8.34 |
| Action link states on all three neutral surfaces | 6.68 | 5.70 |
| Control border against all three neutral surfaces | 4.03 | 3.70 |
| Focus against all three neutral surfaces | 6.68 | 6.97 |
| Error ink on neutral surfaces | 7.13 | 6.71 |
| Status and sponsor ink on the matching fill | 7.26 | 7.34 |
| Disabled ink against disabled fill | 5.29 | 5.50 |

Apply a 2px focus outline with a 2px gap on an approved neutral surface. The visible neutral gap separates the ring from a filled action with the same hue. Allow space for it and avoid clipping. On hardware photography and status surfaces, place interactive controls in a neutral container before applying the same focus pattern. Mark disabled controls with native semantics where available and use the defined disabled pairing.

## Typography

Sizes below are CSS px at a 16px root. Implement sizes in rem and line heights as ratios. Prefer locally served WOFF2 for Space Grotesk 500/600 and Inter 400/500/600, with swap and system-ui fallbacks. Keep Bengali font loading for a future locale. Include a glyph-capable fallback for Bengali taka ৳ and check rendering independently of localization. Use tabular figures for BDT values and right-align price columns.

| Style | Family and weight | Size / line height | Tracking |
| --- | --- | --- | --- |
| Editorial display | Space Grotesk 600 | 36/40 narrow, 48/52 at 1024+ | −0.02em |
| H1 | Space Grotesk 600 | 28/34 narrow, 36/42 at 1024+ | −0.01em |
| H2 | Space Grotesk 600 | 24/30 narrow, 28/34 at 1024+ | Normal |
| H3 | Space Grotesk 500 | 20/26 | Normal |
| Body | Inter 400 | 16/24 | Normal |
| UI label | Inter 500 | 14/20 | Normal |
| Metadata | Inter 400 | 14/20 | Normal |
| Caption | Inter 400 | 12/16 | Normal |

Use one H1 per page. Use heading levels in document order and choose display styling independently of the semantic level. Use weight 600 for a short emphasis such as a total.

## Layout and interaction tokens

| Token group | Values and use |
| --- | --- |
| Space | 4, 8, 12, 16, 24, 32, 48, 64px. Use 8–12px within related controls, 16–24px inside cards and 32–64px between sections. |
| Radius | 8px controls, 12px cards and badges, 16px overlays. |
| Elevation | Cards use surface and border. Light overlays add a neutral shadow of 0 8px 24px rgba(32, 37, 33, 0.14). Dark overlays use the raised surface and border for separation. Modal scrim is black at 45% light and 55% dark. |
| Containers | 1280px content maximum and 720px reading maximum. Use 16px gutters below 640px, 24px from 640px and 32px from 1024px. |
| Breakpoints | 640px wider card layouts, 768px tablet layouts, 1024px desktop filter row and split Builder, 1280px wide grids. Use available content width to fit columns without truncating labels. |
| Icons | One line icon family, 16px default, 20px for primary navigation when needed, 1.5px stroke and consistent optical alignment. Give icon-only controls accessible names and design interactive targets toward 44 × 44px. |
| Motion | 120ms control feedback, 180ms overlay opacity and optional small translation, ease-out. Honor reduced motion by removing spatial animation and making state changes immediate. |

## Components and acceptance checks

- Use primary, secondary and quiet buttons, with linked text for navigation and buttons for actions. Give fields persistent labels, hints and associated error messages. Retain combined filter selections when the mobile overlay closes and reopens.
- Product cards show an image, identity, useful category facts, lowest listed price when present, favourite and compare actions. Retailer cards show informational metadata and a Sponsored label where applicable. Use labels for meaningful badges and reserve the strongest visual weight for comparisons and actions.
- Use semantic tables with headers and right-aligned tabular prices. Keep the lowest listed price visible outside sponsored ordering. At narrow widths use a named, keyboard-scrollable region with visible overflow affordance.
- Stack builder slots and the estimate below 1024px. Use a full-height selection dialog below 640px and a contained dialog when space allows. Label dialogs, set initial focus, contain focus while modal, dismiss with Escape and return focus to the trigger.
- Use compact mobile navigation and keep hero text before imagery in narrow reading order. Provide meaningful alt for informative images, empty alt for decorative images and a single accessible name on the brand home link.
- During application implementation verify 320px reflow, 200% text zoom, the 1023/1024px boundary, keyboard access, visible focus, name and state announcements, reduced motion, local theme persistence and System updates in a browser. See the [project acceptance criteria](ACCEPTANCE_CRITERIA.md).
