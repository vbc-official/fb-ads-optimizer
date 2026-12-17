#!/usr/bin/env node
/**
 * Tự động tạo kế hoạch & payload Meta Marketing API v24.0 (ODAX) ở trạng thái an toàn PAUSED.
 * - Kiểm tra objective ODAX hợp lệ, từ chối objective cũ.
 * - Quy đổi chuẩn Currency Offset (VND/JPY/KRW = 1; USD/EUR/SGD = 100).
 * - Chặn vượt trần safetyMaxDailyBudget & quét từ khóa nhạy cảm chính sách Meta / Luật Quảng cáo 2026.
 */
const fs = require("fs");
const path = require("path");

const ODAX_OBJECTIVES = new Set([
  "OUTCOME_SALES",
  "OUTCOME_LEADS",
  "OUTCOME_ENGAGEMENT",
  "OUTCOME_TRAFFIC",
  "OUTCOME_AWARENESS",
  "OUTCOME_APP_PROMOTION"
]);

const LEGACY_MAP = {
  CONVERSIONS: "OUTCOME_SALES",
  PRODUCT_CATALOG_SALES: "OUTCOME_SALES",
  LEAD_GENERATION: "OUTCOME_LEADS",
  MESSAGES: "OUTCOME_ENGAGEMENT",
  POST_ENGAGEMENT: "OUTCOME_ENGAGEMENT",
  LINK_CLICKS: "OUTCOME_TRAFFIC",
  REACH: "OUTCOME_AWARENESS",
  BRAND_AWARENESS: "OUTCOME_AWARENESS",
  APP_INSTALLS: "OUTCOME_APP_PROMOTION"
};

const ZERO_DECIMAL_CURRENCIES = new Set(["VND", "JPY", "KRW", "CLP", "TWD", "PYG"]);

const POLICY_WARNINGS = [
  { regex: /100%|dứt điểm|chữa khỏi|trị tận gốc|cam kết khỏi/i, msg: "Từ ngữ cam kết tuyệt đối / y tế dễ bị Meta từ chối hoặc vi phạm Luật Quảng cáo 75/2025." },
  { regex: /bạn đang bị|mặt bạn|bụng bạn|nợ xấu|thu nhập thấp/i, msg: "Có dấu hiệu ám chỉ đặc điểm cá nhân người xem (Personal Attributes)." },
  { regex: /trước và sau|before\s*[-&/]\s*after/i, msg: "Cảnh báo so sánh Before-After nhạy cảm." }
];

function parseArgs(argv) {
  const args = { format: "md" };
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

function getCurrencyOffset(currency) {
  return ZERO_DECIMAL_CURRENCIES.has(String(currency || "VND").toUpperCase()) ? 1 : 100;
}

function main() {
  const args = parseArgs(process.argv);
  if (args.help || !args.spec) {
    console.log("Su dung: node build-campaign-plan.cjs --spec <campaign-spec.json> [--out <plan.json>] [--format md|json]");
    process.exit(args.help ? 0 : 1);
  }

  const spec = JSON.parse(fs.readFileSync(path.resolve(args.spec), "utf8"));
  const objective = String(spec.objective || "").toUpperCase();
  if (!ODAX_OBJECTIVES.has(objective)) {
    const suggestion = LEGACY_MAP[objective] ? ` -> Hãy dùng '${LEGACY_MAP[objective]}'.` : "";
    console.error(`Lỗi: Objective '${objective}' không hợp lệ trên Meta Marketing API v24.0 (ODAX).${suggestion}`);
    process.exit(1);
  }

  const currency = String(spec.currency || "VND").toUpperCase();
  const offset = getCurrencyOffset(currency);
  const adSetsInput = Array.isArray(spec.adSets) ? spec.adSets : [];
  if (adSetsInput.length === 0) {
    console.error("Lỗi: campaign-spec phải có ít nhất 1 Ad Set trong mảng adSets.");
    process.exit(1);
  }

  const totalHumanDailyBudget = adSetsInput.reduce((s, a) => s + Number(a.dailyBudget || 0), 0);
  const safetyMax = Number(spec.safetyMaxDailyBudget || 0);
  if (safetyMax > 0 && totalHumanDailyBudget > safetyMax) {
    console.error(`CHẶN AN TOÀN: Tổng ngân sách ngày (${totalHumanDailyBudget.toLocaleString("vi-VN")} ${currency}) vượt trần safetyMaxDailyBudget (${safetyMax.toLocaleString("vi-VN")} ${currency}).`);
    process.exit(1);
  }

  const policyAlerts = [];
  const campaignPayload = {
    name: spec.campaignName,
    objective,
    special_ad_categories: Array.isArray(spec.specialAdCategories) ? spec.specialAdCategories : [],
    buying_type: "AUCTION",
    status: "PAUSED"
  };

  const adSetsPlan = [];
  for (const adSet of adSetsInput) {
    const humanBudget = Number(adSet.dailyBudget || 0);
    const apiBudget = Math.round(humanBudget * offset);

    const promotedObject = {};
    if (adSet.destinationType === "MESSENGER" || adSet.destinationType === "ON_AD") {
      promotedObject.page_id = spec.pageId;
    } else if (spec.pixelId) {
      promotedObject.pixel_id = spec.pixelId;
      if (adSet.customEventType) promotedObject.custom_event_type = adSet.customEventType;
    }

    const adSetPayload = {
      name: adSet.name,
      campaign_id: "<CAMPAIGN_ID>",
      daily_budget: apiBudget,
      optimization_goal: adSet.optimizationGoal || "OFFSITE_CONVERSIONS",
      billing_event: "IMPRESSIONS",
      bid_strategy: adSet.bidStrategy || "LOWEST_COST_WITHOUT_CAP",
      destination_type: adSet.destinationType || "WEBSITE",
      promoted_object: promotedObject,
      targeting: adSet.targeting || { geo_locations: { countries: ["VN"] }, age_min: 18, age_max: 65 },
      status: "PAUSED"
    };

    const adsPlan = [];
    for (const ad of adSet.ads || []) {
      const fullText = `${ad.primaryText || ""} ${ad.headline || ""} ${ad.description || ""}`;
      for (const rule of POLICY_WARNINGS) {
        if (rule.regex.test(fullText)) {
          policyAlerts.push(`[${adSet.name} -> ${ad.name}] ${rule.msg}`);
        }
      }

      const creativePayload = {
        name: `Creative_${ad.name}`,
        object_story_spec: {
          page_id: spec.pageId,
          link_data: {
            link: ad.destinationUrl || spec.destinationUrl,
            message: ad.primaryText || "",
            name: ad.headline || "",
            description: ad.description || "",
            call_to_action: { type: ad.callToAction || "LEARN_MORE" }
          }
        },
        url_tags: "utm_source=facebook&utm_medium=paid_social&utm_campaign={{campaign.name}}&utm_content={{ad.name}}&utm_term={{adset.name}}"
      };

      const adPayload = {
        name: ad.name,
        adset_id: "<ADSET_ID>",
        creative: { creative_id: "<CREATIVE_ID>" },
        status: "PAUSED"
      };

      adsPlan.push({ creativePayload, adPayload });
    }

    adSetsPlan.push({ humanDailyBudget: humanBudget, adSetPayload, ads: adsPlan });
  }

  const plan = {
    apiVersion: "v24.0",
    generatedAt: new Date().toISOString(),
    currency,
    currencyOffset: offset,
    totalHumanDailyBudget,
    safetyMaxDailyBudget: safetyMax || null,
    policyAlerts,
    campaignPayload,
    adSets: adSetsPlan
  };

  if (args.out) {
    const outPath = path.resolve(args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, JSON.stringify(plan, null, 2), "utf8");
  }

  if (args.format === "json") {
    console.log(JSON.stringify(plan, null, 2));
    return;
  }

  console.log(`# KẾ HOẠCH AUTO-SET CHIẾN DỊCH META ADS (${plan.apiVersion})`);
  console.log(`- **Chiến dịch:** \`${campaignPayload.name}\` | **Objective:** \`${objective}\` | **Trạng thái:** \`PAUSED\``);
  console.log(`- **Tiền tệ:** \`${currency}\` (Offset API = \`${offset}\`) | **Tổng ngân sách/ngày:** **${totalHumanDailyBudget.toLocaleString("vi-VN")} ${currency}**`);
  if (args.out) console.log(`- **File kế hoạch đã xuất:** \`${path.resolve(args.out)}\``);

  console.log("\n| Nhóm quảng cáo (Ad Set) | Ngân sách/ngày | API `daily_budget` | Tối ưu | Số mẫu Ad |");
  console.log("| :--- | ---: | ---: | :--- | :-: |");
  for (const s of adSetsPlan) {
    console.log(`| ${s.adSetPayload.name} | ${s.humanDailyBudget.toLocaleString("vi-VN")} ${currency} | \`${s.adSetPayload.daily_budget}\` | ${s.adSetPayload.optimization_goal} | ${s.ads.length} |`);
  }

  console.log("\n## Kiểm tra chính sách nội dung");
  if (policyAlerts.length === 0) {
    console.log("- ✅ Không phát hiện từ khóa nhạy cảm chính sách Meta / Luật Quảng cáo 75/2025.");
  } else {
    policyAlerts.forEach((w) => console.log(`- ⚠️ ${w}`));
  }
}

main();
