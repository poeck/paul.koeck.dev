/** Keep the value available even in browsers that block clipboard writes. */
export function bindCopy(control: HTMLElement, value: () => string, hint: string) {
  let timer: ReturnType<typeof setTimeout>;
  const status = control.querySelector<HTMLElement>("[role=status]");
  const original = status?.textContent ?? "";
  control.addEventListener("click", async event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const text = value();
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      window.prompt(hint, text);
      return;
    }
    clearTimeout(timer);
    control.classList.add("done");
    if (status) status.textContent = "Copied";
    timer = setTimeout(() => {
      control.classList.remove("done");
      if (status) status.textContent = original;
    }, 1800);
  });
}
