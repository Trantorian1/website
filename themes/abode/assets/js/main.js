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
  var copiedTimer = null;
  var flashCopied = function (block) {
    block.classList.add("is-copied");
    clearTimeout(copiedTimer);
    copiedTimer = setTimeout(function () {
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

  /* Chroma wraps each source line in a flex-display <span class="line"> that
     carries a trailing newline, so innerText doubles every break. Rebuild the
     text from the line spans instead, preserving genuine blank lines. */
  var codeText = function (code) {
    var lines = code.querySelectorAll(".line");
    if (!lines.length) return code.textContent;
    return Array.prototype.map
      .call(lines, function (line) {
        return line.textContent.replace(/\n$/, "");
      })
      .join("\n");
  };

  document.querySelectorAll(".codeblock-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var block = btn.closest(".codeblock");
      if (!block) return;
      /* with line numbers Chroma renders a second <pre> for the gutter;
         only copy the code element carrying the language class */
      var code =
        block.querySelector("pre code[class*='language-']") || block.querySelector("pre");
      if (!code) return;
      copyText(codeText(code)).then(function () {
        flashCopied(block);
      });
    });
  });
})();