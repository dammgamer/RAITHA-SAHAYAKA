# EduGuard animated icon pack

12 animated SVG icons with transparent backgrounds, in the EduGuard brand colors (teal #1B7F8C, dark teal #0B3D4F, alert red #D64545).

- `icons/*.svg` — one file per icon. Use them with `<img src="icons/at-risk.svg">` or inline the SVG code into React.
- `preview.html` — open in a browser to see all icons animate.

Animations are pure CSS inside each SVG, so no JavaScript is needed. They respect `prefers-reduced-motion` and stop animating for users who turn that setting on.

Icons: dashboard, attendance, at-risk, intervention, parent-message, voice-checkin, calendar, student, backup, settings, audit-log, trend-up.

Note: inline SVGs keep their animation in React and other frameworks; `<img>` tags also animate. Change the colors by editing the `stroke="..."` values.
