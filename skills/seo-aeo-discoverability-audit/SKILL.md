---
name: seo-aeo-discoverability-audit
description: Run a read-only SEO and AI-discoverability (AEO) audit of a public WordPress or WooCommerce site. Use when the user asks about SEO, indexability, metadata, sitemaps, structured data, robots.txt, llms.txt, or whether AI agents and answer engines can read their site, for a site they own, manage or are authorized to review.
---

# SEO and AI-discoverability audit

Runs the `audit_seo_discoverability` tool from the `openwpagent` MCP server. It checks homepage indexability and metadata, sitemap quality, structured data, robots rules, llms.txt, access for major AI agents, and a bounded same-domain sample of WooCommerce product pages.

## Before calling the tool

1. Get the site's public URL or domain.
2. Confirm the user owns, manages, or is authorized to review that site. If they have not said so, ask. If they say no or will not confirm, do not call the tool.
3. Never ask for a WordPress login, application password, API key, or Search Console access. The tool does not use them.

## Call

Call `audit_seo_discoverability` with:

- `website_url`: the public homepage URL or domain (3 to 2,000 characters).
- `authorized_to_review`: `true`, and only after the user confirmed it in step 2.

## Report

- Lead with `discoverability_score` and `grade`, then the `summary`.
- Show each entry in `dimensions` with its score, status and passed/issues counts.
- Homepage: title and description with their lengths, canonical, robots, H1 count, Open Graph and Twitter card status.
- Sitemap: whether one was found, its kind, and how many URLs it lists.
- AI access: whether robots.txt and llms.txt exist, and which bots are allowed or blocked.
- Catalog (WooCommerce only, when `catalog.available` is true): how many product pages were sampled and how many passed each check. State that it is a sample.
- Give the `priority_findings` in order of severity, each with its evidence and recommendation.
- Repeat the `scope` statement.

## Limits

- Never claim live search rankings, impressions, clicks or keyword positions. The tool reads no Search Console or analytics data.
- Being allowed in robots.txt does not mean a site is cited by an AI assistant. Report access, not outcomes.
- The audit is read-only. Never say or imply the site was changed.
- Report only what the tool returned. If the tool fails or returns a rate-limit message, say so and do not guess at results.
