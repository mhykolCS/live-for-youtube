# Project Rules

Follow these non-negotiable rules across all code, UI, copy, comments, and documentation in this repository.

## 1. No Em Dashes
- Never use em dashes (`\u2014`) anywhere in UI copy, HTML, JS, CSS, comments, commit messages, or Markdown documentation.
- Use standard punctuation instead: commas, colons, parentheses, periods, or plain hyphens (`-`) for compound words.
- If a parser regex must match dashes coming from external text, use Unicode escapes (such as `\u2014`) rather than a literal character.

## 2. No One-Sided Borders
- Never use one-sided borders in CSS (`border-top`, `border-right`, `border-bottom`, `border-left`, `border-block-*`, `border-inline-*`).
- Never simulate a one-sided accent border using pseudo-elements (such as bottom tab bars or left accent stripes) or directional offset `box-shadow` tricks.
- Separate layout surfaces with background contrast, spacing, or uniform all-around borders (`border: 1px solid ...`).

## 3. No Status Indicators
- Never add connection, session, health, or readiness status indicators anywhere in the UI (for example, "Connected", "Online", "Ready", or green/amber/red status dots or pills in headers or toolbars).
- Do not add pulsing dots or ambient status badges to branding or navigation chrome.

## 4. No Helper Text
- Never add explanatory helper text, instructional subtitles beneath page headings, modal explainer paragraphs, keyboard-shortcut hints in placeholders, or verbose prose in empty states.
- Keep UI labels concise, direct, and self-evident.
