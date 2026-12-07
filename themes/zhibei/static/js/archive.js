const archive = document.querySelector(".archive");
const rows = Array.from(archive.querySelectorAll("[data-category]"));
const topics = Array.from(archive.querySelectorAll("[data-choose]"));
const picker = archive.querySelector(".topic-picker");
const trigger = picker.querySelector("summary");
const year = archive.querySelector("[data-year]");
const month = archive.querySelector("[data-month]");
const reset = archive.querySelector(".filter-reset");
const toggle = archive.querySelector(".filter-toggle");
const previous = archive.querySelector("[data-prev]");
const next = archive.querySelector("[data-next]");
const query = new URLSearchParams(location.search);

const category = query.get("category");
const previousKeys = new Map([["项目动态", "news"], ["update", "releases"], ["course", "courses"], ["event", "events"]]);
const categoryKey = previousKeys.get(category) ?? category;
let topic = topics.find(button => button.dataset.choose === categoryKey) || topics[0];
let page = Number(query.get("page"));
for (const [select, key] of [[year, "year"], [month, "month"]]) {
  select.value = query.get(key) || "";
}

function render() {
  const categoryRows = topic === topics[0] ? rows : rows.filter(row => row.dataset.category === topic.dataset.choose);
  const matches = categoryRows.filter(row =>
    (!year.value || row.dataset.date.startsWith(year.value))
    && (!month.value || row.dataset.date.slice(5, 7) === month.value));
  const pages = Math.ceil(matches.length / 6);
  page = Math.max(1, Math.min(pages, Number.isInteger(page) ? page : 1));
  for (const row of rows) {
    row.hidden = true;
    row.querySelector(".month-title")?.remove();
  }
  let lastMonth;
  for (const row of matches.slice((page - 1) * 6, page * 6)) {
    row.hidden = false;
    const group = row.dataset.date.slice(0, 7);
    if (group === lastMonth) continue;
    const heading = document.createElement("h2");
    heading.className = "month-title";
    heading.textContent = group.slice(0, 4) + " 年 " + Number(group.slice(5)) + " 月";
    row.prepend(heading);
    lastMonth = group;
  }
  trigger.textContent = topic.textContent;
  for (const button of topics) button.setAttribute("aria-pressed", String(button === topic));
  reset.disabled = topic === topics[0] && !year.value && !month.value;
  previous.disabled = page <= 1;
  next.disabled = page >= pages;
  const empty = archive.querySelector(".archive-empty");
  empty.hidden = matches.length > 0;
  if (!matches.length) {
    empty.querySelector("[role=status]").textContent = categoryRows.length ? "没有符合筛选条件的文章。"
      : topic === topics[0] ? "暂无文章。" : "这个分类暂无文章。";
  }
  archive.querySelector(".archive-pages").hidden = pages <= 1;
  archive.querySelector(".page-count").textContent = pages ? "第 " + page + " / " + pages + " 页" : "";
  const url = new URL(location.href);
  for (const [key, value] of Object.entries({
    category: topic === topics[0] ? "" : topic.dataset.choose,
    year: year.value, month: month.value, page: page > 1 ? page : ""
  })) {
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  history.replaceState(null, "", url);
}

function firstPage() {
  page = 1;
  render();
}
for (const button of topics) button.addEventListener("click", () => {
  topic = button;
  picker.open = false;
  firstPage();
  trigger.focus();
});
document.addEventListener("click", event => {
  if (!picker.contains(event.target)) picker.open = false;
});
picker.addEventListener("keydown", event => {
  if (event.key === "Escape") { picker.open = false; trigger.focus(); }
});
year.addEventListener("change", firstPage);
month.addEventListener("change", firstPage);
reset.addEventListener("click", () => {
  topic = topics[0];
  year.value = month.value = "";
  picker.open = false;
  firstPage();
  trigger.focus();
});
toggle.addEventListener("click", () => {
  toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
});
for (const button of [previous, next]) button.addEventListener("click", () => {
  page += button === next ? 1 : -1;
  render();
  archive.querySelector("li:not([hidden]) .story-open")?.focus();
});
archive.querySelector(".archive-tools").hidden = false;
render();
