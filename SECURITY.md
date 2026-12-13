# Security

## Reporting a problem

Email **support@openwpagent.com** with a description of the issue, steps to reproduce it, and the plugin version. Please do not open a public issue for a security problem.

We aim to reply within three business days.

## What is in scope

- This repository: the plugin manifest, `mcp.json`, the skills and the validation script.
- The public MCP endpoint the plugin connects to, `https://app.openwpagent.com/api/public/mcp`.

## What the plugin does and does not do

- It holds no credentials. `mcp.json` has a URL and nothing else.
- The three tools read public pages of the website you name. They do not log in to WordPress and do not change the site.
- Each tool requires `authorized_to_review: true`. Only audit sites you own, manage, or have permission to review.

Never send WordPress logins, API keys or other secrets in a report or in a chat with the plugin. It does not need them.
