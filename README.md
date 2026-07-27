# Nova Bot (Discord)

Small instructions to enable "always reply" mode.

1. Copy `.env.example` to `.env` and fill your `DISCORD_TOKEN` (and `OPENAI_API_KEY` if used).
2. To force the bot to reply to every message, set:

```
ALWAYS_REPLY=true
```

3. Install and run:

```bash
npm install
npm start
```

Notes:
- Enabling `ALWAYS_REPLY` will make the bot reply even to messages without content. Keep in mind replying to other bots can create reply loops; avoid enabling if your server has other auto-responders.
- Make sure `DISCORD_TOKEN` is valid and the bot has required intents (`Message Content` intent enabled).