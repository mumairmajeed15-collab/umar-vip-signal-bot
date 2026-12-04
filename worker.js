const DEFAULT_STATE = {
  last_bigsmall: "ابھی کوئی نتیجہ درج نہیں",
  last_color: "ابھی کوئی رنگ درج نہیں",
  history: []
};

async function loadState(env) {
  if (!env.BOT_DATA) return structuredClone(DEFAULT_STATE);
  const saved = await env.BOT_DATA.get("bot_state", "json");
  return saved || structuredClone(DEFAULT_STATE);
}

async function saveState(env, state) {
  if (!env.BOT_DATA) throw new Error("KV binding BOT_DATA is missing");
  await env.BOT_DATA.put("bot_state", JSON.stringify(state));
}

async function sendMessage(env, chatId, text) {
  const response = await fetch(`https://api.telegram.org/bot${env.BOT_TOKEN}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text })
  });
  if (!response.ok) {
    const detail = await response.text();
    console.error("Telegram sendMessage failed:", response.status, detail);
  }
}

function commandText(text) {
  return (text || "").trim().split("@")[0].toLowerCase();
}

async function handleMessage(env, message) {
  if (!message?.chat?.id) return;
  const chatId = message.chat.id;
  const rawText = message.text || "";
  const text = commandText(rawText);
  const state = await loadState(env);

  if (text === "/start") {
    await sendMessage(env, chatId,
      "Welcome to Umar VIP Signal Bot!\\n\\nCommands:\\n/signals\\n/bigsmall\\n/color\\n/history\\n/stats\\n/help\\n\\nنتائج کی ضمانت نہیں ہے۔");
  } else if (text === "/help") {
    await sendMessage(env, chatId,
      "Commands:\\n/signals - Latest recorded status\\n/bigsmall - Big/Small status\\n/color - Color status\\n/history - Recent records\\n/stats - Statistics\\n\\nنتائج کی ضمانت نہیں ہے۔");
  } else if (text === "/signals") {
    await sendMessage(env, chatId,
      `Latest recorded status:\\nBig/Small: ${state.last_bigsmall}\\nColor: ${state.last_color}\\nیہ پیش گوئی نہیں، صرف درج شدہ ریکارڈ ہے۔`);
  } else if (text === "/bigsmall") {
    await sendMessage(env, chatId, `Last recorded Big/Small: ${state.last_bigsmall}`);
  } else if (text === "/color") {
    await sendMessage(env, chatId, `Last recorded color: ${state.last_color}`);
  } else if (text === "/history") {
    const recent = state.history.slice(-10);
    await sendMessage(env, chatId, recent.length ? recent.join("\\n") : "ابھی کوئی ریکارڈ موجود نہیں۔");
  } else if (text === "/stats") {
    const bigSmallCount = state.history.filter(x => x.startsWith("Big/Small:")).length;
    const colorCount = state.history.filter(x => x.startsWith("Color:")).length;
    await sendMessage(env, chatId,
      `Total recorded entries: ${state.history.length}\\nBig/Small entries: ${bigSmallCount}\\nColor entries: ${colorCount}\\nیہ ریکارڈ ہے، تصدیق شدہ Win/Loss ڈیٹا نہیں۔`);
  } else if (text.startsWith("/result")) {
    if (!env.ADMIN_ID) {
      await sendMessage(env, chatId, "Admin setup مکمل نہیں۔ مالک سے ADMIN_ID سیٹ کروائیں۔");
      return;
    }
    if (String(chatId) !== String(env.ADMIN_ID) && String(message.from?.id) !== String(env.ADMIN_ID)) {
      await sendMessage(env, chatId, "یہ کمانڈ صرف Bot Admin استعمال کر سکتا ہے۔");
      return;
    }
    const value = rawText.trim().replace(/^\/result(?:@\w+)?\s*/i, "").toUpperCase();
    if (["BIG", "SMALL"].includes(value)) {
      state.last_bigsmall = value;
      state.history.push(`Big/Small: ${value}`);
      await saveState(env, state);
      await sendMessage(env, chatId, `Result recorded: ${value}`);
    } else if (["RED", "GREEN", "VIOLET"].includes(value)) {
      state.last_color = value;
      state.history.push(`Color: ${value}`);
      await saveState(env, state);
      await sendMessage(env, chatId, `Color recorded: ${value}`);
    } else {
      await sendMessage(env, chatId, "استعمال:\\n/result BIG\\n/result SMALL\\n/result RED\\n/result GREEN\\n/result VIOLET");
    }
  }
}

export default {
  async fetch(request, env) {
    if (request.method === "GET") {
      return new Response("Umar VIP Signal Bot is running!", { status: 200 });
    }
    const url = new URL(request.url);
    if (url.pathname !== "/webhook" || request.method !== "POST") {
      return new Response("Not found", { status: 404 });
    }
    if (!env.BOT_TOKEN) {
      return new Response("BOT_TOKEN secret is missing", { status: 500 });
    }
    if (!env.BOT_DATA) {
      return new Response("KV binding BOT_DATA is missing", { status: 500 });
    }
    if (env.WEBHOOK_SECRET) {
      const supplied = request.headers.get("X-Telegram-Bot-Api-Secret-Token");
      if (supplied !== env.WEBHOOK_SECRET) {
        return new Response("Unauthorized", { status: 401 });
      }
    }
    try {
      const update = await request.json();
      if (update.message) await handleMessage(env, update.message);
      return new Response("OK", { status: 200 });
    } catch (error) {
      console.error("Webhook error:", error);
      return new Response("Internal error", { status: 500 });
    }
  }
};
