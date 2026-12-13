---
name: wordpress-site-audit
description: Run a read-only technical health audit of a public WordPress or WooCommerce site. Use when the user asks to audit, check, scan or health-check a WordPress site, or asks about its security, performance, SEO basics or best-practice issues, for a site they own, manage or are authorized to review.
---

# WordPress site audit

Runs the `audit_wordpress_site` tool from the `openwpagent` MCP server. It reads only what the site serves publicly and reports security, performance, SEO, best-practice, WordPress and WooCommerce signals.

## Before calling the tool

1. Get the site's public URL or domain.
2. Confirm the user owns, manages, or is authorized to review that site. If they have not said so, ask. If they say no or will not confirm, do not call the tool.
3. Never ask for a WordPress login, application password, API key or hosting credentials. The tool does not use them.

## Call

Call `audit_wordpress_site` with:

- `website_url`: the public homepage URL or domain (3 to 2,000 characters).
- `authorized_to_review`: `true`, and only after the user confirmed it in step 2.

## Report

- Lead with the overall `score` and `grade`, then the one-line `summary`.
- Say whether WordPress and WooCommerce were detected (`is_wordpress`, `is_woocommerce`).
- List the per-category scores from `categories`.
- Give the `priority_findings` in order of severity. For each one include the area, the finding, the `evidence` the tool returned, and the recommendation.
- Repeat the `scope` statement so the user knows what was and was not checked.

## Limits

- The audit is read-only. Never say or imply the site was changed, fixed or updated.
- It sees public pages only. It has no access to wp-admin, the database, server logs, Search Console or analytics.
- Do not claim live search rankings or traffic numbers.
- Report only what the tool returned. If the tool fails or returns a rate-limit message, say so and do not guess at results.
