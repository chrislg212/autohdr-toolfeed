// The two views share one static entry point, including in a downloaded kit.
(() => {
  // Old sample links (?sample=1#/...) open the same tool page as every other link.
  const url = new URL(location.href);
  if (url.searchParams.has("sample") || url.searchParams.has("example")) {
    url.searchParams.delete("sample");
    url.searchParams.delete("example");
    history.replaceState(history.state, "", url);
  }
  // Direct opens of the extracted kit should match the guided preview.
  if (!location.hash && !location.search) history.replaceState(null, "", "#/home");
  const view = () => (/^#\/feed(?:[/?]|$)/.test(location.hash) ? "community" : "editor");
  const current = view();
  window.addEventListener("hashchange", () => {
    if (view() !== current) location.reload();
  });
  window.KIT = {};
  for (const file of ["editor-base.css", current + ".css"]) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = file;
    document.head.append(link);
  }
  // Home opens on this pair; asking for it now lets the light set off sooner.
  if (/^#\/home\b/.test(location.hash)) for (const name of ["before", "bright-after"]) {
    const link = document.createElement("link");
    link.rel = "preload";
    link.as = "image";
    link.href = `assets/images/models/raw-to-edit-cards/editorial-card-${name}.jpg`;
    document.head.append(link);
  }
  const scripts = current === "editor" ? ["data.js", "editor.js"] :
    ["data.js", "examples.js", "community.js"];
  for (const file of scripts) {
    const script = document.createElement("script");
    script.async = false;
    script.src = file;
    document.head.append(script);
  }
})();
