// Views: the whole site lives in one document. The address hash (#ppl, #career...)
// picks which view shows, so moving around never loads a new page.
(function () {
  var views = Array.prototype.slice.call(document.querySelectorAll(".view"));
  if (!views.length) return;
  var CERTS = ["spc", "ppl", "ir", "cpl", "me", "cfi", "atp"];
  var navLinks = Array.prototype.slice.call(document.querySelectorAll(".topnav a"));
  var current = null;
  var ENTER = ["enter-fade", "enter-next", "enter-prev"];

  // Entrance animation for the view being shown (styles.css: .view.enter-*).
  // Moving along the certificate route slides forward or back; anything else fades up.
  function animateIn(view, from, to) {
    var a = CERTS.indexOf(from), b = CERTS.indexOf(to);
    var dir = a >= 0 && b >= 0 ? (b > a ? "next" : "prev") : "fade";
    ENTER.forEach(function (c) { view.classList.remove(c); });
    void view.offsetWidth; // restart the animation if the same class is added again
    view.classList.add("enter-" + dir);
  }
  views.forEach(function (v) {
    v.addEventListener("animationend", function (e) {
      if (e.target.parentNode === v) ENTER.forEach(function (c) { v.classList.remove(c); });
    });
  });

  function show(first) {
    var id = (location.hash || "").slice(1) || "home";
    var view = views.filter(function (v) { return v.getAttribute("data-view") === id; })[0];
    if (!view) { id = "home"; view = views[0]; }
    views.forEach(function (v) { v.hidden = v !== view; });
    if (!first && id !== current) animateIn(view, current, id);
    current = id;
    document.title = view.getAttribute("data-title");
    var navKey = CERTS.indexOf(id) >= 0 ? "spc" : id;
    navLinks.forEach(function (a) {
      if (a.getAttribute("href") === "#" + navKey) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    if (!first) window.scrollTo(0, 0);
    document.dispatchEvent(new CustomEvent("viewchange", { detail: id }));
  }
  window.addEventListener("hashchange", function () { show(false); });
  show(true);
})();

(function () {
  // Checklists: per-viewer progress, saved in this browser when storage is available
  var KEY = "pilot-cert-checks";
  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { saved = {}; }
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }

  document.querySelectorAll(".checklist").forEach(function (list) {
    var boxes = Array.prototype.slice.call(list.querySelectorAll(":scope > li input[type=checkbox]"));
    var prog = list.nextElementSibling;
    function update() {
      var n = boxes.filter(function (b) { return b.checked; }).length;
      prog.innerHTML = n === boxes.length ? "<b>All " + n + " complete</b>" : "<b>" + n + "</b> of " + boxes.length + " complete";
    }
    boxes.forEach(function (b) {
      if (saved[b.id]) b.checked = true;
      b.addEventListener("change", function () { saved[b.id] = b.checked; persist(); update(); });
    });
    update();
  });

  // Quiz (only on the quiz page)
  var list = document.getElementById("quiz-list");
  if (!list) return;
  var Q = [
    { q: "What is the minimum age for a Student Pilot Certificate?", o: ["14", "16", "17", "18"], a: 1, e: "You can hold an SPC at 16 and fly solo during training." },
    { q: "How many hours of total flight time does the PPL require?", o: ["20", "40", "100", "250"], a: 1, e: "40 hours total, including at least 10 hours solo." },
    { q: "What score do you need to pass the Private Pilot Knowledge Test?", o: ["60%", "70%", "80%", "90%"], a: 1, e: "70% or higher on 60 scored questions." },
    { q: "What does the Instrument Rating let you do?", o: ["Carry paying passengers", "Fly aircraft with two engines", "Fly in weather that isn't clear and visual", "Teach student pilots"], a: 2, e: "It removes the restriction to fly only in visual weather conditions." },
    { q: "How long must the IFR cross-country flight for the IR be?", o: ["50 nm", "150 nm", "250 nm", "500 nm"], a: 2, e: "At least 250 nm along airways or ATC routing, with an approach at each airport." },
    { q: "Which certificate lets you be paid to fly?", o: ["PPL", "IR", "CPL", "SPC"], a: 2, e: "The Commercial Pilot certificate allows flying for compensation." },
    { q: "Which of these is NOT required for an airplane to count as a TAA?", o: ["Electronic Primary Flight Display", "Two engines", "Electronic Multifunction Display", "Two-axis autopilot"], a: 1, e: "A TAA is about avionics, not engine count." },
    { q: "Which instructor certificate teaches instrument flying?", o: ["CFI", "CFII", "MEI", "ATP"], a: 1, e: "The extra 'I' in CFII stands for Instrument." },
    { q: "How many total flight hours does the ATP require?", o: ["250", "500", "1,000", "1,500"], a: 3, e: "1,500 hours, including 500 cross-country and 100 at night." },
    { q: "Which medical certificate does an ATP need to act as pilot-in-command?", o: ["First class", "Second class", "Third class", "None"], a: 0, e: "First class for PIC; second class is enough for second-in-command." }
  ];
  var scoreEl = document.getElementById("score");
  document.getElementById("total").textContent = Q.length;
  var score = 0;

  function render() {
    score = 0; scoreEl.textContent = "0"; list.innerHTML = "";
    Q.forEach(function (item, i) {
      var card = document.createElement("div");
      card.className = "q";
      card.innerHTML = '<span class="qn">Q' + String(i + 1).padStart(2, "0") + '</span><p class="qt"></p><div class="opts"></div><p class="explain" hidden></p>';
      card.querySelector(".qt").textContent = item.q;
      var opts = card.querySelector(".opts");
      var ex = card.querySelector(".explain");
      item.o.forEach(function (text, j) {
        var b = document.createElement("button");
        b.type = "button"; b.id = "q" + i + "-" + j; b.textContent = text;
        b.addEventListener("click", function () {
          opts.querySelectorAll("button").forEach(function (x) { x.disabled = true; });
          opts.children[item.a].classList.add("right");
          if (j === item.a) { score++; scoreEl.textContent = score; ex.textContent = "Correct. " + item.e; }
          else { b.classList.add("wrong"); ex.textContent = "Not quite. " + item.e; }
          ex.hidden = false;
        });
        opts.appendChild(b);
      });
      list.appendChild(card);
    });
  }
  document.getElementById("reset").addEventListener("click", render);
  render();
})();

// Colleges page: jump buttons scroll to a school without touching the address hash
document.addEventListener("click", function (e) {
  var b = e.target.closest && e.target.closest("[data-jump]");
  if (!b) return;
  var t = document.getElementById(b.getAttribute("data-jump"));
  if (t) t.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
});
