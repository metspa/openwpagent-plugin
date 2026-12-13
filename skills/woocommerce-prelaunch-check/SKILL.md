---
name: woocommerce-prelaunch-check
description: Run a full read-only pre-launch check of a WooCommerce or WordPress store by chaining the technical audit, the SEO and AI-discoverability audit, and the homepage design review. Use when the user is about to launch, relaunch or migrate a store, or asks whether their site is ready to go live, for a site they own, manage or are authorized to review.
---

# WooCommerce pre-launch check

Chains all three tools from the `openwpagent` MCP server into one launch-readiness report.

## Before calling any tool

1. Get the store's public URL or domain. A staging site works only if it is reachable on the public internet without a login.
2. Confirm once that the user owns, manages, or is authorized to review the site. If they have not said so, ask. If they say no or will not confirm, call nothing.
3. Never ask for a WordPress login, application password, API key, payment gateway keys or hosting credentials. The tools do not use them.

## Calls

Use the same input for all three: `website_url` (the public URL or domain) and `authorized_to_review: true`.

1. `audit_wordpress_site` for technical health.
2. `audit_seo_discoverability` for SEO, sitemap, structured data and AI-agent access.
3. `review_homepage_design` for the homepage at desktop and mobile sizes.

Call each tool once. If one fails or is rate limited, continue with the others and say which part is missing.

## Report

1. Three headline numbers: technical `score` and `grade`, `discoverability_score` and `grade`, and `design_score` (say so if it is null or the review was partial).
2. Whether WooCommerce was detected. If `is_woocommerce` is false, say so and note that the product-page checks did not run.
3. Launch blockers: every finding with `critical` or `high` severity across the three results, merged and de-duplicated, each with its evidence and recommendation.
4. Fix soon: `medium` findings and design dimensions marked `weak`.
5. Nice to have: `low` findings and dimensions marked `watch`.
6. Product pages: the sampled-catalog results from the SEO audit (status, indexability, canonical, Product schema, content depth, image alt text). State that it is a sample.
7. Not checked: checkout and payment flows, order emails, tax and shipping settings, plugin and theme versions behind the login, backups, and anything in wp-admin. Tell the user to test these by hand before launch.

## Limits

- All three tools are read-only. Never say or imply the site was changed, fixed or made ready.
- Do not give a go or no-go verdict as fact. Give the findings and let the user decide.
- Never claim live search rankings, traffic or Search Console data.
- Report only what the tools returned.
