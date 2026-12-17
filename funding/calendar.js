"use strict";

const el = id => document.getElementById(id);
const body = el("opportunities");
const state = { rows: [], sources: new Map(), category: "all", limit: 40, ready: false, checked: null, open: null };
const updateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "America/New_York" });
const types = {
  research_grant: "Research", fellowship: "Fellowship", challenge: "Challenge", compute_credit: "Compute",
  procurement: "Procurement", partnership: "Partnership", information: "Opportunity",
};
const stages = { internal: "Internal", nomination: "Nomination", loi: "LOI", preapplication: "Pre-proposal", application: "Full" };
const fullDate = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
const bookmarks = "research-funding:saved:v1";
const priority = { High: 0, Mid: 1, Low: 2 };
const competition = { Low: 0, Mid: 1, High: 2 };
const stagesOrder = { Open: 0, Rolling: 0, Forecast: 1, Unverified: 2, Closed: 3 };
const todayInOhio = new Intl.DateTimeFormat("sv-SE", {
  year: "numeric", month: "2-digit", day: "2-digit", timeZone: "America/New_York",
});

function savedIds() {
  const ids = JSON.parse(localStorage.getItem(bookmarks) || "[]");
  if (!Array.isArray(ids) || !ids.every(id => typeof id === "string")) throw Error("Could not read saved opportunities.");
  return new Set(ids);
}

function refreshSaved() {
  try {
    const ids = savedIds();
    for (const row of state.rows) row.saved = ids.has(row.cycle_id);
  } catch {
    showError(Error("Bookmarks need browser storage. You can still browse funding."));
  }
}

function node(tag, text = "", className = "") {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

function official(text, raw, className = "") {
  try {
    const url = new URL(raw);
    if (["http:", "https:"].includes(url.protocol)) {
      const link = node("a", text, className);
      link.href = url.href;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      return link;
    }
  } catch { /* A title remains readable when the official URL is unavailable. */ }
  return node("span", text, className);
}

function status(row) {
  if (["closed", "withdrawn"].includes(row.status)) return "Closed";
  if (row.status === "forecast") return "Forecast";
  const expired = step => Date.parse(step.until) <= state.now;
  const finals = row.deadlines.filter(step => step.kind === "application");
  if ((finals.length && finals.every(expired)) ||
      row.deadlines.some(step => step.kind !== "application" && expired(step))) return "Closed";
  if (!["open", "rolling"].includes(row.status) || !(Date.parse(row.valid_until) > state.now)) return "Unverified";
  return row.status === "rolling" ? "Rolling" : "Open";
}

function nextStep(row) {
  const label = status(row);
  if (label === "Closed" || label === "Unverified") return null;
  return row.deadlines.find(step => Date.parse(step.until) > state.now);
}

function category(row) {
  const sources = (row.source_ids || []).map(id => state.sources.get(id)).filter(Boolean);
  const sponsor = (row.sponsor || "").toLowerCase();
  let host = "";
  try { host = new URL(row.official_url).hostname.toLowerCase(); } catch { /* Source metadata is a fallback. */ }
  if (["OU", "Ohio"].includes(row.region) || sponsor.startsWith("ohio ")
    || sources.some(s => /^O[HU]\d/.test(s.source_id)) || /(?:^|\.)ohio\.gov$/.test(host)) return "ohio";
  if (/^(?:pcori|patient-centered outcomes research institute)\b/.test(sponsor)) return "other";
  if (/\.(?:gov|mil)$/.test(host) || /(?:^|\.)(?:nih|nsf|grants)\.gov$/.test(host)
    || /national institutes of health|national science foundation|u\.s\. department/.test(sponsor)) return "federal";
  if (sources.some(s => /^federal(?:_|$)/.test(s.category || ""))) return "federal";
  if (sources.some(s => /^industry(?:_|$)/.test(s.category || ""))
    || /(?:^|\.)(?:microsoft|google|nvidia|meta|amazon|openai|anthropic|intuit|ibm)\.com$/.test(host)) return "industry";
  return "other";
}

function foundation(row) {
  if (category(row) === "federal") return false;
  return (row.source_ids || []).some(id => /^(?:foundation|ai_safety_philanthropy)/.test(state.sources.get(id)?.category))
    || /foundation|charitable trust|philanthrop|american (?:heart|cancer)|research society|ohio cancer research/i.test(row.sponsor || "");
}

function cash(value, currency) {
  if (!Number.isFinite(value)) return "";
  const code = /^[A-Z]{3}$/.test(currency || "") ? currency : "USD";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: code, notation: "compact", maximumFractionDigits: 1 }).format(value);
}

function terms(row) {
  const verified = ["Open", "Rolling"].includes(status(row));
  const credit = row.amount_basis === "cloud_credit" && Number.isFinite(row.credit_amount);
  const upper = verified ? cash(credit ? row.credit_amount : row.amount_max, row.currency) : "";
  const lower = !verified || credit ? "" : cash(row.amount_min, row.currency);
  let amount = upper && lower && upper !== lower ? lower + "–" + upper : upper || lower;
  if (credit && amount) amount += " credits";
  else if (lower && !upper) amount = "From " + lower;
  const pattern = /(?:\bseed\b|\bpilot\b)/i;
  const type = row.opportunity_type === "research_grant" && pattern.test(row.title) ? "Seed / pilot" : types[row.opportunity_type];
  const limits = [];
  if (verified) {
    if (row.nomination || row.deadlines.some(d => d.kind === "nomination")) limits.push("Nomination");
    if (row.cost_share === true) limits.push("Cost share");
    if (row.university_eligibility === "restricted") limits.push("Restricted lead");
    const pages = (row.proposal_requirements || "").match(/\b(\d{1,2})[- ]pages? (LOI|letter of intent|concept (?:note|paper)|proposal|pre-proposal)\b/i);
    if (pages) limits.push(pages[1] + "-page " + (/letter of intent/i.test(pages[2]) ? "LOI" : pages[2]));
    else if (nextStep(row)?.kind === "loi") limits.push("LOI required");
  }
  return { amount, type: type === "Opportunity" ? "" : type, qualifier: limits.join(" · ") };
}

function json(path, options = {}, timeout = 14000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  return fetch(path, { ...options, signal: controller.signal, cache: "no-store" }).then(async response => {
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      throw Error(error.error || "Could not load data (HTTP " + response.status + ").");
    }
    return response.json();
  }).catch(error => {
    if (error.name === "AbortError") throw Error("Loading the calendar timed out.");
    throw error;
  }).finally(() => clearTimeout(timer));
}

function showError(error) {
  el("message").textContent = error.message;
  el("message").hidden = false;
}

async function load() {
  el("message").hidden = true;
  el("retry").hidden = true;
  el("results").setAttribute("aria-busy", "true");
  try {
    const response = await json("calendar.json");
    if (response.version !== 1 || !Array.isArray(response.rows)) throw Error("Unsupported calendar format.");
    state.rows = response.rows;
    refreshSaved();
    state.sources = new Map(response.sources.map(source => [source.source_id, source]));
    state.checked = response.checked_at;
    state.ready = true;
    render();
  } catch (error) {
    showError(error);
    el("empty").textContent = "Funding data is unavailable.";
    el("empty").hidden = false;
    el("retry").hidden = false;
  } finally {
    el("results").setAttribute("aria-busy", "false");
  }
}

function appendDetails(container, row) {
  const fields = [["Research scope", row.scope], ["Eligibility", row.eligibility_text],
    ["Application requirements", row.proposal_requirements]];
  for (const [label, text] of fields) {
    if (text) container.append(node("h3", label), node("p", text));
  }
  if (row.deadlines.length) {
    const list = node("ul");
    for (const step of row.deadlines) {
      const caption = [step.new ? "New" : stages[step.kind], step.date_kind === "estimated" ? "Expected" : "",
        step.date, step.time, step.timezone].filter(Boolean).join(" · ");
      const item = node("li");
      item.append(official(caption, step.source_url));
      list.append(item);
    }
    container.append(node("h3", "Timeline"), list);
  }
  if (row.evidence?.length) {
    const evidence = node("details");
    evidence.append(node("summary", "Official evidence"));
    const list = node("ul");
    for (const proof of row.evidence) {
      const item = node("li");
      item.append(official(proof.locator, proof.url));
      if (proof.checked_at) item.append(document.createTextNode(" · Checked " + updateFormat.format(new Date(proof.checked_at))));
      list.append(item);
    }
    evidence.append(list);
    container.append(evidence);
  }
  if (!container.firstChild) container.append(node("p", "Only the funder, title and official link have been found so far."));
}

function relevance(row) {
  if (row.relevance_state === "excluded") return "Not a fit";
  if (row.relevance_state && row.relevance_state !== "rated") return "—";
  return Object.hasOwn(priority, row.relevance) ? row.relevance : "—";
}

function matchDetails(container, row) {
  const rating = relevance(row);
  const pending = row.relevance_state === "review" ? "More information needed" : "Awaiting review";
  container.append(node("h3", rating === "—" ? pending : rating === "Not a fit" ? rating : row.topic || rating));
  if (row.scope) container.append(node("p", row.scope));
  container.append(official("Official program", row.official_url));
}

function rowElement(row) {
  const tr = node("tr", "", "entry");
  const header = node("th");
  header.scope = "row";
  const meta = node("div", "", "program-meta");
  meta.append(node("span", row.sponsor, "funder"));
  const label = status(row);
  meta.append(node("span", label, "status status-" + label.toLowerCase()));
  const star = node("button", row.saved ? "★" : "☆", "star");
  star.type = "button";
  star.setAttribute("aria-label", "Save " + row.title);
  star.setAttribute("aria-pressed", String(Boolean(row.saved)));
  star.onclick = () => {
    try {
      const ids = savedIds();
      if (row.saved) ids.delete(row.cycle_id);
      else ids.add(row.cycle_id);
      localStorage.setItem(bookmarks, JSON.stringify([...ids]));
      el("message").hidden = true;
      row.saved = ids.has(row.cycle_id);
      if (state.category === "saved") render();
      else {
        star.textContent = row.saved ? "★" : "☆";
        star.setAttribute("aria-pressed", String(row.saved));
      }
    } catch {
      showError(Error("Could not save this opportunity. Allow storage in your browser and try again."));
    }
  };
  meta.append(star);
  const caption = node("div", "", "program-caption");
  const info = node("button", "ⓘ", "info");
  info.type = "button";
  info.setAttribute("aria-label", "Details for " + row.title);
  caption.append(official(row.title, row.official_url, "program-link"), info);
  header.append(meta, caption);

  const t = terms(row);
  const term = node("td");
  term.append(node("span", [t.amount, t.type].filter(Boolean).join(" · ") || "—", "money"));
  if (t.qualifier) term.append(node("span", t.qualifier, "qualifier"));
  const statusCell = node("td");
  const rating = relevance(row);
  const tone = { High: "high", Mid: "medium", Low: "low" }[rating] || "unknown";
  const match = node("button", rating, "match match-" + tone);
  match.type = "button";
  match.setAttribute("aria-label", "Relevance for " + row.title + " · " + rating);
  statusCell.append(match);
  tr.append(header, term, statusCell);
  const cell = node("td");
  if (row.difficulty) {
    const explain = node("button", row.difficulty.level, "difficulty");
    explain.type = "button";
    const help = node("span", row.difficulty.estimated
      ? "Competition estimate for this call, based on the funding program type in the upstream data."
      : "Based on the published success rate for this call.", "hint");
    help.id = "basis-" + row.cycle_id;
    help.setAttribute("role", "tooltip");
    explain.setAttribute("aria-describedby", help.id);
    explain.setAttribute("aria-label", "Difficulty for " + row.title + " · " + explain.textContent);
    explain.onclick = () => explain.focus();
    explain.onkeydown = event => { if (event.key === "Escape") explain.blur(); };
    cell.className = "difficulty-cell";
    cell.append(explain, help);
  } else cell.append(node("span", "—", "secondary-term"));
  tr.append(cell);
  const date = node("td");
  const step = nextStep(row);
  if (step) {
    const when = new Date(step.date + "T00:00:00Z");
    const days = Math.round((when - Date.parse(todayInOhio.format(state.now))) / 86400000);
    const expected = label === "Forecast" || step.date_kind !== "official";
    const stage = step.new ? "New" : stages[step.kind];
    const countdown = days <= 0 ? "Today" : days === 1 ? "1 day" : days + " days";
    date.append(node("span", fullDate.format(when), "date-text"),
      node("span", expected ? "Expected · " + stage : stage + " · " + countdown, "secondary-term"));
  } else date.append(node("span", ["Rolling", "Forecast"].includes(label) ? label : "—", "date-text"));
  tr.append(date);
  const detailRow = node("tr", "", "detail");
  detailRow.hidden = true;
  const detailCell = node("td");
  detailCell.colSpan = 5;
  detailRow.append(detailCell);
  const expand = (button, content) => {
    button.setAttribute("aria-expanded", "false");
    button.onclick = () => {
      const existing = state.open?.button === button;
      if (state.open) {
        state.open.panel.hidden = true;
        state.open.button.setAttribute("aria-expanded", "false");
        state.open = null;
      }
      if (existing) return;
      detailCell.replaceChildren();
      content(detailCell, row);
      detailRow.hidden = false;
      button.setAttribute("aria-expanded", "true");
      state.open = { button, panel: detailRow };
    };
  };
  expand(info, appendDetails);
  expand(match, matchDetails);
  return [tr, detailRow];
}

function render() {
  state.now = Date.now();
  const words = text => text.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  const q = words(el("query").value);
  const matches = state.rows.filter(row => {
    const label = status(row);
    if (state.category === "saved" ? !row.saved : label === "Closed") return false;
    if (state.category === "foundation" ? !foundation(row)
        : !["saved", "all"].includes(state.category) && category(row) !== state.category) return false;
    if (state.category !== "saved") {
      if (state.category === "all" && !q.length && row.relevance_state === "excluded") return false;
      const mode = el("view").value;
      if (mode === "open" && !["Open", "Rolling"].includes(label)) return false;
      if (mode === "rolling" && label !== "Rolling") return false;
      if (mode === "forecast" && label !== "Forecast") return false;
    }
    if (!q.length) return true;
    const acronym = /national science foundation/i.test(row.sponsor) ? "NSF"
      : /national institutes of health/i.test(row.sponsor) ? "NIH" : "";
    const text = words([row.sponsor, row.title, row.announcement_number, row.scope, row.topic, acronym].join(" "));
    return q.every(token => text.some(word => word.startsWith(token)));
  });
  const order = el("sort").value;
  const dateKey = row => nextStep(row)?.date || "9999";
  const newest = (a, b) => (b.first_seen || "").localeCompare(a.first_seen || "");
  const byDate = (a, b) => dateKey(a).localeCompare(dateKey(b));
  const rank = row => row.relevance_state === "excluded" ? 4 : priority[relevance(row)] ?? 3;
  const byRelevance = (a, b) => rank(a) - rank(b)
    || stagesOrder[status(a)] - stagesOrder[status(b)];
  matches.sort((a, b) =>
    (order === "date" ? byDate(a, b)
      : order === "difficulty" ? (competition[a.difficulty?.level] ?? 3) - (competition[b.difficulty?.level] ?? 3)
      : order === "newest" ? newest(a, b) : 0)
    // Keep the snapshot order within each level and stage.
    || byRelevance(a, b));
  state.open = null;
  body.replaceChildren(...matches.slice(0, state.limit).flatMap(rowElement));
  el("empty").hidden = matches.length > 0;
  el("empty").textContent = state.category === "saved" && !q.length ? "No saved opportunities yet." : "No opportunities match your search.";
  el("more").hidden = matches.length <= state.limit;
  el("results-text").textContent = matches.length + (matches.length === 1 ? " result" : " results");
  el("updated").textContent = (state.checked ? "Updated " + updateFormat.format(new Date(state.checked)) + " · " : "")
    + el("results-text").textContent;
}

function selectCategory() {
  const current = [...document.querySelectorAll("[data-category]")].find(button => "#" + button.dataset.category === location.hash);
  state.category = current?.dataset.category || "all";
  el("view").disabled = state.category === "saved";
  state.limit = 40;
  for (const peer of document.querySelectorAll("[data-category]")) {
    peer.setAttribute("aria-pressed", String(peer.dataset.category === state.category));
  }
  if (state.ready) render();
}
for (const button of document.querySelectorAll("[data-category]")) {
  button.onclick = () => {
    if (button.dataset.category === "saved" || state.category === "saved") el("query").value = "";
    location.hash = button.dataset.category;
  };
}
window.addEventListener("hashchange", () => {
  if (location.hash !== "#sources") selectCategory();
});
window.addEventListener("storage", event => {
  if (event.key === bookmarks || event.key === null) {
    refreshSaved();
    if (state.ready) render();
  }
});
document.addEventListener("visibilitychange", () => {
  if (state.ready && !document.hidden && todayInOhio.format(state.now) !== todayInOhio.format(Date.now())) render();
});
selectCategory();
for (const id of ["query", "sort", "view"]) el(id).addEventListener("input", () => {
  state.limit = 40;
  if (state.ready) render();
});
el("more").onclick = () => { state.limit += 40; render(); };
el("retry").onclick = load;
load();
