(() => {
  "use strict";

  const root = document.documentElement;
  const slides = [...document.querySelectorAll("#deck .slide")];
  const toolbar = document.querySelector(".toolbar");
  const prev = document.querySelector("#prev");
  const next = document.querySelector("#next");
  const counter = document.querySelector("#counter");
  const print = document.querySelector("#print");
  const mobile = matchMedia("(max-width: 768px)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let current = -1;

  function select(index) {
    if (current === index) return;
    slides[current]?.classList.remove("current");
    slides[index].classList.add("current");
    current = index;
    counter.textContent = (index + 1) + " / " + slides.length;
    prev.disabled = index === 0;
    next.disabled = index === slides.length - 1;
  }

  function resize() {
    if (mobile.matches) return;
    const space = window.innerHeight - toolbar.offsetHeight;
    const scale = Math.min(root.clientWidth / 1280, space / 720);
    root.style.setProperty("--scale", String(scale));
  }

  function go(index) {
    if (index < 0 || index >= slides.length) return;
    if (mobile.matches) {
      slides[index].scrollIntoView({ block: "start", behavior: reduced.matches ? "instant" : "smooth" });
    } else {
      select(index);
    }
  }

  // The reading position determines the counter in the continuous mobile layout.
  function readPosition() {
    if (!mobile.matches) return;
    const line = (window.innerHeight - toolbar.offsetHeight) * 0.32;
    const index = slides.findIndex(slide => slide.getBoundingClientRect().bottom > line);
    if (index >= 0) select(index);
  }

  prev.addEventListener("click", () => go(current - 1));
  next.addEventListener("click", () => go(current + 1));
  print.addEventListener("click", () => window.print());
  document.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    // Native Space activation still works on focused toolbar buttons.
    if (event.key === " " && event.target.closest("button")) return;
    const keys = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      " ": current + (event.shiftKey ? -1 : 1),
      Home: 0,
      End: slides.length - 1
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    go(keys[event.key]);
  });

  function fromHash() {
    const index = slides.findIndex(slide => "#" + slide.id === location.hash);
    return Math.max(index, 0);
  }

  toolbar.hidden = false;
  select(fromHash());
  root.classList.add("ready");
  resize();
  if (mobile.matches && current > 0) slides[current].scrollIntoView();
  window.addEventListener("resize", resize);
  window.addEventListener("scroll", readPosition, { passive: true });
  window.addEventListener("hashchange", () => go(fromHash()));
  mobile.addEventListener("change", () => {
    resize();
    if (mobile.matches) slides[current].scrollIntoView();
  });
})();
