# Umar VIP Signal Bot — Cloudflare Workers

This is the Cloudflare Workers version of the original Flask bot.

## Files
- `worker.js`: Telegram webhook handler
- `wrangler.toml`: Cloudflare Worker configuration
- `package.json`: Wrangler dependency

## Before deployment
1. Create a Cloudflare Workers KV namespace named `UMAR_VIP_BOT_DATA`.
2. Copy its namespace ID into `wrangler.toml` in place of `REPLACE_WITH_YOUR_KV_NAMESPACE_ID`.
3. In Cloudflare Worker settings, add these secrets/variables:
   - `BOT_TOKEN` (secret): new token from BotFather
   - `ADMIN_ID` (text): your Telegram numeric user ID; required to use `/result`
   - `WEBHOOK_SECRET` (secret, optional): a random string for webhook verification
4. Deploy with `npx wrangler deploy`.

## Telegram webhook
After deployment, set the webhook using this URL in a browser, replacing placeholders:
`https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://<YOUR-WORKER-SUBDOMAIN>.workers.dev/webhook`

If `WEBHOOK_SECRET` is configured, use Telegram's `secret_token` parameter too:
`https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook?url=https://<YOUR-WORKER-SUBDOMAIN>.workers.dev/webhook&secret_token=<YOUR_WEBHOOK_SECRET>`

Never publish your bot token or commit it to GitHub.

## Commands
`/start`, `/signals`, `/bigsmall`, `/color`, `/history`, `/stats`, `/help`

Admin-only manual result entry:
`/result BIG`, `/result SMALL`, `/result RED`, `/result GREEN`, `/result VIOLET`

This bot displays manually entered records. It does not fetch PakGames results or guarantee predictions/profits.
