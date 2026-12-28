import { useEffect, useRef, useState } from "react";

/* To change the poster: replace the file in /public and update these two lines.
   To turn the popup off: remove <PromoPopup/> from HomePage in App.jsx. */
const SRC = "/promo-christmas.webp";
const ALT =
  "Other firms: pay $500, trade, fail, lose $500. The Absel Funding: pay $9, pass, pay the rest, get payout. No drawdown in challenge, own MT5 server, smooth payouts. Same challenge, lower cost.";

/* Lives only in memory: every fresh visit or reload shows the popup again,
   but moving between pages and back to Home does not. */
let seen = false;
let open = false;
// the hero video waits for the popup, so visitors don't miss it
export const promoPending = () => !seen || open;
const done = () => {
  open = false;
  window.dispatchEvent(new Event("taf:promo-closed"));
};

export default function PromoPopup() {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  // wait for the poster to download so an empty box never flashes
  useEffect(() => {
    if (seen) return;
    const img = new Image();
    img.onload = () => setReady(true);
    img.onerror = () => {
      seen = true;
      done();
    };
    img.src = SRC;
    return () => {
      img.onload = null;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    seen = true;
    open = true;
    ref.current.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      open = false;
      document.documentElement.style.overflow = "";
    };
  }, [ready]);

  const close = () => {
    document.documentElement.style.overflow = "";
    setReady(false);
    done();
  };

  const start = () => {
    close();
    window.dispatchEvent(new Event("taf:limitless"));
    // wait for the dialog to be gone, otherwise it restores focus and fights the scroll
    setTimeout(() => document.getElementById("plans")?.scrollIntoView(), 50);
  };

  if (!ready) return null;
  return (
    <dialog
      ref={ref}
      className="promo"
      aria-label="Christmas offer"
      onClose={close}
      onClick={(e) => e.target === ref.current && close()}
    >
      <img src={SRC} alt={ALT} width="1080" height="1350" />
      <button className="promo-x" aria-label="Close" onClick={close} autoFocus>
        ×
      </button>
      {/* invisible hit area over the button drawn in the poster */}
      <button
        className="promo-cta"
        aria-label="Start your challenge"
        onClick={start}
      />
    </dialog>
  );
}
