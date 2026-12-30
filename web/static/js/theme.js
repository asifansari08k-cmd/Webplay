/* Zubi Shared Theme Toggle (Light Ivory Paper <-> Theater Dim Mode) */
(function () {
  const STORAGE_KEY = "zubi_dim";

  function applyDim(isDim, btnEl) {
    document.body.classList.toggle("dim-mode", isDim);
    localStorage.setItem(STORAGE_KEY, isDim ? "1" : "0");
    if (btnEl) {
      const label = btnEl.querySelector(".btn-label");
      if (label) {
        label.textContent = isDim ? "Bright" : "Theater";
      } else {
        btnEl.textContent = isDim ? "Bright" : "Theater";
      }
      btnEl.setAttribute("aria-pressed", isDim ? "true" : "false");
    }
  }

  window.ZubiTheme = {
    init(btnId = "dimBtn") {
      const btn = document.getElementById(btnId);
      const initial = localStorage.getItem(STORAGE_KEY) === "1";
      applyDim(initial, btn);
      if (btn) {
        btn.addEventListener("click", () => {
          applyDim(!document.body.classList.contains("dim-mode"), btn);
        });
      }
    },
    setDim(isDim) {
      applyDim(isDim, document.getElementById("dimBtn"));
    },
  };
})();
