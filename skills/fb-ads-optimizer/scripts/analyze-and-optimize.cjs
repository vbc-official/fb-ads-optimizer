#!/usr/bin/env node
/**
 * Phân tích báo cáo Facebook/Meta Ads Manager (CSV hoặc JSON) & xuất lệnh tối ưu 5 trạng thái:
 * PAUSE_BLEEDER | SCALE_BUDGET | REFRESH_CREATIVE_FATIGUE | WAIT_LEARNING_PHASE | KEEP_STEADY
 */
const fs = require("fs");
const path = require("path");

function parseArgs(argv) {
  const args = { format: "md", goal: "MESSAGING", "max-scale-pct": 20 };
  for (let i = 2; i < argv.length; i++) {
    const k = argv[i];
    if (k === "--help" || k === "-h") args.help = true;
    else if (k.startsWith("--")) {
      const key = k.slice(2);
      const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[++i] : "true";
      args[key] = val;
    }
  }
  return args;
}

function parseCsvLine(line) {
  const out = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') { cur += '"'; i++; }
      else inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function loadRows(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const raw = fs.readFileSync(path.resolve(filePath), "utf8").replace(/^\uFEFF/, "");
  if (ext === ".json") {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : (parsed.data || []);
  }
  const lines = raw.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const headers = parseCsvLine(lines[0]);
  return lines.slice(1).map((line) => {
    const cols = parseCsvLine(line);
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = cols[idx] ?? ""; });
    return obj;
  });
}

function fmt(n) {
  return Math.round(n).toLocaleString("vi-VN");
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.input || !args["target-cpa"]) {
    console.log("Su dung: node analyze-and-optimize.cjs --input <insights.csv|json> --goal <SALES|MESSAGING|LEADS> --target-cpa <num> [--target-roas <num>] [--max-scale-pct 20] [--out <actions.json>] [--format md|json]");
    process.exit(args.help ? 0 : 1);
  }

  const targetCpa = Number(args["target-cpa"]);
  const targetRoas = args["target-roas"] ? Number(args["target-roas"]) : 0;
  const maxScalePct = Math.min(25, Math.max(5, Number(args["max-scale-pct"] || 20)));
  const rows = loadRows(args.input);

  const decisions = [];
  let totalSpend = 0, totalConv = 0, totalRev = 0;

  for (const r of rows) {
    const id = r.adset_id || r.id || "";
    const name = r.adset_name || r.name || id;
    const adName = r.ad_name || "";
    const budget = Number(r.daily_budget || 0);
    const spend = Number(r.spend || 0);
    const imps = Number(r.impressions || 0);
    const reach = Number(r.reach || 0);
    const clicks = Number(r.inline_link_clicks || r.clicks || 0);
    const v3s = Number(r.video_3s_views || 0);
    const thru = Number(r.thruplays || 0);
    const conv = Number(r.conversions || 0);
    const rev = Number(r.purchase_value || 0);

    totalSpend += spend;
    totalConv += conv;
    totalRev += rev;

    const cpa = conv > 0 ? spend / conv : null;
    const roas = spend > 0 && rev > 0 ? rev / spend : null;
    const freq = reach > 0 ? imps / reach : 0;
    const linkCtr = imps > 0 ? (clicks / imps) * 100 : 0;
    const hookRate = imps > 0 && v3s > 0 ? (v3s / imps) * 100 : null;
    const holdRate = v3s > 0 && thru > 0 ? (thru / v3s) * 100 : null;

    let action = "KEEP_STEADY";
    let newBudget = budget;
    let reason = "CPA nằm trong vùng mục tiêu.";

    if ((spend >= targetCpa * 2 && conv === 0) || (spend >= targetCpa * 3 && cpa !== null && cpa > targetCpa * 1.5) || (targetRoas > 0 && spend >= targetCpa * 3 && (roas === null || roas < targetRoas * 0.7))) {
      action = "PAUSE_BLEEDER";
      reason = conv === 0
        ? `Chi tiêu ${fmt(spend)} (>= 2x CPA mục tiêu) nhưng 0 chuyển đổi.`
        : `CPA ${fmt(cpa)} vượt >1,5x mục tiêu (${fmt(targetCpa)}).`;
    } else if (freq >= 2.5 && (linkCtr < 1.0 || (cpa !== null && cpa > targetCpa * 1.15))) {
      action = "REFRESH_CREATIVE_FATIGUE";
      reason = `Frequency ${freq.toFixed(2)} >= 2,5 kèm CTR ${linkCtr.toFixed(2)}% / CPA ${cpa ? fmt(cpa) : "N/A"} suy giảm - cần thay Hook mới.`;
    } else if (spend < targetCpa * 1.5 && conv < 3) {
      action = "WAIT_LEARNING_PHASE";
      reason = `Chi tiêu mới đạt ${fmt(spend)} (< 1,5x CPA mục tiêu) - giữ nguyên để máy học.`;
    } else if (conv >= 3 && cpa !== null && cpa <= targetCpa * 0.85 && freq < 2.5 && (targetRoas === 0 || (roas !== null && roas >= targetRoas * 1.2))) {
      action = "SCALE_BUDGET";
      newBudget = budget > 0 ? Math.round(budget * (1 + maxScalePct / 100)) : 0;
      reason = `Đạt ${conv} chuyển đổi, CPA ${fmt(cpa)} <= 0,85x mục tiêu, Freq ${freq.toFixed(2)} - tăng tối đa +${maxScalePct}%.`;
    }

    // Chẩn đoán nút thắt phễu Creative
    const funnelNotes = [];
    if (hookRate !== null && hookRate < 20) funnelNotes.push(`Hook Rate yếu (${hookRate.toFixed(1)}% < 20%): sửa 3s đầu video`);
    if (holdRate !== null && holdRate < 20) funnelNotes.push(`Hold Rate thấp (${holdRate.toFixed(1)}% < 20%): rút gọn thân video`);
    if (linkCtr >= 1.5 && cpa !== null && cpa > targetCpa * 1.15) funnelNotes.push("CTR tốt nhưng CPA cao: kiểm tra giá/landing page hoặc tốc độ chốt inbox");

    decisions.push({
      adsetId: id,
      adsetName: name,
      adName,
      action,
      currentBudget: budget,
      recommendedBudget: newBudget,
      metrics: {
        spend: Math.round(spend),
        conversions: conv,
        cpa: cpa !== null ? Math.round(cpa) : null,
        roas: roas !== null ? Number(roas.toFixed(2)) : null,
        freq: Number(freq.toFixed(2)),
        linkCtrPct: Number(linkCtr.toFixed(2)),
        hookRatePct: hookRate !== null ? Number(hookRate.toFixed(1)) : null,
        holdRatePct: holdRate !== null ? Number(holdRate.toFixed(1)) : null
      },
      reason,
      funnelDiagnosis: funnelNotes.join("; ")
    });
  }

  const summary = {
    goal: args.goal,
    targetCpa,
    targetRoas: targetRoas || null,
    totalSpend: Math.round(totalSpend),
    totalConversions: totalConv,
    blendedCpa: totalConv > 0 ? Math.round(totalSpend / totalConv) : null,
    blendedRoas: totalSpend > 0 && totalRev > 0 ? Number((totalRev / totalSpend).toFixed(2)) : null,
    decisions
  };

  if (args.out) {
    const outPath = path.resolve(args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(summary, null, 2), "utf8");
  }

  if (args.format === "json") {
    console.log(JSON.stringify(summary, null, 2));
    return;
  }

  console.log(`# BÁO CÁO PHÂN TÍCH & TỐI ƯU META ADS (${summary.goal})`);
  console.log(`- **CPA mục tiêu:** ${fmt(targetCpa)} đ | **Tổng chi:** ${fmt(summary.totalSpend)} đ | **Tổng KQ:** ${totalConv} | **CPA trung bình:** ${summary.blendedCpa ? fmt(summary.blendedCpa) + " đ" : "N/A"}${summary.blendedRoas ? ` | **ROAS:** ${summary.blendedRoas}x` : ""}`);
  if (args.out) console.log(`- **File quyết định đã xuất:** \`${path.resolve(args.out)}\``);

  console.log("\n| Ad Set / Ad | Chi tiêu | KQ | CPA | Freq | Link CTR | Hook | Hành động | Lý do & Chẩn đoán |");
  console.log("| :--- | ---: | :-: | ---: | :-: | :-: | :-: | :--- | :--- |");
  for (const d of decisions) {
    const m = d.metrics;
    const diag = d.funnelDiagnosis ? ` (${d.funnelDiagnosis})` : "";
    console.log(`| ${d.adsetName}<br>_${d.adName}_ | ${fmt(m.spend)} | ${m.conversions} | ${m.cpa ? fmt(m.cpa) : "-"} | ${m.freq} | ${m.linkCtrPct}% | ${m.hookRatePct !== null ? m.hookRatePct + "%" : "-"} | **${d.action}** | ${d.reason}${diag} |`);
  }
}

main();
