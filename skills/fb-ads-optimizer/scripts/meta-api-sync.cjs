#!/usr/bin/env node
/**
 * Đồng bộ Meta Marketing API v24.0 an toàn:
 * - Mặc định chạy --dry-run (chỉ in request dự kiến, KHÔNG sửa tài khoản quảng cáo).
 * - Chỉ gọi ghi Graph API khi truyền --execute VÀ có META_ACCESS_TOKEN + META_AD_ACCOUNT_ID.
 * - Tuyệt đối không in Access Token ra stdout/stderr/file.
 */
const fs = require("fs");
const path = require("path");

const API_BASE = "https://graph.facebook.com/v24.0";

function parseArgs(argv) {
  const args = { "date-preset": "last_7d", execute: false };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--help" || k === "-h") args.help = true;
    else if (k === "--execute") args.execute = true;
    else if (k === "--dry-run") args.execute = false;
    else if (k.startsWith("--")) {
      const key = k.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      args[key] = val;
    }
  }
  return args;
}

async function graphRequest(endpoint, method, token, bodyObj) {
  const url = `${API_BASE}${endpoint}`;
  const opts = {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    }
  };
  if (bodyObj && method !== "GET") {
    opts.body = JSON.stringify(bodyObj);
  }
  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) {
    throw new Error(`Meta Graph API HTTP ${res.status}: ${JSON.stringify(data.error || data)}`);
  }
  return data;
}

async function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.action) {
    console.log("Su dung: node meta-api-sync.cjs --action <verify-account|pull-insights|create-from-plan|apply-decisions> [--plan plan.json] [--decisions actions.json] [--date-preset last_7d] [--out file.json] [--execute]");
    process.exit(args.help ? 0 : 1);
  }

  const token = process.env.META_ACCESS_TOKEN || "";
  const adAccountId = process.env.META_AD_ACCOUNT_ID || "act_<YOUR_AD_ACCOUNT_ID>";

  if (!args.execute) {
    console.log(`[DRY-RUN] Chế độ an toàn đang bật (không gọi ghi lên Meta Graph API ${API_BASE}).`);
    console.log(`- Action: ${args.action}`);
    console.log(`- Ad Account: ${adAccountId}`);
    if (args.action === "create-from-plan" && args.plan) {
      const plan = JSON.parse(fs.readFileSync(path.resolve(args.plan), "utf8"));
      console.log(`- Sẽ kiểm tra currency tài khoản == '${plan.currency}', tạo 1 Campaign (PAUSED), ${plan.adSets.length} Ad Sets (PAUSED).`);
    } else if (args.action === "apply-decisions" && args.decisions) {
      const dec = JSON.parse(fs.readFileSync(path.resolve(args.decisions), "utf8"));
      const actionable = (dec.decisions || []).filter((d) => d.action === "PAUSE_BLEEDER" || d.action === "SCALE_BUDGET");
      console.log(`- Số lệnh cập nhật dự kiến: ${actionable.length} (PAUSE_BLEEDER / SCALE_BUDGET).`);
      actionable.forEach((d) => console.log(`  + ${d.adsetId} (${d.adsetName}) -> ${d.action}${d.recommendedBudget ? ` (budget=${d.recommendedBudget})` : ""}`));
    }
    console.log("-> Để thực thi thật, đặt biến môi trường META_ACCESS_TOKEN, META_AD_ACCOUNT_ID và thêm cờ --execute.");
    return;
  }

  if (!token || adAccountId.includes("<")) {
    console.error("Lỗi: Cần thiết lập biến môi trường META_ACCESS_TOKEN và META_AD_ACCOUNT_ID trước khi chạy --execute.");
    process.exit(1);
  }

  if (args.action === "verify-account") {
    const info = await graphRequest(`/${adAccountId}?fields=id,name,currency,account_status,timezone_name`, "GET", token);
    console.log(JSON.stringify(info, null, 2));
  } else if (args.action === "pull-insights") {
    const fields = "adset_id,adset_name,ad_name,spend,impressions,reach,inline_link_clicks,actions,action_values";
    const data = await graphRequest(`/${adAccountId}/insights?level=ad&date_preset=${encodeURIComponent(args["date-preset"])}&fields=${fields}&limit=200`, "GET", token);
    if (args.out) {
      fs.writeFileSync(path.resolve(args.out), JSON.stringify(data, null, 2), "utf8");
      console.log(`Đã lưu insights vào ${path.resolve(args.out)}`);
    } else {
      console.log(JSON.stringify(data, null, 2));
    }
  } else if (args.action === "create-from-plan") {
    const plan = JSON.parse(fs.readFileSync(path.resolve(args.plan), "utf8"));
    const acc = await graphRequest(`/${adAccountId}?fields=currency`, "GET", token);
    if (String(acc.currency).toUpperCase() !== String(plan.currency).toUpperCase()) {
      throw new Error(`CHẶN AN TOÀN: Tiền tệ tài khoản (${acc.currency}) không khớp kế hoạch (${plan.currency}).`);
    }
    const campRes = await graphRequest(`/${adAccountId}/campaigns`, "POST", token, plan.campaignPayload);
    const created = { campaignId: campRes.id, adSets: [] };
    for (const s of plan.adSets) {
      const adSetBody = { ...s.adSetPayload, campaign_id: campRes.id, status: "PAUSED" };
      const adSetRes = await graphRequest(`/${adAccountId}/adsets`, "POST", token, adSetBody);
      created.adSets.push({ adSetId: adSetRes.id });
    }
    console.log("Đã tạo thành công (trạng thái PAUSED):", JSON.stringify(created, null, 2));
  } else if (args.action === "apply-decisions") {
    const dec = JSON.parse(fs.readFileSync(path.resolve(args.decisions), "utf8"));
    for (const d of dec.decisions || []) {
      if (d.action === "PAUSE_BLEEDER" && d.adsetId) {
        await graphRequest(`/${d.adsetId}`, "POST", token, { status: "PAUSED" });
        console.log(`PAUSED: ${d.adsetId}`);
      } else if (d.action === "SCALE_BUDGET" && d.adsetId && d.recommendedBudget > 0) {
        await graphRequest(`/${d.adsetId}`, "POST", token, { daily_budget: d.recommendedBudget });
        console.log(`SCALED: ${d.adsetId} -> ${d.recommendedBudget}`);
      }
    }
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
