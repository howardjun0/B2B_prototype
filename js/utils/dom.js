export const qs = (sel, parent = document) => parent.querySelector(sel);
export const qsa = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

export function escapeHtml(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function shorten(s, n) {
  if (s.length <= n) return s;
  return s.slice(0, n - 1) + "…";
}

export function selectedValues(selectEl) {
  return Array.from(selectEl.selectedOptions || []).map((o) => o.value);
}

export function renderProgress(step) {
  const progress = qs("#progress");
  const labels = [
    "1) 주문 시작",
    "2) 파일 넣기",
    "3) 표 일괄 수정",
    "4) 모델/포즈/배경",
    "5) 주문 시트 확인"
  ];
  progress.innerHTML = labels
    .map((x, i) => `<div class="item ${step === i + 1 ? "active" : ""}">${x}</div>`)
    .join("");
}

export function showStep(step) {
  for (let i = 1; i <= 5; i++) {
    qs(`#step-${i}`).classList.toggle("active", i === step);
  }
}
