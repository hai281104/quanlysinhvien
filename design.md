# Design System: Cổng Tra Cứu Mã Số Sinh Viên

Locked Hallmark v2.0.0 system (`theme: Coral`, `scope: app`, `genre: modern-minimal`). All routes share this token set, surface ladder, typography, and control grammar.

## Surfaces and palette

- Paper ground: `--color-paper` (`oklch(97% 0.006 55)`)
- Felt desk surface: `--color-desk` (`oklch(94.3% 0.008 64)`) with subtle generated fibre texture (`/felt.svg`)
- Cotton stationery sheet: `--color-cotton` (`oklch(98.8% 0.0045 80)`) with left-lit edges (`--edge-stock`, `--cast-stock`) and `/cotton.svg`
- Ink board (primary controls): `--color-board` (`oklch(22% 0.011 40)`) paired with `--color-board-type`
- Coral signal (restraint under 5%): `--color-focus`, `--color-accent-2`, and `--color-paid` used strictly for keyboard focus rings, link underline hovers, and settled status stamps
- Semantic statuses: `--color-error`, `--color-success`, `--color-warn`, `--color-info` with paired `-surface` and `-rule` OKLCH tokens

## Typography

- Primary display and body face: `"Be Vietnam Pro", "General Sans", ui-sans-serif, system-ui, sans-serif` (weights 400, 500, 600)
- Codes, MSSV, and aligned tabular figures: `"Geist Mono", ui-monospace, monospace`
- Labels, table heads, and nav links: sentence case, body face a step smaller (`--text-xs` / `--text-sm`), untracked (never tracked uppercase)

## Controls and tables

- Primary button: ink board `.ctrl-btn--primary` (one filled primary per screen/dialog)
- Secondary button: letterpress cotton card `.ctrl-btn--card`
- Tab switching: sunken cotton groove `.groove-track` with `.groove-tab`
- Inputs: 1px `--color-muted` border, constant width across states, inset `:focus-visible` ring, reserved `1lh` helper/error slot
- Tables: full-width hairline-ruled `.registry-table` with sentence-case headers, no outer card-inside-card nesting
