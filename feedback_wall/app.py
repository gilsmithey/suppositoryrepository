"""
Positive Feedback Wall — Flask app that polls re:amaze for conversations
tagged "Positive Feedback" and serves a carousel display.
"""

import os
import sqlite3
import html
import threading
import time
from datetime import datetime

import requests
from flask import Flask, jsonify, send_from_directory
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder="static")

DB_PATH = os.path.join(os.path.dirname(__file__), "feedback.db")
POLL_INTERVAL_SECONDS = int(os.environ.get("POLL_INTERVAL_SECONDS", 600))  # 10 min

# re:amaze API config
REAMAZE_BRAND = os.environ.get("REAMAZE_BRAND", "")
REAMAZE_EMAIL = os.environ.get("REAMAZE_EMAIL", "")
REAMAZE_API_TOKEN = os.environ.get("REAMAZE_API_TOKEN", "")
REAMAZE_TAG = os.environ.get("REAMAZE_TAG", "Positive Feedback")

BASE_URL = f"https://{REAMAZE_BRAND}.reamaze.io/api/v1"


def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.execute("""
        CREATE TABLE IF NOT EXISTS feedback (
            id TEXT PRIMARY KEY,
            customer_name TEXT,
            message TEXT,
            created_at TEXT
        )
    """)
    conn.commit()
    conn.close()


def strip_html(text):
    """Crude HTML tag removal for display purposes."""
    import re
    clean = re.sub(r"<[^>]+>", " ", text)
    clean = html.unescape(clean)
    return " ".join(clean.split())


def fetch_conversations():
    """Fetch all 'Positive Feedback' tagged conversations from re:amaze."""
    if not all([REAMAZE_BRAND, REAMAZE_EMAIL, REAMAZE_API_TOKEN]):
        print("[poll] Missing re:amaze credentials — skipping fetch.")
        return

    print(f"[poll] Fetching conversations tagged '{REAMAZE_TAG}'...")
    page = 1
    new_count = 0
    conn = get_db()

    while True:
        try:
            resp = requests.get(
                f"{BASE_URL}/conversations",
                params={"tag": REAMAZE_TAG, "page": page},
                auth=(REAMAZE_EMAIL, REAMAZE_API_TOKEN),
                headers={"Accept": "application/json"},
                timeout=30,
            )
            resp.raise_for_status()
        except requests.RequestException as exc:
            print(f"[poll] API request failed (page {page}): {exc}")
            break

        data = resp.json()
        conversations = data.get("conversations", [])
        if not conversations:
            break

        for convo in conversations:
            slug = convo.get("slug", "")
            author = convo.get("author", {})
            customer_name = author.get("name") or author.get("email") or "A Customer"
            message_body = convo.get("message", {}).get("body", "")
            created_at = convo.get("created_at", "")

            display_message = strip_html(message_body)
            if not display_message:
                continue

            existing = conn.execute(
                "SELECT id FROM feedback WHERE id = ?", (slug,)
            ).fetchone()
            if not existing:
                conn.execute(
                    "INSERT INTO feedback (id, customer_name, message, created_at) VALUES (?, ?, ?, ?)",
                    (slug, customer_name, display_message, created_at),
                )
                new_count += 1

        page_count = data.get("page_count", 1)
        if page >= page_count:
            break
        page += 1

    conn.commit()
    conn.close()
    print(f"[poll] Done. {new_count} new feedback item(s) added.")


def poll_loop():
    """Background thread that periodically fetches new feedback."""
    while True:
        try:
            fetch_conversations()
        except Exception as exc:
            print(f"[poll] Unexpected error: {exc}")
        time.sleep(POLL_INTERVAL_SECONDS)


# --- Routes ---


@app.route("/")
def index():
    return send_from_directory(app.static_folder, "index.html")


@app.route("/api/feedback")
def api_feedback():
    conn = get_db()
    rows = conn.execute(
        "SELECT customer_name, message, created_at FROM feedback ORDER BY created_at DESC"
    ).fetchall()
    conn.close()
    return jsonify(
        [
            {
                "customer_name": row["customer_name"],
                "message": row["message"],
                "created_at": row["created_at"],
            }
            for row in rows
        ]
    )


# --- Startup ---

init_db()

if os.environ.get("WERKZEUG_RUN_MAIN") == "true" or not app.debug:
    poller = threading.Thread(target=poll_loop, daemon=True)
    poller.start()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=False)
