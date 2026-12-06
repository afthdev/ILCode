(function () {
  try {
    var stored = window.localStorage.getItem("ilcode-theme-v1");
    var pref =
      stored === "light" || stored === "dark" || stored === "system"
        ? stored
        : "system";
    var resolved =
      pref === "system"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : pref;
    document.documentElement.setAttribute("data-theme", resolved);
    document.documentElement.setAttribute("data-theme-preference", pref);
  } catch {
    // Ignore storage or matchMedia access failures in restricted environments.
  }
})();
