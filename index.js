const KEY = "myLeads";
let myLeads = [];

const inputEl   = document.getElementById("input-el");
const inputBtn  = document.getElementById("input-btn");
const tabBtn    = document.getElementById("tab-btn");
const deleteBtn = document.getElementById("delete-btn");
const ulEl      = document.getElementById("ul-el");

// optional: an aria-live error element (create in HTML)
const errorEl = document.getElementById("error-el"); // add <div id="error-el" role="alert" aria-live="polite"></div> to HTML

// Load persisted leads
try { myLeads = JSON.parse(localStorage.getItem(KEY)) || []; } catch { myLeads = []; }
render(myLeads);

// Normalize + validate; returns fully qualified url or null
function normalizeUrl(raw) {
  if (!raw) return null;
  const trimmed = String(raw).trim();
  if (!trimmed) return null;

  // For safety: strip leading/trailing control chars
  const cleaned = trimmed.replace(/[\u0000-\u001F\u007F]+/g, "");

  // If user forgot scheme, assume https
  const candidate = (cleaned.includes("://")) ? cleaned : `https://${cleaned}`;

  try {
    const u = new URL(candidate);
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    // Optional: further restrictions e.g. disallow data:, file:, ftp:, mailto:, javascript:
    return u.href;
  } catch (err) {
    return null;
  }
}

function showError(message) {
  if (!errorEl) {
    // fallback: simple alert (avoid in production)
    alert(message);
    return;
  }
  errorEl.textContent = message;
  setTimeout(() => { if (errorEl) errorEl.textContent = ""; }, 3500);
}

function addLead(raw) {
  const url = normalizeUrl(raw);
  if (!url) {
    showError("Please enter a valid http(s) URL.");
    return false;
  }
  if (myLeads.includes(url)) {
    showError("This link is already saved.");
    return false;
  }
  myLeads.push(url);
  localStorage.setItem(KEY, JSON.stringify(myLeads));
  render(myLeads);
  return true;
}

function render(leads) {
  // clear
  ulEl.textContent = "";

  const frag = document.createDocumentFragment();
  for (const url of leads) {
    const li = document.createElement("li");
    const a = document.createElement("a");

    a.href = url;                 // sets the link target safely
    a.textContent = url;          // safe text (no innerHTML)
    a.target = "_blank";
    a.rel = "noopener noreferrer";

    li.appendChild(a);
    frag.appendChild(li);
  }
  ulEl.appendChild(frag);
}

// Event listeners
inputBtn.addEventListener("click", () => {
  addLead(inputEl.value);
  inputEl.value = "";
});

inputEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    inputBtn.click();
  }
});

tabBtn.addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const url = tabs[0]?.url;
    if (url) addLead(url);
  });
});

deleteBtn.addEventListener("click", () => {
  if (confirm("Delete all saved links?")) {
    localStorage.removeItem(KEY);
    myLeads = [];
    render(myLeads);
  }
});
