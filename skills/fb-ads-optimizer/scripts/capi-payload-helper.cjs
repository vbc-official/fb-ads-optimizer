#!/usr/bin/env node
/**
 * Chuẩn hóa & băm SHA-256 dữ liệu khách hàng cho Meta Conversions API (CAPI v24.0).
 * - Chuẩn hóa SĐT Việt Nam: 09xx -> 849xx; bỏ +, khoảng trắng, dấu gạch ngang.
 * - Chuẩn hóa email: trim().toLowerCase().
 * - Sinh event_id khử trùng với Browser Pixel.
 */
const crypto = require("crypto");

function parseArgs(argv) {
  const args = { currency: "VND", format: "json", send: false, execute: false };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--help" || k === "-h") args.help = true;
    else if (k === "--send") args.send = true;
    else if (k === "--execute") args.execute = true;
    else if (k.startsWith("--")) {
      const key = k.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      args[key] = val;
    }
  }
  return args;
}

function sha256(str) {
  return crypto.createHash("sha256").update(str).digest("hex");
}

function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function normalizeVnPhone(phone) {
  const digits = String(phone || "").replace(/[^\d]/g, "");
  if (!digits) return "";
  if (digits.startsWith("0")) return "84" + digits.slice(1);
  return digits;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.event) {
    console.log("Su dung: node capi-payload-helper.cjs --event <Purchase|Lead|CompleteRegistration> [--email a@b.com] [--phone 0912345678] [--value 1200000] [--currency VND] [--event-id id] [--source-url https://...] [--test-event-code TEST123] [--send --execute]");
    process.exit(args.help ? 0 : 1);
  }

  const userData = {};
  if (args.email) userData.em = [sha256(normalizeEmail(args.email))];
  if (args.phone) userData.ph = [sha256(normalizeVnPhone(args.phone))];

  const eventId = args["event-id"] || `evt_${Date.now()}_${crypto.randomBytes(4).toString("hex")}`;
  const eventObj = {
    event_name: args.event,
    event_time: Math.floor(Date.now() / 1000),
    event_id: eventId,
    action_source: "website",
    user_data: userData
  };
  if (args["source-url"]) eventObj.event_source_url = args["source-url"];
  if (args.value !== undefined) {
    eventObj.custom_data = {
      currency: String(args.currency || "VND").toUpperCase(),
      value: Number(args.value)
    };
  }

  const payload = { data: [eventObj] };
  if (args["test-event-code"]) payload.test_event_code = args["test-event-code"];

  if (args.send && args.execute) {
    const token = process.env.META_ACCESS_TOKEN || "";
    const pixelId = process.env.META_PIXEL_ID || "";
    if (!token || !pixelId) {
      console.error("Lỗi: Cần META_ACCESS_TOKEN và META_PIXEL_ID để gửi sự kiện CAPI.");
      process.exit(1);
    }
    const res = await fetch(`https://graph.facebook.com/v24.0/${pixelId}/events`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });
    const out = await res.json();
    console.log(JSON.stringify(out, null, 2));
    return;
  }

  console.log(JSON.stringify(payload, null, 2));
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
