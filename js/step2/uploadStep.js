import { state, notify, nextUid } from "../state/store.js";
import { qs } from "../utils/dom.js";
import { toImageFiles, makeThumb } from "../utils/image.js";
import { rebuildRows } from "../step3/tableStep.js";

const els = {};

export function initUploadStep() {
  els.uploadModeHint = qs("#uploadModeHint");
  els.topCard = qs("#topCard");
  els.bottomCard = qs("#bottomCard");

  els.topInput = qs("#topInput");
  els.bottomInput = qs("#bottomInput");

  els.btnMock = qs("#btnMock");
  els.btnClear = qs("#btnClear");

  els.topCount = qs("#topCount");
  els.bottomCount = qs("#bottomCount");
  els.uploadSummary = qs("#uploadSummary");

  els.topInput.addEventListener("change", (e) => {
    if (state.orderType === "bottom_only") return;
    const files = toImageFiles(e.target.files);
    if (!files.length) return;

    state.uploaded.top = files.map((f, i) => makeUserItem(f, "top", i + 1));
    rebuildRows();
    notify();
  });

  els.bottomInput.addEventListener("change", (e) => {
    if (state.orderType === "top_only") return;
    const files = toImageFiles(e.target.files);
    if (!files.length) return;

    state.uploaded.bottom = files.map((f, i) => makeUserItem(f, "bottom", i + 1));
    rebuildRows();
    notify();
  });

  els.btnMock.addEventListener("click", () => {
    if (state.orderType === "top_only") {
      state.uploaded.top = Array.from({ length: 12 }, (_, i) => mockUserItem("top", i + 1));
      state.uploaded.bottom = [];
    } else if (state.orderType === "bottom_only") {
      state.uploaded.bottom = Array.from({ length: 12 }, (_, i) => mockUserItem("bottom", i + 1));
      state.uploaded.top = [];
    } else {
      state.uploaded.top = Array.from({ length: 12 }, (_, i) => mockUserItem("top", i + 1));
      state.uploaded.bottom = Array.from({ length: 8 }, (_, i) => mockUserItem("bottom", i + 1));
    }

    els.topInput.value = "";
    els.bottomInput.value = "";
    rebuildRows();
    notify();
  });

  els.btnClear.addEventListener("click", () => {
    state.uploaded.top = [];
    state.uploaded.bottom = [];
    state.rows.top = [];
    state.rows.bottom = [];
    state.selected.top.clear();
    state.selected.bottom.clear();
    state.styleSelected.clear();
    state.styleConfig.clear();

    els.topInput.value = "";
    els.bottomInput.value = "";
    notify();
  });
}

export function updateUploadAvailability() {
  if (state.orderType === "top_only") {
    els.uploadModeHint.textContent = "현재: 상의 업로드만 가능";
    els.topInput.disabled = false;
    els.bottomInput.disabled = true;
    els.topCard.classList.remove("disabled");
    els.bottomCard.classList.add("disabled");
    return;
  }

  if (state.orderType === "bottom_only") {
    els.uploadModeHint.textContent = "현재: 하의 업로드만 가능";
    els.topInput.disabled = true;
    els.bottomInput.disabled = false;
    els.topCard.classList.add("disabled");
    els.bottomCard.classList.remove("disabled");
    return;
  }

  els.uploadModeHint.textContent = "현재: 상의/하의 모두 업로드 가능";
  els.topInput.disabled = false;
  els.bottomInput.disabled = false;
  els.topCard.classList.remove("disabled");
  els.bottomCard.classList.remove("disabled");
}

export function renderUploadStep() {
  els.topCount.textContent = `${state.uploaded.top.length}개`;
  els.bottomCount.textContent = `${state.uploaded.bottom.length}개`;

  const topU = state.uploaded.top.length;
  const bottomU = state.uploaded.bottom.length;
  const topR = state.rows.top.filter((x) => x.source === "library").length;
  const bottomR = state.rows.bottom.filter((x) => x.source === "library").length;
  const pairCount = Math.min(state.rows.top.length, state.rows.bottom.length);

  els.uploadSummary.innerHTML = `
    업로드 상의 <b>${topU}</b>개 / 업로드 하의 <b>${bottomU}</b>개
    <br />
    추천 채움 상의 <b>${topR}</b>개 / 추천 채움 하의 <b>${bottomR}</b>개
    <br />
    최종 매칭 행 <b>${pairCount}</b>개
  `;
}

function makeUserItem(file, side, num) {
  const thumb = URL.createObjectURL(file);
  return {
    uid: nextUid(),
    id: `${side === "top" ? "T" : "B"}-${String(num).padStart(3, "0")}`,
    side,
    category: side,

    name: file.name,
    thumb,
    source: "user",

    originalName: file.name,
    originalThumb: thumb,
    originalSource: "user",

    length: "auto",
    recommendedId: ""
  };
}

function mockUserItem(side, num) {
  const name = `${side}_${num}.jpg`;
  const thumb = makeThumb(side === "top" ? "T" : "B", side === "top" ? "#8fb3ff" : "#8fd6b3");
  return {
    uid: nextUid(),
    id: `${side === "top" ? "T" : "B"}-${String(num).padStart(3, "0")}`,
    side,
    category: side,

    name,
    thumb,
    source: "user",

    originalName: name,
    originalThumb: thumb,
    originalSource: "user",

    length: "auto",
    recommendedId: ""
  };
}