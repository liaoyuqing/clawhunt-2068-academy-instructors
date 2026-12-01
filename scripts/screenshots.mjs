/**
 * 演示页截图脚本（playwright-core + 本机 Edge/Chrome，无需下载浏览器）。
 *
 * 用法：
 *   npm run build
 *   npx vite preview --port 4678 --strictPort   # 另开一个终端
 *   node scripts/screenshots.mjs
 *
 * 可用环境变量：PREVIEW_URL（必填，指向已启动的预览服务地址）、CHROME_PATH。
 */
import { chromium } from "playwright-core";
import { mkdir, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const PREVIEW_URL = process.env.PREVIEW_URL;
if (!PREVIEW_URL) {
  console.error(
    "[screenshots] 未设置 PREVIEW_URL 环境变量，脚本不内置默认地址。\n" +
    "请先启动预览服务，再以 PREVIEW_URL 指向该服务的访问地址运行本脚本：\n" +
    "  npm run build\n" +
    "  npx vite preview --port 4678 --strictPort\n" +
    "  PREVIEW_URL=<预览服务访问地址> node scripts/screenshots.mjs"
  );
  process.exit(1);
}
const BASE = PREVIEW_URL;
const BASE_LABEL = "preview-service";
const OUT_DIR = "screenshots";

function resolveBrowser() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"
  ].filter(Boolean);
  for (const path of candidates) {
    if (existsSync(path)) return path;
  }
  return null;
}

const executablePath = resolveBrowser();
if (!executablePath) {
  throw new Error("未找到可用的 Chromium/Edge，可通过 CHROME_PATH 指定");
}

await mkdir(OUT_DIR, { recursive: true });
await mkdir("reports", { recursive: true });

const browser = await chromium.launch({
  executablePath,
  headless: true,
  args: ["--hide-scrollbars", "--force-device-scale-factor=1"]
});
const page = await browser.newPage({ viewport: { width: 1600, height: 1080 } });

async function isDisabled(locator) {
  const className = (await locator.getAttribute("class")) ?? "";
  const attr = await locator.getAttribute("disabled");
  const aria = await locator.getAttribute("aria-disabled");
  return className.includes("t-is-disabled") || attr !== null || aria === "true";
}

async function openDemo(key) {
  await page.goto(`${BASE}/?demo=${key}`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("instructor-library-page").waitFor({ timeout: 20000 });
  await page.getByTestId("instructor-drawer").waitFor({ timeout: 20000 });
  await page.waitForTimeout(600);
}

const results = [];

// 0. 列表页全景
await page.goto(BASE, { waitUntil: "domcontentloaded" });
await page.getByTestId("instructor-table").waitFor({ timeout: 20000 });
await page.waitForTimeout(600);
await page.screenshot({ path: `${OUT_DIR}/00-instructor-list.png`, fullPage: true });
const listRowCount = await page.locator(".t-table tbody tr").count();
results.push({ key: "list", file: `${OUT_DIR}/00-instructor-list.png`, rowCount: listRowCount });
console.log(`${OUT_DIR}/00-instructor-list.png | 列表行数=${listRowCount}`);

// AC1-a 会员讲师表单：从 CRM 选择联系人选择器可见
await openDemo("member-form");
const memberSelectorVisible = (await page.getByTestId("crm-contact-selector").count()) > 0;
const memberSaveDisabled = await isDisabled(page.getByTestId("btn-drawer-save"));
await page.screenshot({ path: `${OUT_DIR}/01-ac1-member-instructor-form.png`, fullPage: false });
results.push({
  ac: "AC1",
  key: "member-form",
  file: `${OUT_DIR}/01-ac1-member-instructor-form.png`,
  crmSelectorVisible: memberSelectorVisible,
  saveDisabledWithoutContact: memberSaveDisabled
});
console.log(`${OUT_DIR}/01-ac1-member-instructor-form.png | CRM选择器可见=${memberSelectorVisible} | 未选联系人保存禁用=${memberSaveDisabled}`);

// AC1-b 外部专家表单：手动填写展示名，无 CRM 选择器
await openDemo("external-form");
const externalDisplayNameVisible = (await page.getByTestId("field-display-name").count()) > 0;
const externalCrmSelector = await page.getByTestId("crm-contact-selector").count();
await page.screenshot({ path: `${OUT_DIR}/02-ac1-external-expert-form.png`, fullPage: false });
results.push({
  ac: "AC1",
  key: "external-form",
  file: `${OUT_DIR}/02-ac1-external-expert-form.png`,
  manualDisplayNameVisible: externalDisplayNameVisible,
  crmSelectorVisible: externalCrmSelector > 0
});
console.log(`${OUT_DIR}/02-ac1-external-expert-form.png | 手动展示名可见=${externalDisplayNameVisible} | CRM选择器存在=${externalCrmSelector > 0}`);

// AC2 打开展示企业能力卡开关但未上传附件：保存不可用
await openDemo("card-switch");
const switchLocator = page.locator(".instructor-drawer .t-switch").first();
await switchLocator.waitFor({ timeout: 20000 });
const switchClass = (await switchLocator.getAttribute("class")) ?? "";
const switchChecked = switchClass.includes("t-is-checked");
const cardSaveDisabled = await isDisabled(page.getByTestId("btn-drawer-save"));
const consentHintVisible = (await page.getByTestId("consent-required-hint").count()) > 0;
const consentErrorVisible = (await page.getByTestId("error-consent").count()) > 0;
await page
  .locator(".instructor-drawer__body")
  .evaluate((el) => {
    el.scrollTop = el.scrollHeight;
  });
await page.waitForTimeout(400);
await page.screenshot({ path: `${OUT_DIR}/03-ac2-card-switch-save-disabled.png`, fullPage: false });
results.push({
  ac: "AC2",
  key: "card-switch",
  file: `${OUT_DIR}/03-ac2-card-switch-save-disabled.png`,
  switchChecked,
  saveDisabled: cardSaveDisabled,
  consentHintVisible,
  consentErrorVisible
});
console.log(`${OUT_DIR}/03-ac2-card-switch-save-disabled.png | 开关打开=${switchChecked} | 保存禁用=${cardSaveDisabled} | 附件必填提示=${consentHintVisible} | 校验错误=${consentErrorVisible}`);

// AC3 已离职联系人在选择器中显示为禁用
await openDemo("resigned-disabled");
await page.getByTestId("crm-contact-list").waitFor({ timeout: 20000 });
await page.locator('[data-testid="crm-search-input"] input').fill("周牧之");
await page.waitForTimeout(700);
const resignedItem = page.getByTestId("crm-contact-crm-002");
await resignedItem.waitFor({ timeout: 20000 });
const resignedTagVisible = (await page.getByTestId("crm-tag-crm-002").count()) > 0;
const resignedSelectDisabled = await isDisabled(page.getByTestId("crm-select-crm-002"));
const resignedFlag = await resignedItem.getAttribute("data-resigned");
await resignedItem.scrollIntoViewIfNeeded();
await page.screenshot({ path: `${OUT_DIR}/04-ac3-resigned-contact-disabled.png`, fullPage: false });
results.push({
  ac: "AC3",
  key: "resigned-disabled",
  file: `${OUT_DIR}/04-ac3-resigned-contact-disabled.png`,
  resignedFlag,
  resignedTagVisible,
  selectDisabled: resignedSelectDisabled
});
console.log(`${OUT_DIR}/04-ac3-resigned-contact-disabled.png | data-resigned=${resignedFlag} | 已离职标签=${resignedTagVisible} | 选择按钮禁用=${resignedSelectDisabled}`);

await browser.close();

await writeFile(
  "reports/screenshots.json",
  JSON.stringify({ base: BASE_LABEL, browser: executablePath, capturedAt: new Date().toISOString(), results }, null, 2) + "\n",
  "utf8"
);
console.log("\nreports/screenshots.json 已写入");
