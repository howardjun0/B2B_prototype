import { state, notify, nextUid } from "../state/store.js";
import { LIB_TOP_POOL, LIB_BOTTOM_POOL } from "../constants/libraryPool.js";
import { qs, escapeHtml, shorten } from "../utils/dom.js";

const els = {};

export function initTableStep() {
  els.pairCount = qs("#pairCount");
  els.topBody = qs("#topBody");
  els.bottomBody = qs("#bottomBody");

  els.topBulkScope = qs("#topBulkScope");
  els.topBulkLength = qs("#topBulkLength");
  els.topBulkRec = qs("#topBulkRec");
  els.topBulkApply = qs("#topBulkApply");
  els.topSelectAll = qs("#topSelectAll");
  els.topClearSelection = qs("#topClearSelection");
  els.topDeleteSelected = qs("#topDeleteSelected");

  els.bottomBulkScope = qs("#bottomBulkScope");
  els.bottomBulkLength = qs("#bottomBulkLength");
  els.bottomBulkRec = qs("#bottomBulkRec");
  els.bottomBulkApply = qs("#bottomBulkApply");
  els.bottomSelectAll = qs("#bottomSelectAll");
  els.bottomClearSelection = qs("#bottomClearSelection");
  els.bottomDeleteSelected = qs("#bottomDeleteSelected");

  els.topBulkApply.addEventListener("click", () => applyBulkSide("top"));
  els.bottomBulkApply.addEventListener("click", () => applyBulkSide("bottom"));

  els.topSelectAll.addEventListener("click", () => selectAllSide("top"));
  els.bottomSelectAll.addEventListener("click", () => selectAllSide("bottom"));
  els.topClearSelection.addEventListener("click", () => clearSelectionSide("top"));
  els.bottomClearSelection.addEventListener("click", () => clearSelectionSide("bottom"));

  els.topDeleteSelected.addEventListener("click", () => deleteSelectedSide("top"));
  els.bottomDeleteSelected.addEventListener("click", () => deleteSelectedSide("bottom"));

  bindTableEvents("top", els.topBody);
  bindTableEvents("bottom", els.bottomBody);
}

export function rebuildRows() {
  state.selected.top.clear();
  state.selected.bottom.clear();

  state.recommended.top = pickRandom(LIB_TOP_POOL, 5);
  state.recommended.bottom = pickRandom(LIB_BOTTOM_POOL, 5);

  const topUser = state.uploaded.top.map((x) => ({ ...x }));
  const bottomUser = state.uploaded.bottom.map((x) => ({ ...x }));

  if (state.orderType === "top_only") {
    state.rows.top = topUser;
    state.rows.bottom = buildLibRows("bottom", topUser.length);
    return;
  }

  if (state.orderType === "bottom_only") {
    state.rows.bottom = bottomUser;
    state.rows.top = buildLibRows("top", bottomUser.length);
    return;
  }

  let t = topUser;
  let b = bottomUser;

  if (t.length === 0 && b.length > 0) t = buildLibRows("top", b.length);
  if (b.length === 0 && t.length > 0) b = buildLibRows("bottom", t.length);

  const maxLen = Math.max(t.length, b.length);
  if (t.length < maxLen) t = t.concat(buildLibRows("top", maxLen - t.length));
  if (b.length < maxLen) b = b.concat(buildLibRows("bottom", maxLen - b.length));

  state.rows.top = t;
  state.rows.bottom = b;
}

export function renderTableStep() {
  renderBulkRecOptions();
  els.pairCount.textContent = String(Math.min(state.rows.top.length, state.rows.bottom.length));
  els.topBody.innerHTML = state.rows.top.map((r, i) => tableRowHTML("top", r, i)).join("");
  els.bottomBody.innerHTML = state.rows.bottom.map((r, i) => tableRowHTML("bottom", r, i)).join("");
}

function renderBulkRecOptions() {
  els.topBulkRec.innerHTML =
    `<option value="">(추천 이미지 변경 안 함)</option><option value="__original">원본으로 되돌리기</option>` +
    state.recommended.top.map((x) => `<option value="${x.id}">${x.name}</option>`).join("");

  els.bottomBulkRec.innerHTML =
    `<option value="">(추천 이미지 변경 안 함)</option><option value="__original">원본으로 되돌리기</option>` +
    state.recommended.bottom.map((x) => `<option value="${x.id}">${x.name}</option>`).join("");
}

function tableRowHTML(side, row, idx) {
  const lenOptions = side === "top"
    ? ["auto", "crop", "regular", "long"]
    : ["auto", "bermuda", "ankle", "full"];

  const checked = state.selected[side].has(row.uid) ? "checked" : "";
  const sourceBadge = row.source === "user"
    ? `<span class="badge user">user</span>`
    : `<span class="badge lib">library</span>`;

  return `
    <tr class="draggable" draggable="true" data-index="${idx}">
      <td><input class="row-check" type="checkbox" ${checked}></td>
      <td class="order-col">
        ${idx + 1}
        <button class="sort-btn row-up" type="button">↑</button>
        <button class="sort-btn row-down" type="button">↓</button>
      </td>
      <td title="${escapeHtml(row.name)}">${escapeHtml(shorten(row.name, 22))}</td>
      <td><img class="thumb" src="${row.thumb}" alt="thumb" /></td>
      <td>${side === "top" ? "상의" : "하의"}</td>
      <td>
        <select class="len-select">
          ${lenOptions.map((v) => `<option value="${v}" ${row.length === v ? "selected" : ""}>${v}</option>`).join("")}
        </select>
      </td>
      <td>${sourceBadge}</td>
      <td>${recSelectHTML(side, row.recommendedId || "")}</td>
    </tr>
  `;
}

function recSelectHTML(side, selectedValue) {
  const pool = side === "top" ? state.recommended.top : state.recommended.bottom;
  return `
    <select class="rec-select">
      <option value="" ${selectedValue === "" ? "selected" : ""}>원본 유지</option>
      ${pool.map((x) => `<option value="${x.id}" ${x.id === selectedValue ? "selected" : ""}>${x.name}</option>`).join("")}
    </select>
  `;
}

function bindTableEvents(side, tbodyEl) {
  tbodyEl.addEventListener("change", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;

    const index = Number(tr.dataset.index);
    const row = state.rows[side][index];
    if (!row) return;

    if (e.target.classList.contains("row-check")) {
      if (e.target.checked) state.selected[side].add(row.uid);
      else state.selected[side].delete(row.uid);
      notify();
      return;
    }

    if (e.target.classList.contains("len-select")) {
      row.length = e.target.value;
      notify();
      return;
    }

    if (e.target.classList.contains("rec-select")) {
      applyRecommendationToRow(side, row, e.target.value);
      notify();
      return;
    }
  });

  tbodyEl.addEventListener("click", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    const idx = Number(tr.dataset.index);

    if (e.target.classList.contains("row-up")) moveRow(side, idx, idx - 1);
    if (e.target.classList.contains("row-down")) moveRow(side, idx, idx + 1);
  });

  tbodyEl.addEventListener("dragstart", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    state.drag.side = side;
    state.drag.fromIndex = Number(tr.dataset.index);
  });

  tbodyEl.addEventListener("dragover", (e) => {
    e.preventDefault();
    const tr = e.target.closest("tr");
    if (!tr) return;
    clearDragOver(tbodyEl);
    tr.classList.add("drag-over");
  });

  tbodyEl.addEventListener("drop", (e) => {
    e.preventDefault();
    const tr = e.target.closest("tr");
    if (!tr) return;
    if (state.drag.side !== side) return;
    const toIndex = Number(tr.dataset.index);
    moveRow(side, state.drag.fromIndex, toIndex);
    clearDragOver(tbodyEl);
  });
}

function clearDragOver(tbodyEl) {
  [...tbodyEl.querySelectorAll("tr.drag-over")].forEach((tr) => tr.classList.remove("drag-over"));
}

function moveRow(side, from, to) {
  const arr = state.rows[side];
  if (from < 0 || to < 0 || from >= arr.length || to >= arr.length || from === to) return;
  const [item] = arr.splice(from, 1);
  arr.splice(to, 0, item);
  notify();
}

function applyRecommendationToRow(side, row, recId) {
  if (!recId) {
    row.recommendedId = "";
    row.name = row.originalName;
    row.thumb = row.originalThumb;
    row.source = row.originalSource;
    return;
  }
  const pool = side === "top" ? state.recommended.top : state.recommended.bottom;
  const found = pool.find((x) => x.id === recId);
  if (!found) return;

  row.recommendedId = recId;
  row.name = found.name;
  row.thumb = found.thumb;
  row.source = "library";
}

function applyBulkSide(side) {
  const scope = side === "top" ? els.topBulkScope.value : els.bottomBulkScope.value;
  const length = side === "top" ? els.topBulkLength.value : els.bottomBulkLength.value;
  const recVal = side === "top" ? els.topBulkRec.value : els.bottomBulkRec.value;

  if (!length && !recVal) {
    alert("일괄 변경할 값을 1개 이상 선택해 주세요.");
    return;
  }

  const rows = state.rows[side];
  const selected = state.selected[side];
  const targets = rows.filter((r) => scope === "all" || selected.has(r.uid));
  if (targets.length === 0) {
    alert("선택된 행이 없습니다.");
    return;
  }

  targets.forEach((row) => {
    if (length) row.length = length;
    if (recVal === "__original") applyRecommendationToRow(side, row, "");
    else if (recVal) applyRecommendationToRow(side, row, recVal);
  });

  notify();
}

function selectAllSide(side) {
  state.selected[side].clear();
  state.rows[side].forEach((row) => state.selected[side].add(row.uid));
  notify();
}

function clearSelectionSide(side) {
  state.selected[side].clear();
  notify();
}

function deleteSelectedSide(side) {
  const sel = state.selected[side];
  if (sel.size === 0) {
    alert("삭제할 행을 먼저 선택해 주세요.");
    return;
  }

  state.rows[side] = state.rows[side].filter((r) => !sel.has(r.uid));
  state.selected[side].clear();

  if (state.orderType === "top_only" && side === "top") syncCounterpartLength("bottom", state.rows.top.length);
  if (state.orderType === "bottom_only" && side === "bottom") syncCounterpartLength("top", state.rows.bottom.length);

  notify();
}

function syncCounterpartLength(side, targetLen) {
  const rows = state.rows[side];
  if (rows.length > targetLen) {
    state.rows[side] = rows.slice(0, targetLen);
    return;
  }
  if (rows.length < targetLen) {
    state.rows[side] = rows.concat(buildLibRows(side, targetLen - rows.length));
  }
}

function buildLibRows(side, count) {
  const pool = side === "top" ? state.recommended.top : state.recommended.bottom;
  const out = [];
  for (let i = 0; i < count; i++) {
    const base = pool[Math.floor(Math.random() * pool.length)];
    const idPrefix = side === "top" ? "LT" : "LB";
    out.push({
      uid: nextUid(),
      id: `${idPrefix}-${String(i + 1).padStart(3, "0")}`,
      side,
      category: side,

      name: base.name,
      thumb: base.thumb,
      source: "library",

      originalName: base.name,
      originalThumb: base.thumb,
      originalSource: "library",

      length: "auto",
      recommendedId: ""
    });
  }
  return out;
}

function pickRandom(arr, n) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const r = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[r]] = [copy[r], copy[i]];
  }
  return copy.slice(0, Math.min(n, copy.length)).map((x) => ({ ...x }));
}
