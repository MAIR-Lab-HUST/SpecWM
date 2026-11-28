(() => {
  const board = document.querySelector(".compare-board");
  const display = board.querySelector(".compare-display");
  const picker = board.querySelector("#compare-scene");
  const range = board.querySelector("#compare-time");
  const images = [...board.querySelectorAll(".method-view")];
  const note = board.querySelector("#compare-note");
  const output = board.querySelector("#compare-position");
  const message = board.querySelector("#compare-message");
  const strip = board.querySelector("#compare-strip");
  const pdf = board.querySelector("#compare-pdf");
  let active = picker.selectedOptions[0];
  let request = 0;

  const groups = [...picker.querySelectorAll("optgroup")].map(group => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = group.label;
    button.setAttribute("aria-pressed", String(active.parentElement === group));
    button.addEventListener("click", () => {
      picker.value = group.querySelector("option").value;
      selectScene();
    });
    board.querySelector(".case-groups").append(button);
    return {group, button};
  });

  function seek() {
    const n = Number(range.max);
    const i = Number(range.value) - 1;
    board.style.setProperty("--frame-offset", (-100 * i / n) + "%");
    board.style.setProperty("--marker-x", (100 * i) + "%");
    output.textContent = (i + 1) + " / " + n;
    range.setAttribute("aria-valuetext", "Sample " + (i + 1) + " of " + n);
    for (const row of images) {
      row.querySelector("img").alt = row.querySelector("h3").textContent + ", " + active.text + ", sample " + (i + 1);
    }
  }

  async function selectScene() {
    const ticket = ++request;
    const choice = picker.selectedOptions[0];
    message.hidden = true;
    display.setAttribute("aria-busy", "true");
    try {
      // Decode every row before changing the comparison, even on a slow connection.
      const prepared = await Promise.all(images.map(async row => {
        const img = new Image();
        img.src = "comparisons/" + choice.value + "/" + row.dataset.row + ".jpg";
        await img.decode();
        return img;
      }));
      if (ticket !== request) return;
      active = choice;
      const info = active.dataset;
      images.forEach((row, i) => row.querySelector("img").replaceWith(prepared[i]));
      strip.src = prepared[3].src;
      board.style.setProperty("--samples", info.count);
      board.style.setProperty("--ratio", info.ratio);
      range.max = info.count;
      range.value = info.start;
      note.textContent = info.note;
      pdf.href = "assets/" + info.figure + ".pdf";
      groups.forEach(({group, button}) => button.setAttribute("aria-pressed", String(group === active.parentElement)));
      seek();
    } catch {
      if (ticket !== request) return;
      picker.value = active.value;
      const link = document.createElement("a");
      link.href = "assets/" + choice.dataset.figure + ".pdf";
      link.textContent = "Open the annotated figure.";
      message.replaceChildren("The comparison could not load. ", link);
      message.hidden = false;
    } finally {
      if (ticket === request) display.setAttribute("aria-busy", "false");
    }
  }
  picker.addEventListener("change", selectScene);
  range.addEventListener("input", seek);
  function seekAtPointer(event) {
    const rect = range.getBoundingClientRect();
    const n = Number(range.max);
    range.value = Math.max(1, Math.min(n, 1 + Math.floor((event.clientX - rect.left) / rect.width * n)));
    seek();
  }
  range.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    range.focus({preventScroll: true});
    range.setPointerCapture(event.pointerId);
    seekAtPointer(event);
  });
  range.addEventListener("pointermove", event => {
    if (range.hasPointerCapture(event.pointerId)) seekAtPointer(event);
  });
})();

(() => {
  const enabled = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
  const hero = document.querySelector(".hero");
  const gallery = document.querySelector(".contact-sheet");
  let hoverCard = null;
  function clearCard() {
    hoverCard?.classList.remove("is-scrubbing");
    hoverCard = null;
  }
  hero.addEventListener("pointermove", event => {
    if (!enabled.matches || event.pointerType !== "mouse") return;
    const rect = hero.getBoundingClientRect();
    hero.style.setProperty("--glow-x", (event.clientX - rect.left) + "px");
    hero.style.setProperty("--glow-y", (event.clientY - rect.top) + "px");
    hero.classList.add("pointer-active");
  });
  hero.addEventListener("pointerleave", () => hero.classList.remove("pointer-active"));
  gallery.addEventListener("pointermove", event => {
    if (!enabled.matches || event.pointerType !== "mouse") return;
    const card = event.target.closest(".thumb");
    if (hoverCard !== card) clearCard();
    if (!card) return;
    if (!hoverCard) {
      hoverCard = card;
      card.style.setProperty("--peek-image", "url('media/previews/" + card.dataset.scene + ".webp')");
      card.classList.add("is-scrubbing");
    }
    const rect = card.getBoundingClientRect();
    const index = Math.max(0, Math.min(5, Math.floor((event.clientX - rect.left) / rect.width * 6)));
    card.style.setProperty("--peek-x", (index * 20) + "%");
    card.style.setProperty("--peek-progress", ((index + 1) * 100 / 6) + "%");
  });
  gallery.addEventListener("pointerleave", clearCard);
  enabled.addEventListener("change", () => { clearCard(); hero.classList.remove("pointer-active"); });
})();
