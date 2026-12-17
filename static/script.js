/* ── Telecom Foundation Chatbot — Frontend Logic ─────────────────── */

const chips = [
    { label: "🏛️ Mandate & history",   prompt: "What is Telecom Foundation's mandate and history?" },
    { label: "📡 FTTH & GPON projects", prompt: "What FTTH and GPON projects has TF undertaken?" },
    { label: "🎓 TF schools",          prompt: "Tell me about Telecom Foundation's schools and education system." },
    { label: "💰 Financial performance", prompt: "How did TF perform financially in FY 2025-26?" },
    { label: "☀️ Solarization projects", prompt: "What solarization projects has TF completed?" },
    { label: "🤖 AI & robotics in schools", prompt: "Tell me about the AI and Robotics education initiative in TF schools." },
];

const chatArea   = document.getElementById("chatArea");
const hero       = document.getElementById("hero");
const messagesEl = document.getElementById("messages");
const chipsEl    = document.getElementById("chips");
const inputEl    = document.getElementById("userInput");
const sendBtn    = document.getElementById("sendBtn");
const newChatBtn = document.getElementById("newChatBtn");

let messages = [];
let busy = false;

/* ── Quick topic chips ── */
chips.forEach(c => {
    const btn = document.createElement("button");
    btn.className = "chip";
    btn.textContent = c.label;
    btn.addEventListener("click", () => sendMessage(c.prompt));
    chipsEl.appendChild(btn);
});

/* ── Helpers ── */
function nowTime() {
    return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function scrollToBottom() {
    chatArea.scrollTop = chatArea.scrollHeight;
}

function hideHero() {
    if (hero) hero.style.display = "none";
}

function autoResize() {
    inputEl.style.height = "auto";
    inputEl.style.height = Math.min(inputEl.scrollHeight, 140) + "px";
}

function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/* ── Markdown rendering (headings, lists, tables, code, hr, bold/italic) ── */

const RE_CODE_FENCE = /^\s{0,3}```/;
const RE_HEADING    = /^\s{0,3}(#{1,4})\s+(.*)$/;
const RE_HR         = /^\s{0,3}([-*_])\s*(?:\1\s*){2,}$/;
const RE_LIST_ITEM  = /^\s{0,3}(?:[-*•]|\d+[.)])\s+/;
const RE_ORDERED    = /^\s{0,3}\d+[.)]\s+/;
const RE_TABLE_SEP  = /^\s{0,3}\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/;

function isTableRow(line) {
    const t = line.trim();
    if (!t.includes("|")) return false;
    return t.startsWith("|") || t.endsWith("|") || (t.match(/\|/g) || []).length >= 2;
}

function splitTableRow(line) {
    let t = line.trim();
    if (t.startsWith("|")) t = t.slice(1);
    if (t.endsWith("|")) t = t.slice(0, -1);
    return t.split("|").map(c => c.trim());
}

function inlineMd(s) {
    let h = escapeHtml(s);
    h = h.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    h = h.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    h = h.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\*)/g, "$1<em>$2</em>");
    return h;
}

function mdToHtml(text) {
    const lines = String(text)
        .replace(/\r/g, "")
        .replace(/<br\s*\/?>/gi, "\n")
        .split("\n");
    let out = "";
    let i = 0;

    while (i < lines.length) {
        const line = lines[i];

        if (RE_CODE_FENCE.test(line)) {
            const buf = [];
            i++;
            while (i < lines.length && !RE_CODE_FENCE.test(lines[i])) buf.push(lines[i++]);
            i++;
            out += "<pre><code>" + escapeHtml(buf.join("\n")) + "</code></pre>";
            continue;
        }

        const h = line.match(RE_HEADING);
        if (h) {
            const lvl = Math.min(h[1].length + 2, 6);
            out += "<h" + lvl + ">" + inlineMd(h[2].trim()) + "</h" + lvl + ">";
            i++;
            continue;
        }

        if (RE_HR.test(line)) { out += "<hr>"; i++; continue; }

        if (isTableRow(line) && i + 1 < lines.length && RE_TABLE_SEP.test(lines[i + 1])) {
            const head = splitTableRow(line);
            i += 2;
            const rows = [];
            while (i < lines.length && lines[i].trim() && isTableRow(lines[i])) {
                rows.push(splitTableRow(lines[i++]));
            }
            out += '<div class="table-wrap"><table><thead><tr>';
            out += head.map(c => "<th>" + inlineMd(c) + "</th>").join("");
            out += "</tr></thead><tbody>";
            for (const r of rows) {
                out += "<tr>" + r.map(c => "<td>" + inlineMd(c) + "</td>").join("") + "</tr>";
            }
            out += "</tbody></table></div>";
            continue;
        }

        if (RE_LIST_ITEM.test(line)) {
            const ordered = RE_ORDERED.test(line);
            const items = [];
            while (i < lines.length && RE_LIST_ITEM.test(lines[i])) {
                let item = lines[i].replace(RE_LIST_ITEM, "");
                i++;
                while (i < lines.length && /^\s{2,}\S/.test(lines[i]) &&
                       !RE_LIST_ITEM.test(lines[i]) && !RE_CODE_FENCE.test(lines[i])) {
                    item += " " + lines[i].trim();
                    i++;
                }
                items.push(item);
            }
            const tag = ordered ? "ol" : "ul";
            out += "<" + tag + ">" + items.map(it => "<li>" + inlineMd(it) + "</li>").join("") + "</" + tag + ">";
            continue;
        }

        if (!line.trim()) { i++; continue; }

        const para = [line];
        i++;
        while (i < lines.length && lines[i].trim() &&
               !RE_CODE_FENCE.test(lines[i]) && !RE_HEADING.test(lines[i]) &&
               !RE_LIST_ITEM.test(lines[i]) && !RE_HR.test(lines[i]) &&
               !(isTableRow(lines[i]) && i + 1 < lines.length && RE_TABLE_SEP.test(lines[i + 1]))) {
            para.push(lines[i++]);
        }
        out += "<p>" + inlineMd(para.join("\n")).replace(/\n/g, "<br>") + "</p>";
    }
    return out;
}

function addMessageRow(role, html, ts) {
    const row = document.createElement("div");
    row.className = "msg-row " + role;

    if (role === "assistant") {
        const av = document.createElement("div");
        av.className = "avatar";
        const img = document.createElement("img");
        img.src = "logo.png?v=3";
        img.alt = "Telecom Foundation";
        av.appendChild(img);
        row.appendChild(av);
    }

    const bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.innerHTML = html;
    if (ts) {
        const meta = document.createElement("span");
        meta.className = "meta";
        meta.textContent = ts;
        bubble.appendChild(meta);
    }
    row.appendChild(bubble);
    messagesEl.appendChild(row);
    scrollToBottom();
    return bubble;
}

function showTyping() {
    const row = document.createElement("div");
    row.className = "msg-row assistant";
    row.id = "typingRow";
    row.innerHTML =
        '<div class="avatar"><img src="logo.png?v=3" alt="Telecom Foundation"></div>' +
        '<div class="bubble"><div class="typing"><span></span><span></span><span></span></div></div>';
    messagesEl.appendChild(row);
    scrollToBottom();
}

function removeTyping() {
    const t = document.getElementById("typingRow");
    if (t) t.remove();
}

function showError(text) {
    const err = document.createElement("div");
    err.className = "error-bubble";
    err.textContent = text;
    messagesEl.appendChild(err);
    scrollToBottom();
}

/* ── Send message ── */
async function sendMessage(text) {
    const prompt = (text || inputEl.value).trim();
    if (!prompt || busy) return;

    busy = true;
    sendBtn.disabled = true;
    inputEl.value = "";
    autoResize();
    hideHero();

    const ts = nowTime();
    messages.push({ role: "user", content: prompt });
    addMessageRow("user", escapeHtml(prompt), ts);

    showTyping();

    try {
        const res = await fetch("/api/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages }),
        });

        if (!res.ok) throw new Error("Server error " + res.status);

        removeTyping();
        const bubble = addMessageRow("assistant", "", "");
        const meta = document.createElement("span");
        meta.className = "meta";
        meta.textContent = nowTime();
        bubble.appendChild(meta);

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            full += decoder.decode(value, { stream: true });
            bubble.innerHTML = mdToHtml(full);
            bubble.appendChild(meta);
            scrollToBottom();
        }

        if (!full.trim()) {
            bubble.innerHTML = "<em>No response received. Please try again.</em>";
        }

        messages.push({ role: "assistant", content: full });
    } catch (err) {
        removeTyping();
        showError("🌐 Connection problem — is the server running? (" + err.message + ")");
    } finally {
        busy = false;
        sendBtn.disabled = false;
        inputEl.focus();
    }
}

/* ── Events ── */
sendBtn.addEventListener("click", () => sendMessage());

inputEl.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

inputEl.addEventListener("input", autoResize);

newChatBtn.addEventListener("click", () => {
    messages = [];
    messagesEl.innerHTML = "";
    if (hero) hero.style.display = "";
    inputEl.value = "";
    autoResize();
    inputEl.focus();
});

inputEl.focus();