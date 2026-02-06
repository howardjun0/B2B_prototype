export const MODEL_OPTIONS = Array.from({ length: 20 }, (_, i) => ({
  value: `model_${String(i + 1).padStart(2, "0")}`,
  label: `Model ${String(i + 1).padStart(2, "0")}`
}));

export const POSE_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: `pose_${String(i + 1).padStart(2, "0")}`,
  label: `Pose ${String(i + 1).padStart(2, "0")}`
}));

export const BG_OPTIONS = Array.from({ length: 10 }, (_, i) => ({
  value: `bg_${String(i + 1).padStart(2, "0")}`,
  label: `Background ${String(i + 1).padStart(2, "0")}`
}));