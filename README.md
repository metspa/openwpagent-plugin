# OpenWP Agent

<!-- TODO before publishing: replace <OWNER> here and in .cursor-plugin/plugin.json with the GitHub account that hosts this repo. -->

A plugin that lets your coding agent run read-only audits of a public WordPress or WooCommerce site: technical health, SEO and AI-discoverability, and homepage design.

It is for people who own, manage, or are authorized to review the site they audit. It never asks for WordPress credentials and never changes the site.

## What you get

One MCP server and four skills.

| Skill | What it does |
| --- | --- |
| `wordpress-site-audit` | Technical health check: security, performance, SEO basics, best practices, WordPress and WooCommerce signals. |
| `seo-aeo-discoverability-audit` | Indexability, metadata, sitemap, structured data, robots.txt, llms.txt, AI-agent access, and a sample of product pages. |
| `homepage-design-review` | Homepage review at desktop and mobile sizes with evidence for each recommendation. |
| `woocommerce-prelaunch-check` | Runs all three and sorts the findings into launch blockers, fix soon, and nice to have. |

## Tools

The plugin connects to `https://app.openwpagent.com/api/public/mcp` and uses three tools:

- `audit_wordpress_site`
- `audit_seo_discoverability`
- `review_homepage_design`

Each takes the same two inputs:

| Input | Type | Meaning |
| --- | --- | --- |
| `website_url` | string | The public homepage URL or domain to review. |
| `authorized_to_review` | boolean | Must be `true`. Set it only when you own, manage, or have permission to review the site. |

This endpoint serves those three tools and nothing else. It needs no sign-in and ignores any `Authorization` header. OpenWPAgent account tools, such as `list_sites` and `update_post`, live on a separate endpoint that needs a sign-in, and this plugin does not use them.

The tools are rate limited. If you get a rate-limit message, wait a few minutes and try again.

## Install

From the marketplace: search for **OpenWP Agent** and install it. (Not listed yet. This line will be updated when it is.)

From source:

```bash
git clone https://github.com/<OWNER>/openwpagent-grok-plugin.git
```

Then copy the folder into your local plugins directory as described under [Test locally](#test-locally).

## Example prompts

- "Audit my WordPress site example.com for technical issues. I own it."
- "Check example.com for SEO and AI-agent discoverability. I manage this site."
- "Review the homepage design of example.com. It's my client's site and I'm authorized to review it."
- "We launch our WooCommerce store at example.com next week. Run a pre-launch check."

The agent asks you to confirm you are authorized before it runs anything, unless you already said so.

## Privacy

- The plugin stores nothing and holds no credentials. `mcp.json` contains a URL and nothing else.
- When you run an audit, the website URL you give is sent to OpenWPAgent, which fetches public pages of that site to produce the report.
- The tools do not log in to WordPress, do not read Search Console or analytics data, and do not change the site.
- Privacy policy: https://openwpagent.com/privacy
- Terms: https://openwpagent.com/terms
- About the service: https://openwpagent.com/chatgpt-app

## Test locally

You need Node 20 or later.

1. Validate the repo:

   ```bash
   npm install
   npm run validate
   ```

2. Check the live endpoint. No session header or sign-in is needed:

   ```bash
   curl -s -X POST https://app.openwpagent.com/api/public/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"local-test","version":"1.0.0"}}}'

   curl -s -X POST https://app.openwpagent.com/api/public/mcp \
     -H "Content-Type: application/json" \
     -H "Accept: application/json, text/event-stream" \
     -d '{"jsonrpc":"2.0","id":2,"method":"tools/list","params":{}}'
   ```

   Responses come back as a server-sent event: an `event: message` line, then a `data:` line with the JSON. On Windows PowerShell, use `curl.exe` and put the JSON body in a file (`-d "@body.json"`) to avoid quoting problems.

3. Copy the plugin, without `.git` and `node_modules`, into your local plugins folder:

   - macOS and Linux: `~/.cursor/plugins/local/openwpagent`
   - Windows: `%USERPROFILE%\.cursor\plugins\local\openwpagent`

4. Reload the app, open **Customize**, and check that the `openwpagent` MCP server and the four skills are listed.

5. Try one of the example prompts on a site you own.

## Support

Email support@openwpagent.com. For security problems, see [SECURITY.md](SECURITY.md).

## License

GPL-2.0-or-later. See [LICENSE](LICENSE).
