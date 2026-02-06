import { state, notify } from "../state/store.js";
import { qsa } from "../utils/dom.js";
import { rebuildRows } from "../step3/tableStep.js";
import { updateUploadAvailability } from "../step2/uploadStep.js";

export function initOrderStep() {
  const orderTypeRadios = qsa('input[name="orderType"]');

  orderTypeRadios.forEach((r) => {
    r.addEventListener("change", () => {
      state.orderType = r.value;

      if (state.orderType === "top_only") {
        state.uploaded.bottom = [];
      }
      if (state.orderType === "bottom_only") {
        state.uploaded.top = [];
      }

      updateUploadAvailability();
      rebuildRows();
      notify();
    });
  });
}
