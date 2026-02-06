import { state, subscribe } from "./state/store.js";
import { qs, renderProgress, showStep } from "./utils/dom.js";

import { initOrderStep } from "./step1/orderStep.js";
import { initUploadStep, renderUploadStep, updateUploadAvailability } from "./step2/uploadStep.js";
import { initTableStep, renderTableStep, rebuildRows } from "./step3/tableStep.js";
import { initStyleStep, renderStyleStep } from "./step4/styleStep.js";
import { initReviewStep, renderReviewStep } from "./step5/reviewStep.js";

function initNavigation() {
  const prevBtn = qs("#prevBtn");
  const nextBtn = qs("#nextBtn");

  prevBtn.addEventListener("click", () => {
    if (state.step > 1) {
      state.step -= 1;
      renderAll();
    }
  });

  nextBtn.addEventListener("click", () => {
    if (state.step === 5) {
      state.step = 1;
      renderAll();
      return;
    }

    if (!canMoveNext()) return;
    state.step += 1;
    renderAll();
  });
}

function canMoveNext() {
  if (state.step !== 2) return true;

  if (state.orderType === "top_only" && state.uploaded.top.length === 0) {
    alert("상의 이미지를 최소 1개 업로드해 주세요.");
    return false;
  }
  if (state.orderType === "bottom_only" && state.uploaded.bottom.length === 0) {
    alert("하의 이미지를 최소 1개 업로드해 주세요.");
    return false;
  }
  if (state.orderType === "both" && state.uploaded.top.length === 0 && state.uploaded.bottom.length === 0) {
    alert("상의 또는 하의 이미지를 최소 1개 업로드해 주세요.");
    return false;
  }

  return true;
}

function renderAll() {
  renderProgress(state.step);
  showStep(state.step);

  qs("#prevBtn").disabled = state.step === 1;
  qs("#nextBtn").textContent = state.step === 5 ? "처음으로" : "다음";

  updateUploadAvailability();
  renderUploadStep();
  renderTableStep();
  renderStyleStep();
  renderReviewStep();
}

function init() {
  initNavigation();

  initOrderStep();
  initUploadStep();
  initTableStep();
  initStyleStep();
  initReviewStep();

  rebuildRows();

  subscribe(renderAll);
  renderAll();
}

init();
