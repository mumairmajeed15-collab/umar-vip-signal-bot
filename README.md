# Umar VIP Signal Bot — Cloudflare Workers

Cloudflare Workers webhook version of Umar VIP Signal Bot.

## Files
- `worker.js`: Telegram webhook handler
- `wrangler.toml`: Worker and KV configuration
- `package.json`: Wrangler deployment dependency

## Cloudflare setup
The KV namespace binding is already configured in `wrangler.toml`:
- Binding: `BOT_DATA`
- Namespace ID: `dd9c360453d04cf69742a067d96cd8b7`

In Worker Settings → Variables and Secrets, add:
- `BOT_TOKEN` (Secret): a newly generated Telegram BotFather token
- `ADMIN_ID` (Text): your Telegram numeric user ID, for admin-only `/result`
- `WEBHOOK_SECRET` (Secret, optional): a random secret string

Deploy command:
`npx wrangler deploy`

## Telegram webhook
After deployment, set the webhook to:
`https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://<YOUR-WORKER-SUBDOMAIN>.workers.dev/webhook`

If you configured `WEBHOOK_SECRET`, also pass Telegram's `secret_token` parameter:
`&secret_token=<YOUR_WEBHOOK_SECRET>`

Never put your Telegram bot token in GitHub or share it in chat.

## Commands
`/start`, `/signals`, `/bigsmall`, `/color`, `/history`, `/stats`, `/help`

Admin-only manual result entry:
`/result BIG`, `/result SMALL`, `/result RED`, `/result GREEN`, `/result VIOLET`

This bot displays manually entered records. It does not automatically fetch PakGames results and does not guarantee predictions or profits.
