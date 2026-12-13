# Changelog

This project follows [Semantic Versioning](https://semver.org/).

## 1.0.0 - 2026-12-13

First release.

- Connects to the public-only OpenWPAgent MCP endpoint at `https://app.openwpagent.com/api/public/mcp`, which serves only the three read-only audit tools.
- Four skills: `wordpress-site-audit`, `seo-aeo-discoverability-audit`, `homepage-design-review` and `woocommerce-prelaunch-check`.
- `npm run validate` checks the manifest, skills and MCP config before publishing.
- Licensed under MIT.
