(() => {
  const player = document.querySelector("#player");
  const screen = document.querySelector("#screen");
  const choices = [...document.querySelectorAll(".thumb")];
  const title = document.querySelector("#scene-name");
  const count = document.querySelector("#scene-count");
  const original = document.querySelector("#original");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const automatic = () => !reducedMotion.matches && !navigator.connection?.saveData;
  let current = 0;
  let firstView = true;

  function start() {
    player.play().catch(() => {
      // Native controls remain available when the browser requires a gesture.
    });
  }

  function select(index, bringIntoView = false) {
    firstView = false;
    choices[current].removeAttribute("aria-current");
    current = (index + choices.length) % choices.length;
    const choice = choices[current];
    const name = choice.querySelector(".thumb-info span").textContent;
    choice.setAttribute("aria-current", "true");
    title.textContent = name;
    count.textContent = String(current + 1).padStart(2, "0") + " / " + choices.length;
    screen.closest(".showcase").style.setProperty("--tint", choice.dataset.tint);
    original.href = "media/original/" + choice.dataset.scene + ".mp4";
    player.poster = choice.querySelector("img").src;
    player.setAttribute("aria-label", "SpecWM video: " + name);
    player.src = choice.href;
    if (bringIntoView && (player.getBoundingClientRect().top < 56 || player.getBoundingClientRect().bottom > window.innerHeight)) {
      screen.scrollIntoView({block: "center", behavior: "instant"});
    }
    start();
  }

  choices.forEach((choice, index) => choice.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    select(index, true);
  }));
  document.querySelector("#prev").addEventListener("click", () => select(current - 1));
  document.querySelector("#next").addEventListener("click", () => select(current + 1));
  player.addEventListener("ended", () => {
    if (automatic() && !document.hidden) select(current + 1);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) player.pause();
  });
  new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      player.pause();
    } else if (firstView && automatic() && !document.hidden) {
      firstView = false;
      start();
    }
  }, {threshold: 0.15}).observe(player);
})();
