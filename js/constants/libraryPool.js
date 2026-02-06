import { makeThumb } from "../utils/image.js";

function libBase(id, name, side, color) {
  return {
    id,
    name,
    side,
    source: "library",
    thumb: makeThumb(side === "top" ? "T" : "B", color)
  };
}

export const LIB_TOP_POOL = [
  libBase("LT001", "lib_top_minimal_black", "top", "#2f3542"),
  libBase("LT002", "lib_top_crop_white", "top", "#dfe4ea"),
  libBase("LT003", "lib_top_long_beige", "top", "#d8c3a5"),
  libBase("LT004", "lib_top_oversize_navy", "top", "#2f3e75"),
  libBase("LT005", "lib_top_regular_gray", "top", "#9aa0a6"),
  libBase("LT006", "lib_top_crop_blue", "top", "#5b8def"),
  libBase("LT007", "lib_top_long_black", "top", "#1f232b"),
  libBase("LT008", "lib_top_regular_white", "top", "#f2f2f2")
];

export const LIB_BOTTOM_POOL = [
  libBase("LB001", "lib_bottom_full_black", "bottom", "#2f3542"),
  libBase("LB002", "lib_bottom_ankle_beige", "bottom", "#d8c3a5"),
  libBase("LB003", "lib_bottom_bermuda_navy", "bottom", "#2f3e75"),
  libBase("LB004", "lib_bottom_full_gray", "bottom", "#9aa0a6"),
  libBase("LB005", "lib_bottom_ankle_white", "bottom", "#e9ecef"),
  libBase("LB006", "lib_bottom_full_blue", "bottom", "#5b8def"),
  libBase("LB007", "lib_bottom_bermuda_black", "bottom", "#1f232b"),
  libBase("LB008", "lib_bottom_ankle_gray", "bottom", "#a4abb5")
];