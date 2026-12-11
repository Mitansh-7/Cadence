export function showToast(message, type = "success", duration = 4000) {
  window.dispatchEvent(new CustomEvent("cadence:toast", { detail: { message, type, duration } }))
}
