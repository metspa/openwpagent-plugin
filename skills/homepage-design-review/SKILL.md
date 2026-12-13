---
name: homepage-design-review
description: Review the public homepage design of a WordPress or WooCommerce site at desktop and mobile sizes. Use when the user asks for a design review, UX critique, visual feedback or layout and mobile feedback on the homepage of a site they own, manage or are authorized to review.
---

# Homepage design review

Runs the `review_homepage_design` tool from the `openwpagent` MCP server. It renders the public homepage at desktop and mobile sizes and returns design recommendations with evidence. It can take longer than the other audits because it renders the page.

## Before calling the tool

1. Get the site's public URL or domain.
2. Confirm the user owns, manages, or is authorized to review that site. If they have not said so, ask. If they say no or will not confirm, do not call the tool.
3. Never ask for a WordPress login, application password, API key or page-builder access. The tool does not use them.

## Call

Call `review_homepage_design` once with:

- `website_url`: the public homepage URL or domain (3 to 2,000 characters).
- `authorized_to_review`: `true`, and only after the user confirmed it in step 2.

Do not call it repeatedly for the same site in one conversation unless the user asks for a fresh review.

## Report

- Check `status` first. If it is `partial` or `unavailable`, say so up front and pass on the `warnings`.
- Give the `design_score` when there is one. If it is null, say the review could not be scored and do not invent a number or a grade.
- Name the detected page builder with its confidence level, and the theme if one was found.
- Show each entry in `dimensions` with its score and status (`strong`, `watch`, `weak` or `unscored`).
- Give the `priority_fixes` in order, each with the finding, the evidence and the recommendation.
- Repeat the `scope` statement.

## Limits

- Only the homepage is reviewed, and only as a logged-out visitor sees it.
- The review is read-only. Never say or imply the design was changed.
- Do not claim conversion rates, rankings or traffic effects. The tool measures none of them.
- Report only what the tool returned. If the tool fails or returns a rate-limit message, say so and do not guess at results.
