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

  /* ----- sort / filter overlay ----- */
  var overlay = document.getElementById("sort-overlay");
  var sortToggle = document.getElementById("sort-toggle");
  if (overlay && sortToggle) {
    var setOpen = function (open) {
      overlay.hidden = !open;
      sortToggle.setAttribute("aria-expanded", String(open));
    };
    sortToggle.addEventListener("click", function () {
      setOpen(overlay.hidden);
    });
    overlay.addEventListener("click", function (e) {
      if (e.target === overlay) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setOpen(false);
    });

    var list = document.getElementById("article-list");
    if (list) {
      var items = Array.prototype.slice.call(list.children);
      var byDate = function (dir) {
        return function (a, b) {
          return dir * a.dataset.date.localeCompare(b.dataset.date);
        };
      };
      var byTitle = function (dir) {
        return function (a, b) {
          return dir * a.dataset.title.localeCompare(b.dataset.title);
        };
      };
      overlay.querySelectorAll("[data-sort]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          var mode = btn.dataset.sort;
          var cmp =
            mode === "oldest" ? byDate(1) :
            mode === "az" ? byTitle(1) :
            mode === "za" ? byTitle(-1) :
            byDate(-1);
          items.slice().sort(cmp).forEach(function (el) {
            list.appendChild(el);
          });
        });
      });

      var from = document.getElementById("filter-from");
      var to = document.getElementById("filter-to");
      var apply = document.getElementById("filter-apply");
      var clear = document.getElementById("filter-clear");
      var filter = function () {
        items.forEach(function (el) {
          var d = el.dataset.date;
          var ok = (!from.value || d >= from.value) && (!to.value || d <= to.value);
          el.hidden = !ok;
        });
      };
      if (apply) apply.addEventListener("click", filter);
      if (clear) clear.addEventListener("click", function () {
        from.value = "";
        to.value = "";
        filter();
      });
    }
  }

  /* ----- code block copy buttons ----- */
  document.querySelectorAll(".codeblock-copy").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var block = btn.closest(".codeblock");
      var pre = block && block.querySelector("pre");
      if (!pre || !navigator.clipboard) return;
      navigator.clipboard.writeText(pre.innerText).then(function () {
        btn.classList.add("is-copied");
        setTimeout(function () {
          btn.classList.remove("is-copied");
        }, 1200);
      });
    });
  });
})();