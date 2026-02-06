import { state, notify } from "../state/store.js";
import { MODEL_OPTIONS, POSE_OPTIONS, BG_OPTIONS } from "../constants/options.js";
import { qs } from "../utils/dom.js";

const els = {};
const bulkState = {
  models: [],
  poses: []
};

const modelLabelMap = new Map(MODEL_OPTIONS.map((o) => [o.value, o.label]));
const poseLabelMap = new Map(POSE_OPTIONS.map((o) => [o.value, o.label]));

export function initStyleStep() {
  els.styleBulkScope = qs("#styleBulkScope");
  els.styleBulkModelAdd = qs("#styleBulkModelAdd");
  els.styleBulkPoseAdd = qs("#styleBulkPoseAdd");
  els.styleBulkModelChips = qs("#styleBulkModelChips");
  els.styleBulkPoseChips = qs("#styleBulkPoseChips");
  els.styleBulkBg = qs("#styleBulkBg");
  els.styleBulkApply = qs("#styleBulkApply");
  els.styleSelectAll = qs("#styleSelectAll");
  els.styleClearSelection = qs("#styleClearSelection");
  els.styleDeleteSelected = qs("#styleDeleteSelected");
  els.styleBody = qs("#styleBody");

  els.styleBulkModelAdd.innerHTML =
    `<option value="">모델 선택</option>` +
    MODEL_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join("");

  els.styleBulkPoseAdd.innerHTML =
    `<option value="">포즈 선택</option>` +
    POSE_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join("");

  els.styleBulkBg.innerHTML =
    `<option value="">(배경 변경 안 함)</option>` +
    BG_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join("");

  els.styleBulkModelAdd.addEventListener("change", () => {
    const v = els.styleBulkModelAdd.value;
    if (!v) return;
    addUnique(bulkState.models, v);
    els.styleBulkModelAdd.value = "";
    renderBulkChips();
  });

  els.styleBulkPoseAdd.addEventListener("change", () => {
    const v = els.styleBulkPoseAdd.value;
    if (!v) return;
    addUnique(bulkState.poses, v);
    els.styleBulkPoseAdd.value = "";
    renderBulkChips();
  });

  els.styleBulkModelChips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip-remove");
    if (!btn) return;
    const value = btn.dataset.value;
    bulkState.models = bulkState.models.filter((x) => x !== value);
    renderBulkChips();
  });

  els.styleBulkPoseChips.addEventListener("click", (e) => {
    const btn = e.target.closest(".chip-remove");
    if (!btn) return;
    const value = btn.dataset.value;
    bulkState.poses = bulkState.poses.filter((x) => x !== value);
    renderBulkChips();
  });

  els.styleBulkApply.addEventListener("click", applyBulk);
  els.styleSelectAll.addEventListener("click", selectAllStyleRows);
  els.styleClearSelection.addEventListener("click", clearStyleSelection);
  els.styleDeleteSelected.addEventListener("click", deleteSelectedPairs);

  els.styleBody.addEventListener("change", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    const key = tr.dataset.key;
    const cfg = state.styleConfig.get(key);
    if (!cfg) return;

    if (e.target.classList.contains("style-row-check")) {
      if (e.target.checked) state.styleSelected.add(key);
      else state.styleSelected.delete(key);
      notify();
      return;
    }

    if (e.target.classList.contains("row-model-add")) {
      const v = e.target.value;
      if (v) addUnique(cfg.models, v);
      e.target.value = "";
      notify();
      return;
    }

    if (e.target.classList.contains("row-pose-add")) {
      const v = e.target.value;
      if (v) addUnique(cfg.poses, v);
      e.target.value = "";
      notify();
      return;
    }

    if (e.target.classList.contains("row-bg")) {
      cfg.bg = e.target.value;
      notify();
    }
  });

  els.styleBody.addEventListener("click", (e) => {
    const tr = e.target.closest("tr");
    if (!tr) return;
    const key = tr.dataset.key;
    const cfg = state.styleConfig.get(key);
    if (!cfg) return;

    const removeBtn = e.target.closest(".chip-remove");
    if (!removeBtn) return;

    const kind = removeBtn.dataset.kind;
    const value = removeBtn.dataset.value;

    if (kind === "model") {
      cfg.models = cfg.models.filter((x) => x !== value);
      notify();
      return;
    }
    if (kind === "pose") {
      cfg.poses = cfg.poses.filter((x) => x !== value);
      notify();
    }
  });

  renderBulkChips();
}

export function renderStyleStep() {
  const pairs = getPairs();
  ensureConfigs(pairs);

  els.styleBody.innerHTML = pairs.map((p) => {
    const cfg = state.styleConfig.get(p.key);
    const checked = state.styleSelected.has(p.key) ? "checked" : "";

    return `
      <tr data-key="${p.key}">
        <td><input type="checkbox" class="style-row-check" ${checked}></td>
        <td>${p.no}</td>
        <td><img class="thumb-lg" src="${p.top.thumb}" alt="top" /></td>
        <td><img class="thumb-lg" src="${p.bottom.thumb}" alt="bottom" /></td>
        <td>
          <div class="inline-editor">
            <select class="row-model-add">
              <option value="">모델 추가</option>
              ${MODEL_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join("")}
            </select>
            <div class="chip-list">
              ${cfg.models.map((m) => chipHTML(modelLabelMap.get(m) || m, "model", m)).join("")}
            </div>
          </div>
        </td>
        <td>
          <div class="inline-editor">
            <select class="row-pose-add">
              <option value="">포즈 추가</option>
              ${POSE_OPTIONS.map((o) => `<option value="${o.value}">${o.label}</option>`).join("")}
            </select>
            <div class="chip-list">
              ${cfg.poses.map((pV) => chipHTML(poseLabelMap.get(pV) || pV, "pose", pV)).join("")}
            </div>
          </div>
        </td>
        <td>${singleSelectHTML("row-bg", BG_OPTIONS, cfg.bg)}</td>
      </tr>
    `;
  }).join("");
}

function renderBulkChips() {
  els.styleBulkModelChips.innerHTML = bulkState.models
    .map((m) => `<span class="chip">${modelLabelMap.get(m) || m}<button type="button" class="chip-remove" data-value="${m}">×</button></span>`)
    .join("");

  els.styleBulkPoseChips.innerHTML = bulkState.poses
    .map((pV) => `<span class="chip">${poseLabelMap.get(pV) || pV}<button type="button" class="chip-remove" data-value="${pV}">×</button></span>`)
    .join("");
}

function applyBulk() {
  const scope = els.styleBulkScope.value;
  const bgVal = els.styleBulkBg.value;

  if (bulkState.models.length === 0 && bulkState.poses.length === 0 && !bgVal) {
    alert("일괄 적용할 값을 1개 이상 선택해 주세요.");
    return;
  }

  const pairs = getPairs();
  ensureConfigs(pairs);

  const keys = scope === "all"
    ? pairs.map((p) => p.key)
    : pairs.map((p) => p.key).filter((k) => state.styleSelected.has(k));

  if (keys.length === 0) {
    alert("선택된 행이 없습니다.");
    return;
  }

  keys.forEach((k) => {
    const cfg = state.styleConfig.get(k);
    if (!cfg) return;
    if (bulkState.models.length) cfg.models = [...bulkState.models];
    if (bulkState.poses.length) cfg.poses = [...bulkState.poses];
    if (bgVal) cfg.bg = bgVal;
  });

  notify();
}

function selectAllStyleRows() {
  state.styleSelected.clear();
  const pairs = getPairs();
  pairs.forEach((p) => state.styleSelected.add(p.key));
  notify();
}

function clearStyleSelection() {
  state.styleSelected.clear();
  notify();
}

function deleteSelectedPairs() {
  const pairs = getPairs();
  const targetIndexes = [];

  pairs.forEach((p, idx) => {
    if (state.styleSelected.has(p.key)) targetIndexes.push(idx);
  });

  if (targetIndexes.length === 0) {
    alert("삭제할 행을 먼저 선택해 주세요.");
    return;
  }

  targetIndexes.sort((a, b) => b - a).forEach((idx) => {
    state.rows.top.splice(idx, 1);
    state.rows.bottom.splice(idx, 1);
  });

  state.styleSelected.clear();
  state.reviewSelected.clear();
  notify();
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

function ensureConfigs(pairs) {
  const valid = new Set(pairs.map((p) => p.key));

  pairs.forEach((p) => {
    const existing = state.styleConfig.get(p.key);

    if (!existing) {
      state.styleConfig.set(p.key, {
        models: [MODEL_OPTIONS[0].value],
        poses: [POSE_OPTIONS[0].value],
        bg: BG_OPTIONS[0].value
      });
      return;
    }

    if (existing.model && !existing.models) {
      existing.models = [existing.model];
      delete existing.model;
    }
    if (existing.pose && !existing.poses) {
      existing.poses = [existing.pose];
      delete existing.pose;
    }

    if (!Array.isArray(existing.models)) existing.models = [MODEL_OPTIONS[0].value];
    if (!Array.isArray(existing.poses)) existing.poses = [POSE_OPTIONS[0].value];
    if (!existing.bg) existing.bg = BG_OPTIONS[0].value;
  });

  [...state.styleConfig.keys()].forEach((k) => {
    if (!valid.has(k)) state.styleConfig.delete(k);
  });

  [...state.styleSelected].forEach((k) => {
    if (!valid.has(k)) state.styleSelected.delete(k);
  });

  [...state.reviewSelected].forEach((k) => {
    if (!valid.has(k)) state.reviewSelected.delete(k);
  });
}

function singleSelectHTML(cls, options, selected) {
  return `
    <select class="${cls}">
      ${options.map((o) => `<option value="${o.value}" ${o.value === selected ? "selected" : ""}>${o.label}</option>`).join("")}
    </select>
  `;
}

function chipHTML(label, kind, value) {
  return `<span class="chip">${label}<button type="button" class="chip-remove" data-kind="${kind}" data-value="${value}">×</button></span>`;
}

function addUnique(arr, value) {
  if (!arr.includes(value)) arr.push(value);
}
