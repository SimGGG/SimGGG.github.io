// Theme toggle, mobile menu, cite-copy, publication filters (v6). Everything works without JS.
(function () {
  var root = document.documentElement;
  var store = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
                set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };

  // theme
  var btn = document.querySelector(".theme-toggle");
  var mq = window.matchMedia("(prefers-color-scheme: dark)");
  function isDark() { return root.dataset.theme ? root.dataset.theme === "dark" : mq.matches; }
  function syncTheme() { if (btn) btn.setAttribute("aria-label", btn.dataset[isDark() ? "labelLight" : "labelDark"]); }
  if (btn) btn.addEventListener("click", function () { var n = isDark() ? "light" : "dark"; root.dataset.theme = n; store.set("theme", n); syncTheme(); });
  if (mq.addEventListener) mq.addEventListener("change", syncTheme);
  syncTheme();
  document.querySelectorAll(".lang a[data-lang]").forEach(function (a) { a.addEventListener("click", function () { store.set("lang", a.dataset.lang); }); });

  // mobile menu
  var menuBtn = document.querySelector(".menu-toggle"), nav = document.getElementById("main-nav");
  if (menuBtn && nav) {
    var setMenu = function (open) {
      nav.classList.toggle("open", open); document.body.classList.toggle("menu-open", open);
      menuBtn.setAttribute("aria-expanded", String(open));
      menuBtn.setAttribute("aria-label", menuBtn.dataset[open ? "labelClose" : "labelOpen"]);
    };
    menuBtn.addEventListener("click", function () { setMenu(!nav.classList.contains("open")); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); } });
    window.matchMedia("(min-width: 761px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });
  }

  // toast + cite
  var toast = document.querySelector(".toast"), timer;
  function showToast(m) { if (!toast) return; toast.textContent = m; toast.hidden = false; clearTimeout(timer); timer = setTimeout(function () { toast.hidden = true; }, 2000); }
  document.querySelectorAll(".cite").forEach(function (b) {
    b.addEventListener("click", function () {
      var t = b.dataset.cite, done = function () { showToast(b.dataset.done); };
      var fallback = function () {
        var ta = document.createElement("textarea"); ta.value = t; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); done(); } catch (e) {} document.body.removeChild(ta);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, fallback); else fallback();
    });
  });

  // publications: type tabs + theme select, state in ?type=&theme=
  var filters = document.querySelector(".filters");
  if (!filters) return;
  var tabs = [].slice.call(filters.querySelectorAll(".tabs a"));
  var sel = filters.querySelector("select[data-filter=theme]");
  var count = filters.querySelector(".count");
  var entries = [].slice.call(document.querySelectorAll(".pub-groups .bib li"));
  var groups = [].slice.call(document.querySelectorAll(".ygroup"));
  var empty = document.querySelector(".empty");
  var q = new URLSearchParams(location.search);
  var state = { type: q.get("type") || "", theme: q.get("theme") || "" };
  function apply(push) {
    var n = 0;
    tabs.forEach(function (a) { if (a.dataset.type === state.type) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); });
    sel.value = state.theme;
    entries.forEach(function (li) {
      var ok = (!state.type || li.dataset.type === state.type) && (!state.theme || (" " + li.dataset.themes + " ").indexOf(" " + state.theme + " ") >= 0);
      li.hidden = !ok; if (ok) n++;
    });
    groups.forEach(function (g) { g.hidden = !g.querySelector("li:not([hidden])"); });
    count.textContent = count.dataset.template.replace("{n}", n);
    if (empty) empty.hidden = n > 0;
    if (push) {
      var p = new URLSearchParams(); if (state.type) p.set("type", state.type); if (state.theme) p.set("theme", state.theme);
      var s = p.toString(); history.replaceState(null, "", location.pathname + (s ? "?" + s : ""));
    }
  }
  tabs.forEach(function (a) { a.addEventListener("click", function (e) { e.preventDefault(); state.type = a.dataset.type; apply(true); }); });
  sel.addEventListener("change", function () { state.theme = sel.value; apply(true); });
  document.querySelectorAll(".freset").forEach(function (b) { b.addEventListener("click", function () { state = { type: "", theme: "" }; apply(true); }); });
  apply(false);
})();
