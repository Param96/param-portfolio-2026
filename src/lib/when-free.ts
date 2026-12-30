/** Runs something nobody is waiting for once the page has loaded and the browser is free. Returns a way to call it off. */
export function whenFree(run: () => void, timeout = 3000): () => void {
  let off = () => {};
  const wait = () => {
    if ("requestIdleCallback" in window) { const id = window.requestIdleCallback(run, { timeout }); off = () => window.cancelIdleCallback(id); }
    else { const id = setTimeout(run, 1500); off = () => clearTimeout(id); }
  };
  if (document.readyState === "complete") wait();
  else { window.addEventListener("load", wait, { once: true }); off = () => window.removeEventListener("load", wait); }
  return () => off();
}
