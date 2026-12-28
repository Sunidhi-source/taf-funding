import { promoPending } from "./PromoPopup.jsx";

// Plays the car intro once, then switches to a seamless driving loop.
export function heroFilm() {
  const film = document.querySelector(".hero-film");
  if (!film) return;
  const [intro, loop] = film.querySelectorAll("video");
  // React's innerHTML does not reliably apply the muted attribute, which autoplay needs
  intro.muted = loop.muted = true;
  const still = () => film.classList.add("still");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    still();
    return;
  }
  const startLoop = () =>
    loop.play().then(() => film.classList.add("looping"), still);
  intro.addEventListener("ended", startLoop);
  intro.addEventListener("error", still);
  intro.addEventListener(
    "playing",
    () => {
      // slow network: bring the video back if the picture had taken over
      film.classList.remove("still");
      loop.preload = "auto";
      loop.load();
    },
    { once: true },
  );
  let started = false,
    stall;
  const begin = () => {
    if (started) return;
    started = true;
    clearTimeout(wait);
    intro.play().catch(still);
    // if the video has not moved after a few seconds, show the picture instead
    stall = setTimeout(() => {
      if (intro.currentTime === 0 && !document.hidden) still();
    }, 4000);
  };
  window.addEventListener("taf:promo-closed", begin);
  // smoothness: freeze background effects while the video is on screen,
  // and stop decoding the video once it is scrolled away
  const watch = new IntersectionObserver(([e]) => {
    document.documentElement.classList.toggle("hero-on", e.isIntersecting);
    if (!started) return;
    const v = film.classList.contains("looping") ? loop : intro;
    if (!e.isIntersecting) v.pause();
    else if (!v.ended) v.play().catch(() => {});
  });
  watch.observe(film);
  // if the popup never appears, start anyway
  const wait = setTimeout(
    () => {
      if (!document.querySelector("dialog.promo[open]")) begin();
    },
    promoPending() ? 3000 : 0,
  );
  return () => {
    clearTimeout(wait);
    clearTimeout(stall);
    watch.disconnect();
    document.documentElement.classList.remove("hero-on");
    window.removeEventListener("taf:promo-closed", begin);
    intro.removeEventListener("ended", startLoop);
    intro.removeEventListener("error", still);
  };
}
