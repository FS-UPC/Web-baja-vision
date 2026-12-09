/* Baixa visió en xarxa — cerca convencional
   Cerca per paraules a l'índex de continguts validats (el mateix que fa servir l'assistent),
   sense servidor. Ignora majúscules i accents; cada paraula ha d'aparèixer al resultat.
   L'URL conserva la cerca (?q=) perquè es pugui compartir o tornar-hi amb el botó Enrere. */
(function () {
  "use strict";
  var root = document.querySelector("[data-search]");
  if (!root || !window.BVX_INDEX) return;
  var form = root.querySelector("form");
  var input = root.querySelector("#sr-q");
  var status = root.querySelector("#sr-status");
  var list = root.querySelector("#sr-results");

  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9·]+/g, " ").trim();
  }
  var IDX = window.BVX_INDEX.map(function (e) {
    return { e: e, t: " " + norm(e.t) + " ", x: " " + norm(e.x) + " " };
  });

  function score(item, words) {
    var s = 0;
    for (var i = 0; i < words.length; i++) {
      var w = " " + words[i];
      var inT = item.t.indexOf(w) >= 0, inX = item.x.indexOf(w) >= 0;
      if (!inT && !inX) return 0;            // totes les paraules han de ser-hi
      s += inT ? 5 : 1;
      if (item.t.indexOf(w + " ") >= 0) s += 2; // paraula sencera al títol
    }
    if (item.e.u.indexOf("#") < 0) s += 1;   // la pàgina sencera, una mica per davant
    return s;
  }

  function fill(tpl, q, n) { return tpl.replace("{q}", q).replace("{n}", n); }

  function run(q, focus) {
    q = q.trim();
    list.innerHTML = "";
    if (!q) { status.textContent = ""; return; }
    var words = norm(q).split(" ").filter(function (w) { return w.length > 1; });
    var hits = IDX.map(function (it) { return { it: it, s: words.length ? score(it, words) : 0 }; })
      .filter(function (h) { return h.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, 30);
    status.textContent = hits.length === 0 ? fill(root.getAttribute("data-search-none"), q)
      : fill(root.getAttribute(hits.length === 1 ? "data-search-count1" : "data-search-count"), q, hits.length);
    hits.forEach(function (h) {
      var e = h.it.e;
      var li = document.createElement("li");
      li.className = "site-search__item" + (e.z ? " zone-" + e.z : "");
      var a = document.createElement("a");
      a.href = e.u;
      a.textContent = e.t;
      var h3 = document.createElement("h3");
      h3.appendChild(a);
      li.appendChild(h3);
      if (e.t !== e.p) {
        var where = document.createElement("p");
        where.className = "site-search__where";
        where.textContent = e.p;
        li.appendChild(where);
      }
      var p = document.createElement("p");
      p.textContent = e.s;
      li.appendChild(p);
      list.appendChild(li);
    });
    if (focus) status.focus();
  }

  status.setAttribute("tabindex", "-1");
  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var q = input.value;
    try { history.replaceState(null, "", location.pathname + (q.trim() ? "?q=" + encodeURIComponent(q.trim()) : "")); } catch (e) {}
    run(q, true);
  });
  var m = location.search.match(/[?&]q=([^&#]*)/);
  if (m) {
    try { input.value = decodeURIComponent(m[1].replace(/\+/g, " ")); } catch (e) { input.value = m[1]; }
    run(input.value, false);
  }
})();
