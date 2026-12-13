/**
 * Embed support. Add ?embed=1 to hide the page header and footer.
 * The page posts its height to the parent so the host page can size the iframe:
 *   window.addEventListener("message", e => { if (e.data?.type === "tm-mentoring:height") iframe.style.height = e.data.height + "px"; });
 */
export const isEmbed = new URLSearchParams(location.search).has("embed");

export function startHeightReporting() {
  if (window.parent === window) return;
  const send = () =>
    window.parent.postMessage({ type: "tm-mentoring:height", height: document.documentElement.scrollHeight }, "*");
  new ResizeObserver(send).observe(document.body);
  send();
}
