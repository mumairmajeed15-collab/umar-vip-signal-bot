
import os
import requests
from flask import Flask, request

app = Flask(__name__)

TOKEN = os.environ.get("BOT_TOKEN")
API = f"https://api.telegram.org/bot{TOKEN}"

last_bigsmall = "ابھی کوئی نتیجہ درج نہیں"
last_color = "ابھی کوئی رنگ درج نہیں"
history = []

def send(chat_id, text):
    requests.post(
        f"{API}/sendMessage",
        json={"chat_id": chat_id, "text": text},
        timeout=15
    )

def handle_message(message):
    global last_bigsmall, last_color

    chat_id = message["chat"]["id"]
    text = message.get("text", "").strip().lower()

    if text == "/start":
        send(chat_id, "Welcome to Umar VIP Signal Bot!\n\n"
             "Commands:\n/signals\n/bigsmall\n/color\n"
             "/history\n/stats\n/help\n\n"
             "نتائج کی ضمانت نہیں ہے۔")

    elif text == "/help":
        send(chat_id, "Commands:\n/signals - Latest status\n"
             "/bigsmall - Big Small status\n/color - Color status\n"
             "/history - Recent records\n/stats - Statistics")

    elif text == "/signals":
        send(chat_id, f"Latest recorded status:\n"
             f"Big/Small: {last_bigsmall}\nColor: {last_color}\n"
             "یہ پیش گوئی نہیں، صرف درج شدہ ریکارڈ ہے۔")

    elif text == "/bigsmall":
        send(chat_id, f"Last recorded Big/Small: {last_bigsmall}")

    elif text == "/color":
        send(chat_id, f"Last recorded color: {last_color}")

    elif text == "/history":
        send(chat_id, "\n".join(history[-10:]) if history
             else "ابھی کوئی ریکارڈ موجود نہیں۔")

    elif text == "/stats":
        send(chat_id, f"Total recorded entries: {len(history)}\n"
             "ابھی تصدیق شدہ Win/Loss ڈیٹا موجود نہیں۔")

    elif text.startswith("/result "):
        value = text.replace("/result ", "").strip().upper()
        if value in ["BIG", "SMALL"]:
            last_bigsmall = value
            history.append("Big/Small: " + value)
            send(chat_id, f"Result recorded: {value}")
        elif value in ["RED", "GREEN", "VIOLET"]:
            last_color = value
            history.append("Color: " + value)
            send(chat_id, f"Color recorded: {value}")
        else:
            send(chat_id, "Use /result BIG, /result SMALL, "
                 "/result RED, /result GREEN or /result VIOLET")

@app.route("/", methods=["GET"])
def home():
    return "Umar VIP Signal Bot is running!"

@app.route("/webhook", methods=["POST"])
def webhook():
    data = request.get_json(silent=True) or {}
    if "message" in data:
        handle_message(data["message"])
    return "OK", 200

if __name__ == "__main__":
    app.run(host="0.0.0.0",
            port=int(os.environ.get("PORT", 10000)))
