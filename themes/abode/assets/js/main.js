(function () {
  "use strict";
  var root = document.documentElement;

  /* ----- light / dark toggle (system theme by default) ----- */
  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
    });
  }

  /* ----- copy button feedback (swap icon + label for a moment) ----- */
  /* the timer lives on the block itself so that copying several blocks in
     quick succession never cancels another block's cleanup */
  var flashCopied = function (block) {
    block.classList.add("is-copied");
    clearTimeout(block._copiedTimer);
    block._copiedTimer = setTimeout(function () {
      block.classList.remove("is-copied");
    }, 1500);
  };

  var copyText = function (text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    /* fallback for non-secure contexts */
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try {
        document.execCommand("copy") ? resolve() : reject(new Error("copy failed"));
      } catch (e) {
        reject(e);
      } finally {
        document.body.removeChild(area);
      }
    });
  };

  document.querySelectorAll(".codeblock-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var block = btn.closest(".codeblock");
      if (!block) return;
      /* with line numbers Chroma renders a second <pre> for the gutter;
         only the code cell carries the language class. its textContent is
         the source verbatim: line spans end in newline text nodes, with no
         stray whitespace between them, so it can be copied as-is. */
      var code = block.querySelector("pre code[class*='language-']");
      if (!code) return;
      copyText(code.textContent).then(
        function () {
          flashCopied(block);
        },
        function (err) {
          console.warn("copy failed", err);
        }
      );
    });
  });
})();