// Positions stay relative to the picture when it resizes. Each specimen sets
// its own limits and a second perch for taps and keyboard activation in CSS.
export function makeMovable(button: HTMLButtonElement, onDrag?: (x: number) => void, onDrop?: () => void) {
  const frame = button.parentElement!;
  let startX = 0, startY = 0, dx = 0, dy = 0;
  let dragged = false;

  button.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    const rect = button.getBoundingClientRect();
    startX = event.clientX;
    startY = event.clientY;
    dx = rect.x + rect.width / 2 - startX;
    dy = rect.y + rect.height / 2 - startY;
    dragged = false;
    button.setPointerCapture(event.pointerId);
  });

  button.addEventListener("pointermove", event => {
    if (!button.hasPointerCapture(event.pointerId)) return;
    if (!dragged && Math.hypot(startX - event.clientX, startY - event.clientY) < 5) return;
    dragged = true;
    button.classList.add("dragging", "moved");
    const rect = frame.getBoundingClientRect();
    const x = (event.clientX - rect.x + dx) / rect.width;
    button.style.setProperty("--x", 100 * x + "%");
    button.style.setProperty("--y", 100 * (event.clientY - rect.y + dy) / rect.height + "%");
    onDrag?.(x);
  });

  button.addEventListener("lostpointercapture", () => {
    button.classList.remove("dragging");
    if (dragged) onDrop?.();
  });
  button.addEventListener("click", event => {
    if (dragged && event.detail) return;
    button.style.removeProperty("--x");
    button.style.removeProperty("--y");
    button.classList.toggle("moved");
  });
}
