"use strict";
// Release Note Formatter - Content Script
function extractReleaseTitle() {
    const titleEl = document.querySelector('h1[data-view-component="true"]');
    return titleEl?.textContent?.trim() || "Release";
}
function extractReleaseBody() {
    // GitHub Releaseページのボディテキスト取得
    const listElms = document.querySelectorAll(".markdown-body > ul > li");
    let bodyText = "";
    for (const li of listElms) {
        if (li instanceof HTMLElement) {
            bodyText += `- ${li.innerText}\n`;
        }
    }
    return bodyText.trim();
}
const repoUrl = window.location.href.split("/releases/")[0];
function formatForScrapbox(title, body) {
    let formatted = ``;
    const lines = body.split("\n");
    for (const line of lines) {
        let trimmed = line.trim();
        if (!trimmed)
            continue;
        // PR番号をリンクに変換
        if (trimmed.match(/in #\d+/)) {
            trimmed = trimmed.replace(/in #(\d+)/g, `in [#$1 ${repoUrl}/pull/$1]`);
        }
        // dependabotのユーザー名から[bot]を削除
        if (trimmed.match(/@dependabot\[bot\]/)) {
            trimmed = trimmed.replace(/@dependabot\[bot\]/g, "@dependabot");
        }
        formatted += `${trimmed}\n`;
    }
    return formatted.trim();
}
function copyToClipboard(text) {
    return navigator.clipboard.writeText(text);
}
function createCopyButton() {
    const button = document.createElement("button");
    button.id = "release-formatter-copy-btn";
    button.textContent = "📋 Scrapboxにコピー";
    button.classList.add("Button--secondary", "Button--small", "Button");
    button.style.position = "absolute";
    button.style.right = "0";
    button.addEventListener("click", async (e) => {
        e.preventDefault();
        try {
            const title = extractReleaseTitle();
            const body = extractReleaseBody();
            const formatted = formatForScrapbox(title, body);
            await copyToClipboard(formatted);
            // フィードバック表示
            const originalText = button.textContent;
            button.textContent = "✅ コピーしました!";
            setTimeout(() => {
                button.textContent = originalText;
            }, 2000);
        }
        catch (error) {
            console.error("Copy failed:", error);
            button.textContent = "❌ コピーに失敗";
            setTimeout(() => {
                button.textContent = "📋 Scrapboxにコピー";
            }, 2000);
        }
    });
    return button;
}
function insertButton() {
    // ボタンが既に存在するか確認
    if (document.getElementById("release-formatter-copy-btn"))
        return;
    // ボタンを挿入する場所を探す
    let actionArea = document.querySelector('nav[aria-label="Breadcrumb"]') ?? document.body;
    if (window.location.pathname.endsWith("new")) {
        const strong = Array.from(document.querySelectorAll("strong"))
            .filter((e) => e.textContent === "New release")
            .at(0);
        actionArea = strong?.parentElement?.parentElement ?? document.body;
    }
    if (actionArea instanceof HTMLElement) {
        actionArea.style.position = "relative";
        const button = createCopyButton();
        actionArea.insertBefore(button, actionArea.lastChild);
    }
}
// ページ読み込み時と動的更新時に実行
function initialize() {
    insertButton();
}
// 初期化
initialize();
