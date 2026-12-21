(function () {
  "use strict";
  var root = document.documentElement;

  /* ----- keyboard focus modality -----
     see the controls reset in main.css: the focus outline only applies
     while the document is marked as keyboard-navigated */
  var setKbdFocus = function (on) {
    root.classList.toggle("kbd-focus", on);
  };
  window.addEventListener("keydown", function (ev) {
    if (ev.key === "Tab") setKbdFocus(true);
  });
  window.addEventListener("pointerdown", function () {
    setKbdFocus(false);
  }, true);
  window.addEventListener("mousedown", function () {
    setKbdFocus(false);
  }, true);

  /* ----- light / dark toggle (system theme by default) ----- */
  var themeToggle = document.getElementById("theme-toggle");
  if (themeToggle) {
    /* expose the state to assistive tech: pressed = dark mode on */
    themeToggle.setAttribute(
      "aria-pressed",
      String(root.dataset.theme === "dark")
    );
    themeToggle.addEventListener("click", function () {
      var next = root.dataset.theme === "dark" ? "light" : "dark";
      root.dataset.theme = next;
      themeToggle.setAttribute("aria-pressed", String(next === "dark"));
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
    });
  }

  /* ----- screen-reader announcement for copy success -----
     the visual "Copied!" label is hidden from assistive tech via
     visibility, so a dedicated live region announces the result */
  var copyStatus = null;
  var announceCopied = function () {
    if (!copyStatus) {
      copyStatus = document.createElement("div");
      copyStatus.className = "visually-hidden";
      copyStatus.setAttribute("role", "status");
      document.body.appendChild(copyStatus);
    }
    /* clear first so that repeated copies are re-announced */
    copyStatus.textContent = "";
    setTimeout(function () {
      copyStatus.textContent = "Code copied to clipboard";
    }, 100);
  };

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
          announceCopied();
        },
        function (err) {
          console.warn("copy failed", err);
        }
      );
    });
  });

  /* ----- header click feedback -----
     clicking a heading permalink (or the article title) updates the url
     but marks nothing at the spot that was clicked; a solid highlight
     answers the click for half a second (see .is-highlighted in main.css).
     delegated so the clones inside search results light up too. the title
     selector is scoped to its h1 so the other links inside the header —
     the category chips — are not captured and navigate natively */
  /* solid highlight for half a second; applying it again restarts it */
  var applyHighlight = function (el) {
    el.classList.add("is-highlighted");
    clearTimeout(el._highlightTimer);
    el._highlightTimer = setTimeout(function () {
      el.classList.remove("is-highlighted");
    }, 500);
  };
  /* the link marking the current header: the one inside whatever heading
     the current fragment points at (the heading element itself is the
     fallback for fragments whose heading carries no wrapped link), or
     the page's own title when the url carries no fragment — stepping
     back onto a fragment-less entry lands on the title */
  var currentHeaderLink = function () {
    if (!location.hash) {
      return document.querySelector(".article-title a");
    }
    var el = document.getElementById(
      decodeURIComponent(location.hash.slice(1))
    );
    if (!el) return null;
    return el.querySelector("a.heading-link") || el;
  };

  document.addEventListener("click", function (ev) {
    if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey)
      return;
    var link = ev.target.closest(
      ".article-body .heading-link, .article-title h1 a"
    );
    if (!link) return;
    if (link.closest(".article-title")) {
      /* the title links to the page's default url; left to the browser
         that would reload the document and wipe the highlight off, so
         the url is set without reloading and the top of the page
         restored */
      ev.preventDefault();
      history.replaceState(null, "", link.href);
      window.scrollTo(0, 0);
      applyHighlight(link);
      return;
    }
    /* heading links change the fragment, which fires hashchange below —
       that does the highlighting so a click and a back navigation light
       up the same way; a re-click on the already-current fragment
       changes no hash and highlights directly */
    if (location.hash === link.hash) applyHighlight(link);
  });

  /* whichever header the url points at flashes for half a second on
     every kind of navigation, back and forth: popstate and hashchange
     cover history steps within the document, pageshow with persisted
     covers a document restored from the back/forward cache (which
     never re-runs the script, so the other two cannot see it), and the
     navigation timing type covers a step that reloads the document. a
     first visit — navigate or reload — fires none of these and stays
     unmarked */
  var flashCurrentHeader = function () {
    var link = currentHeaderLink();
    if (link) applyHighlight(link);
  };
  window.addEventListener("popstate", flashCurrentHeader);
  window.addEventListener("hashchange", flashCurrentHeader);
  window.addEventListener("pageshow", function (ev) {
    if (ev.persisted) flashCurrentHeader();
  });
  var navigationEntry = performance.getEntriesByType
    ? performance.getEntriesByType("navigation")[0]
    : null;
  if (navigationEntry && navigationEntry.type === "back_forward") {
    flashCurrentHeader();
  }

  /* ----- frame-scheduled layout updates -----
     every scroll/resize-driven recomputation funnels through one
     requestAnimationFrame callback (scheduleFrame): the handlers below
     read layout and write styles, and batching them into a single pass
     per frame keeps the reads from thrashing the writes — a layout read
     issued right after a style write forces a synchronous reflow, which
     is exactly what per-event scroll handlers doing both would trigger.
     the compact-layout measurement is deliberately NOT part of it: the
     banner's wrap boundary depends on the viewport width, not on scroll
     position, so it only recomputes on resize and load — toggling a
     class that changes page layout on every scroll frame would mutate
     the document mid-scroll for no reason (and is the kind of mutation
     that makes real browsers jitter while scrolling) */
  var framePending = false;
  var runFrame = function () {
    framePending = false;
    if (typeof updateScrollbar === "function") updateScrollbar();
    if (typeof updateBanner === "function") updateBanner();
  };
  var scheduleFrame = function () {
    if (framePending) return;
    framePending = true;
    requestAnimationFrame(runFrame);
  };
  window.addEventListener("scroll", scheduleFrame, { passive: true });
  window.addEventListener("resize", scheduleFrame);

  /* the compact-layout measurement: width-driven, so resize and load
     only — see the scheduler above for why scroll is excluded */
  var layoutPending = false;
  var scheduleLayoutMode = function () {
    if (layoutPending) return;
    layoutPending = true;
    requestAnimationFrame(function () {
      layoutPending = false;
      if (typeof updateLayoutMode === "function") updateLayoutMode();
    });
  };
  window.addEventListener("resize", scheduleLayoutMode);
  /* fonts can settle after load and change the wrap boundary */
  window.addEventListener("load", scheduleLayoutMode);
  scheduleLayoutMode();
  scheduleFrame();

  /* ----- custom scrollbar indicator -----
     the native scrollbar is hidden (see main.css) so the geometry never
     depends on system defaults. this drives the fixed indicator from
     layouts/partials/scrollbar.html: shown only while the page overflows
     the viewport, thumb height proportional to the visible fraction and
     position proportional to the scroll progress, draggable via pointer
     events. the last computed geometry is stashed on the node (like the
     copy timer above) so the drag handler doesn't re-measure per move.
     the indicator recomputes through the frame scheduler above. */
  var scrollbar = document.getElementById("scrollbar");
  var scrollbarThumb = document.getElementById("scrollbar-thumb");
  if (scrollbar && scrollbarThumb) {
    var SCROLLBAR_PAD = 4; /* mirrors the 4px padding in main.css */
    var SCROLLBAR_MIN_THUMB = 24;
    var geom = { overflow: 0, track: 0, thumb: 0 };

    var updateScrollbar = function () {
      var doc = document.documentElement;
      var overflow = doc.scrollHeight - window.innerHeight;
      if (overflow <= 0) {
        scrollbar.classList.remove("is-visible");
        return;
      }
      scrollbar.classList.add("is-visible");
      var track = window.innerHeight - SCROLLBAR_PAD * 2;
      var thumb = Math.max(
        track * (window.innerHeight / doc.scrollHeight),
        SCROLLBAR_MIN_THUMB
      );
      var travel = Math.max(track - thumb, 0);
      geom = {
        overflow: overflow,
        track: track,
        thumb: thumb,
      };
      scrollbarThumb.style.height = thumb + "px";
      scrollbarThumb.style.top =
        SCROLLBAR_PAD + (window.scrollY / overflow) * travel + "px";
    };

    var drag = null;
    scrollbarThumb.addEventListener("pointerdown", function (ev) {
      drag = { startY: ev.clientY, scrollTop: window.scrollY };
      scrollbarThumb.setPointerCapture(ev.pointerId);
    });
    scrollbarThumb.addEventListener("pointermove", function (ev) {
      if (!drag || geom.overflow <= 0) return;
      var travel = geom.track - geom.thumb;
      if (travel <= 0) return;
      window.scrollTo(
        0,
        drag.scrollTop + ((ev.clientY - drag.startY) * geom.overflow) / travel
      );
    });
    var endDrag = function () {
      drag = null;
    };
    scrollbarThumb.addEventListener("pointerup", endDrag);
    scrollbarThumb.addEventListener("pointercancel", endDrag);
  }

  /* ----- banner pinned state -----
     hides the sticky banner's top rule once it reaches the viewport top
     (see .banner.is-pinned in main.css). rect.top <= 0 holds in both
     states: while unstuck it is the distance to the flow position.
     the pinned state recomputes through the frame scheduler above. */
  var banner = document.querySelector(".banner");
  if (banner) {
    var updateBanner = function () {
      banner.classList.toggle(
        "is-pinned",
        banner.getBoundingClientRect().top <= 0
      );
    };
  }

  /* ----- compact layout & navigation menu -----
     the small-screen layout is content-driven: as soon as the wide
     banner's entries no longer fit on a single line, main.js marks the
     document with is-compact (see the compact rules in main.css). the
     measurement lifts the class first, since compact hides the very
     entries the boundary depends on, and flags any flex item that sits
     on a second row (top at or past another item's bottom) */
  var bannerEl = document.getElementById("banner");
  if (bannerEl) {
    var menuToggle = document.getElementById("banner-menu-toggle");
    menuToggle.addEventListener("click", function () {
      var open = bannerEl.classList.toggle("is-open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    var updateLayoutMode = function () {
      root.classList.remove("is-compact");
      var rects = [];
      bannerEl
        .querySelectorAll(
          ".banner-nav, .banner-nav > *, .banner-controls, .banner-controls > *"
        )
        .forEach(function (el) {
          rects.push(el.getBoundingClientRect());
        });
      var wrapped = false;
      for (var i = 0; i < rects.length && !wrapped; i++) {
        for (var j = 0; j < rects.length; j++) {
          if (j !== i && rects[j].top >= rects[i].bottom - 1) {
            wrapped = true;
            break;
          }
        }
      }
      root.classList.toggle("is-compact", wrapped);
    };
  }

  /* ----- shared search helpers -----
     Escape clears the bar and its state; the arrow walk rolls the
     selection over at both ends of the list. both search modes use
     them so their keydown handlers only carry their own differences */
  var bindSearchEscape = function (input, clear) {
    input.addEventListener("keydown", function (ev) {
      if (ev.key !== "Escape") return;
      input.value = "";
      clear();
      input.blur();
    });
  };
  var stepSelection = function (key, index, length) {
    var next = key === "ArrowDown" ? index + 1 : index - 1;
    if (next < 0) next = length - 1;
    if (next > length - 1) next = 0;
    return next;
  };

  /* ----- local search -----
     the index is generated at build time (pagefind --site public); its
     runtime is imported lazily on first input so pages that are never
     searched don't pay for it. results reuse the pre-rendered components
     in #search-corpus: pagefind ranks the pages, the corpus supplies
     their markup, and the results replace the page's own content while
     the query lives. the search is context aware: baseof.html stamps the
     page's filters onto the body (articles on the posts page, projects
     on the projects page, the category term on term pages) and hands
     them to pagefind, so ranking never spills across the scope. the
     categories list searches differently: its bar filters the category
     names client-side, without touching the index */
  var searchMode = document.body.getAttribute("data-search-mode") || "pagefind";
  var searchInput = document.getElementById("search-input");
  var searchResults = document.getElementById("search-results");
  var searchCorpus = document.getElementById("search-corpus");
  if (searchInput && searchMode === "names") {
    var termItems = document.querySelectorAll(".term-list > li");
    var termSelected = -1;
    var visibleTerms = function () {
      return Array.prototype.filter.call(
        termItems,
        function (li) {
          return !li.hidden;
        }
      );
    };
    var updateTermSelection = function (index) {
      var visible = visibleTerms();
      termItems.forEach(function (li) {
        li.classList.remove("is-selected");
      });
      termSelected = index;
      if (index >= 0 && visible[index]) {
        visible[index].classList.add("is-selected");
        visible[index].scrollIntoView({ block: "nearest" });
      }
    };
    var filterTerms = function (query) {
      var q = query.trim().toLowerCase();
      termItems.forEach(function (li) {
        li.hidden = q !== "" && li.textContent.toLowerCase().indexOf(q) === -1;
      });
      /* while the names search is active the topmost visible row is
         selected, mirroring the result selection on the other pages */
      updateTermSelection(q === "" || !visibleTerms().length ? -1 : 0);
    };
    searchInput.addEventListener("input", function () {
      filterTerms(searchInput.value);
    });
    bindSearchEscape(searchInput, function () {
      filterTerms("");
    });
    searchInput.addEventListener("keydown", function (ev) {
      /* the selection interaction is a large-screen affordance */
      if (root.classList.contains("is-compact")) return;
      var visible = visibleTerms();
      if (!visible.length) return;
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault();
        var next = stepSelection(ev.key, termSelected, visible.length);
        if (next !== termSelected) updateTermSelection(next);
      } else if (ev.key === "Enter") {
        if (termSelected < 0 || !visible[termSelected]) return;
        var link = visible[termSelected].querySelector("a");
        if (link) window.location.assign(link.href);
      }
    });
  } else if (searchInput && searchResults && searchCorpus) {
    var searchFilters = null;
    try {
      searchFilters = JSON.parse(
        document.body.getAttribute("data-search-filters") || "null"
      );
    } catch (e) {
      searchFilters = null;
    }
    var pagefindModule = null;
    var searchTimer = null;
    var corpusEntries = {};

    searchCorpus.content
      .querySelectorAll("[data-search-url]")
      .forEach(function (entry) {
        corpusEntries[entry.getAttribute("data-search-url")] = entry;
      });

    /* ----- result selection (large screens only) -----
       the topmost result starts out selected; the arrows walk the list
       and Enter opens the selection: an article preview navigates to
       its page, a project opens its website like the component's icon
       does. compact screens skip the whole interaction */
    var selectedIndex = -1;
    var updateSelection = function (index) {
      var entries = searchResults.children;
      for (var i = 0; i < entries.length; i++) {
        entries[i].classList.toggle("is-selected", i === index);
      }
      selectedIndex = index;
      if (index >= 0 && entries[index]) {
        entries[index].scrollIntoView({ block: "nearest" });
      }
    };

    var clearSearch = function () {
      var main = document.querySelector("main");
      if (main) main.classList.remove("is-searching");
      searchResults.textContent = "";
      searchResults.hidden = true;
      selectedIndex = -1;
      scheduleFrame();
    };

    /* render-layer guard: the pagefind filters already scope the query,
       but out-of-scope entries are dropped here too so a foreign result
       can never leak into the list */
    var entryMatches = function (entry) {
      if (!searchFilters) return true;
      if (
        searchFilters.section &&
        entry.getAttribute("data-search-section") !== searchFilters.section
      ) {
        return false;
      }
      if (searchFilters.category) {
        var cats = (entry.getAttribute("data-search-categories") || "").split(
          " "
        );
        if (cats.indexOf(searchFilters.category) === -1) return false;
      }
      return true;
    };

    var runSearch = function (query) {
      pagefindModule
        .search(query, searchFilters || {})
        .then(function (search) {
          return Promise.all(
            search.results.map(function (result) {
              return result.data();
            })
          );
        })
        .then(function (data) {
          var main = document.querySelector("main");
          searchResults.textContent = "";
          data.forEach(function (result) {
            /* result urls carry the site origin; the corpus keys are paths */
            var path = String(result.url).replace(/^https?:\/\/[^/]+/, "");
            var entry = corpusEntries[path];
            if (entry && entryMatches(entry)) {
              searchResults.appendChild(entry.cloneNode(true));
            }
          });
          if (main) main.classList.add("is-searching");
          searchResults.hidden = false;
          /* the topmost result is selected by default */
          updateSelection(searchResults.children.length ? 0 : -1);
          scheduleFrame();
        })
        .catch(function (err) {
          console.warn("search failed", err);
        });
    };

    searchInput.addEventListener("input", function () {
      var query = searchInput.value.trim();
      clearTimeout(searchTimer);
      if (!query) {
        clearSearch();
        return;
      }
      searchTimer = setTimeout(function () {
        if (pagefindModule) {
          runSearch(query);
          return;
        }
        import("/pagefind/pagefind.js")
          .then(function (mod) {
            pagefindModule = mod;
            runSearch(query);
          })
          .catch(function (err) {
            console.warn("search unavailable", err);
          });
      }, 150);
    });

    bindSearchEscape(searchInput, clearSearch);
    searchInput.addEventListener("keydown", function (ev) {
      /* the selection interaction is a large-screen affordance */
      if (root.classList.contains("is-compact")) return;
      var entries = searchResults.children;
      if (!entries.length) return;
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        ev.preventDefault();
        var next = stepSelection(ev.key, selectedIndex, entries.length);
        if (next !== selectedIndex) updateSelection(next);
      } else if (ev.key === "Enter") {
        if (selectedIndex < 0) return;
        var entry = entries[selectedIndex];
        if (entry.getAttribute("data-search-section") === "projects") {
          var link = entry.querySelector("a.project-external");
          if (link) window.open(link.href, "_blank", "noopener");
        } else {
          window.location.assign(entry.getAttribute("data-search-url"));
        }
      }
    });
  }
})();