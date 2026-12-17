# 0.9.0 RC2 — picker presentation

The owner verified RC1 on YOOtheme Pro 5.0.58 and reported no errors.
Requested a less card-heavy picker closer to the style of the host application.

- Distinct, lightweight YT Icons grid: transparent rounded icon buttons,
  36px previews, title and accessible names, hovered/focused name below grid.
- Responsive grid and compact count/search toolbar. Tabler style selector
  and pagination retained; pagination, filtering and searching reset scroll.
- Monochrome local collections use CSS masks to inherit the editor color;
  image fallback for browsers without CSS mask support. Custom SVGs retain
  their actual sanitized colors, size information and existing UIkit preview.
- Scoped stylesheet loaded only for qualified editor context.
- My Icons retains upload and clearly labelled individual Edit controls.
- No changes to icons, persistence, registration, authorization or public
  page rendering. No changes to native YOOtheme or third-party picker tabs.
- No proprietary UI source or artwork copied.

Verification: 16 Node suites, 33 SVG checks, 15 authorization checks,
15 settings/compatibility checks; PHP syntax lint. Package manifest, archive
integrity, existing SVG asset byte comparison. Optional Chromium fixture
updated but browser runtime unavailable here. Owner should verify actual
visual alignment, hover/focus, pagination, search, selection, and persisted
custom icon rendering in YOOtheme.
