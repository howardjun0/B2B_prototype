import { state, notify } from "../state/store.js";
import { MODEL_OPTIONS, POSE_OPTIONS, BG_OPTIONS } from "../constants/options.js";
import { qs, escapeHtml, shorten } from "../utils/dom.js";

const els = {};
const modelMap = new Map(MODEL_OPTIONS.map((o) => [o.value, o.label]));
const poseMap = new Map(POSE_OPTIONS.map((o) => [o.value, o.label]));
const bgMap = new Map(BG_OPTIONS.map((o) => [o.value, o.label]));

export function initReviewStep() {
  els.reviewSelectAll = qs("#reviewSelectAll");
  els.reviewClearSelection = qs("#reviewClearSelection");
  els.reviewDeleteSelected = qs("#reviewDeleteSelected");
  els.submitOrderBtn = qs("#submitOrderBtn");
  els.reviewTotalCredits = qs("#reviewTotalCredits");
  els.reviewBody = qs("#reviewBody");

  els.reviewSelectAll.addEventListener("click", () => {
    const pairs = getPairs();
    state.reviewSelected.clear();
    pairs.forEach((p) => state.reviewSelected.add(p.key));
    notify();
  });

  els.reviewClearSelection.addEventListener("click", () => {
    state.reviewSelected.clear();
    notify();
  });

  els.reviewDeleteSelected.addEventListener("click", () => {
    const pairs = getPairs();
    const targetIndexes = [];

    pairs.forEach((p, idx) => {
      if (state.reviewSelected.has(p.key)) targetIndexes.push(idx);
    });

    if (targetIndexes.length === 0) {
      alert("삭제할 행을 먼저 선택해 주세요.");
      return;
    }

    targetIndexes.sort((a, b) => b - a).forEach((idx) => {
      state.rows.top.splice(idx, 1);
      state.rows.bottom.splice(idx, 1);
    });

    state.reviewSelected.clear();
    state.styleSelected.clear();
    notify();
  });

  els.submitOrderBtn.addEventListener("click", () => {
    const pairs = getPairs();
    const total = calcTotalCredits(pairs);
    alert(`제작 주문 요청\n총 매칭 행: ${pairs.length}행\n총 필요 크래딧: ${total}`);
  });

  els.reviewBody.addEventListener("change", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;

    if (e.target.classList.contains("review-row-check")) {
      const key = tr.dataset.key;
      if (e.target.checked) state.reviewSelected.add(key);
      else state.reviewSelected.delete(key);
      notify();
    }
  });
}

export function renderReviewStep() {
  const pairs = getPairs();
  cleanupReviewSelected(pairs);

  let totalCredits = 0;
  els.reviewBody.innerHTML = pairs.map((p) => {
    const cfg = state.styleConfig.get(p.key) || { models: [], poses: [], bg: "" };
    const models = Array.isArray(cfg.models) ? cfg.models : [];
    const poses = Array.isArray(cfg.poses) ? cfg.poses : [];
    const bg = cfg.bg || "";

    const rowCredits = models.length * poses.length;
    totalCredits += rowCredits;

    const checked = state.reviewSelected.has(p.key) ? "checked" : "";

    return `
      <tr data-key="${p.key}">
        <td><input type="checkbox" class="review-row-check" ${checked}></td>
        <td>${p.no}</td>

        <td title="${escapeHtml(p.top.name)}">${escapeHtml(shorten(p.top.name, 24))}</td>
        <td><img class="thumb" src="${p.top.thumb}" alt="top" /></td>
        <td>${p.top.length || "auto"}</td>

        <td title="${escapeHtml(p.bottom.name)}">${escapeHtml(shorten(p.bottom.name, 24))}</td>
        <td><img class="thumb" src="${p.bottom.thumb}" alt="bottom" /></td>
        <td>${p.bottom.length || "auto"}</td>

        <td>${models.map((m) => modelMap.get(m) || m).join(", ") || "-"}</td>
        <td>${poses.map((v) => poseMap.get(v) || v).join(", ") || "-"}</td>
        <td>${bgMap.get(bg) || bg || "-"}</td>
        <td>${rowCredits}</td>
      </tr>
    `;
  }).join("");

  els.reviewTotalCredits.textContent = String(totalCredits);
}

function getPairs() {
  const count = Math.min(state.rows.top.length, state.rows.bottom.length);
  const out = [];
  for (let i = 0; i < count; i++) {
    const top = state.rows.top[i];
    const bottom = state.rows.bottom[i];
    out.push({ key: `${top.uid}__${bottom.uid}`, no: i + 1, top, bottom });
  }
  return out;
}

function cleanupReviewSelected(pairs) {
  const valid = new Set(pairs.map((p) => p.key));
  [...state.reviewSelected].forEach((k) => {
    if (!valid.has(k)) state.reviewSelected.delete(k);
  });
}

function calcTotalCredits(pairs) {
  return pairs.reduce((sum, p) => {
    const cfg = state.styleConfig.get(p.key) || { models: [], poses: [] };
    const models = Array.isArray(cfg.models) ? cfg.models : [];
    const poses = Array.isArray(cfg.poses) ? cfg.poses : [];
    return sum + models.length * poses.length;
  }, 0);
}
