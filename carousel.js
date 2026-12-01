const workSection = document.querySelector(".work");
const viewport = workSection.querySelector(".work-viewport");
const projectCards = [...workSection.querySelectorAll(".work-card")];
const controls = workSection.querySelector(".work-controls");
const playback = controls.querySelector(".work-toggle");
const prefersLessMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const cardCount = projectCards.length;
let activeIndex = 0;
let autoplay = !prefersLessMotion.matches;
let sectionVisible = false;
let keyboardFocused = false;
let timer;
let touchStart;
let ignoreClickUntil = 0;

function renderCards() {
  const half = Math.floor(cardCount / 2);
  const visibleRadius = window.innerWidth <= 500 ? 1 : 2;
  projectCards.forEach((card, index) => {
    const slot = (index - activeIndex + cardCount + half) % cardCount - half;
    const oldSlot = Number(card.dataset.slot);
    card.classList.toggle("is-resetting", Math.abs(oldSlot - slot) > half);
    card.dataset.slot = slot;
    card.style.setProperty("--slot", slot);
    const offstage = Math.abs(slot) > visibleRadius;
    card.classList.toggle("is-offstage", offstage);
    card.inert = offstage;
    if (slot === 0) card.setAttribute("aria-current", "true");
    else card.removeAttribute("aria-current");
  });
  playback.textContent = autoplay ? "Pause" : "Play";
}

function scheduleAdvance() {
  window.clearTimeout(timer);
  if (autoplay && sectionVisible && !touchStart && !keyboardFocused && !document.hidden) {
    timer = window.setTimeout(() => advance(1), 2100);
  }
}

function advance(step) {
  activeIndex = (activeIndex + step + cardCount) % cardCount;
  renderCards();
  scheduleAdvance();
}

workSection.classList.add("is-carousel");
controls.hidden = false;
renderCards();

for (const button of controls.querySelectorAll("[data-move]")) {
  button.addEventListener("click", () => advance(Number(button.dataset.move)));
}
playback.addEventListener("click", () => {
  autoplay = !autoplay;
  renderCards();
  scheduleAdvance();
});
viewport.addEventListener("focusin", event => {
  keyboardFocused = event.target.matches(":focus-visible");
  scheduleAdvance();
});
viewport.addEventListener("focusout", event => {
  keyboardFocused = Boolean(event.relatedTarget?.matches(".work-card:focus-visible"));
  scheduleAdvance();
});
workSection.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  const wasOnCard = viewport.contains(document.activeElement);
  advance(event.key === "ArrowRight" ? 1 : -1);
  if (wasOnCard) projectCards[activeIndex].focus({preventScroll:true});
});

viewport.addEventListener("touchstart", event => {
  const point = event.touches[0];
  touchStart = {x:point.clientX, y:point.clientY};
  scheduleAdvance();
}, {passive:true});
viewport.addEventListener("touchend", event => {
  if (!touchStart) return;
  const point = event.changedTouches[0];
  const dx = point.clientX - touchStart.x;
  const dy = point.clientY - touchStart.y;
  touchStart = undefined;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)) {
    ignoreClickUntil = Date.now() + 450;
    advance(dx < 0 ? 1 : -1);
  } else {
    scheduleAdvance();
  }
}, {passive:true});
viewport.addEventListener("touchcancel", () => {
  touchStart = undefined;
  scheduleAdvance();
}, {passive:true});
viewport.addEventListener("click", event => {
  if (Date.now() < ignoreClickUntil) event.preventDefault();
}, true);

const viewObserver = new IntersectionObserver(([entry]) => {
  sectionVisible = entry.isIntersecting;
  scheduleAdvance();
}, {threshold:.25});
viewObserver.observe(viewport);

window.addEventListener("resize", renderCards);
document.addEventListener("visibilitychange", scheduleAdvance);
prefersLessMotion.addEventListener("change", () => {
  autoplay = !prefersLessMotion.matches;
  renderCards();
  scheduleAdvance();
});
