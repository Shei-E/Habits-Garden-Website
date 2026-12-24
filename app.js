// Habits Garden — all-JavaScript build (a COPY for the rewrite experiment).
// The live site and the real repo are untouched; this folder is standalone.
// Built from habits-garden-repo @ 16f6668759d5eaddd689f7b2aea03c76881e606e
// by build-copy.py. See REWRITE_NOTES.md.
//
// Order inside this file mirrors the original page:
//   1. the stylesheet, injected as a <style> element,
//   2. the page markup, built into the body,
//   3. the game logic, which runs only after that markup exists
//      (it looks elements up by id, exactly as the original inline
//      script did after the parsed markup).
// The Firebase bridge loads separately as a module (deferred, like the
// original) and the game still tolerates its absence via window.hgCloud.

// ---------- 1. Stylesheet ----------
// The exact text of styles.css, held in a string and injected into the
// head when this script runs. styles.css contains no backtick, ${ or
// backslash, so a template literal holds it byte-for-byte.
const HG_STYLESHEET = `/* Habits Garden — Home Screen (Figma node 1:14). The 256x144 stage
   is scaled by --scale to fit the window exactly (see fitStage). */

:root {
  --bg: #e1bf89;
  /* Default only, for the first paint before the fit code runs:
     fitStage() in index.html replaces this with the scale that
     fits the actual window (1600 × 900 at 6.25). */
  --scale: 6.25;

  --stage-w: calc(256px * var(--scale));
  --stage-h: calc(144px * var(--scale));

  /* column x-positions (Home Screen 2 / Figma node 184:110: 67 / 96.94 / 127.17 / 157) */
  --col-1: calc(67px * var(--scale));
  --col-2: calc(96.94px * var(--scale));
  --col-3: calc(127.17px * var(--scale));
  --col-4: calc(157px * var(--scale));
  --row-top: calc(21px * var(--scale));
  --row-bottom: calc(81px * var(--scale));
}

*,
*::before,
*::after {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
  height: 100%;
  background: var(--bg);
}

/* The page is exactly one screen: its height is the viewport's
   height and overflow is hidden, so it can never scroll. The
   garden's size itself comes from --scale, which the fit code in
   index.html sets from the real window size (see fitStage). */
body {
  display: grid;
  place-items: center;
  background: var(--bg);
  height: 100vh;
  height: 100dvh;
  overflow: hidden;
}

.home-screen {
  position: relative;
  width: var(--stage-w);
  height: var(--stage-h);
  overflow: hidden;
  background: var(--bg);
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  flex-shrink: 0;
}

.home-screen img {
  display: block;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shelf {
  position: absolute;
  left: 0;
  top: 0;
  width: var(--stage-w);
  height: var(--stage-h);
  object-fit: cover;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* Pots */
.pot {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/pot-template.png");
  background-position: bottom center;
  background-size: contain;
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  /* Left/top animate to the resolved spot on drop; disabled while dragging. */
  transition: left 0.18s ease, top 0.18s ease;
}

.pot.pot--white {
  background-image: url("assets/pot-white.png");
}

.pot.pot--blue {
  background-image: url("assets/pot-blue.png");
}

.pot.pot--yellow {
  background-image: url("assets/pot-yellow.png");
}

.pot.pot--orange {
  background-image: url("assets/pot-orange.png");
}

.pot.pot--grey {
  background-image: url("assets/pot-grey.png");
}

.pot.pot--white-smallest {
  background-image: url("assets/pot-smallest-white.png");
}

.pot.pot--orange-smallest {
  background-image: url("assets/pot-smallest-orange.png");
}

.pot.pot--yellow-smallest {
  background-image: url("assets/pot-smallest-yellow.png");
}

.pot.pot--blue-smallest {
  background-image: url("assets/pot-smallest-blue.png");
}

.pot.pot--grey-smallest {
  background-image: url("assets/pot-smallest-grey.png");
}

.pot.pot--orange-smaller {
  background-image: url("assets/pot-smaller-orange.png");
}

.pot.pot--white-smaller {
  background-image: url("assets/pot-smaller-white.png");
}

.pot.pot--blue-smaller {
  background-image: url("assets/pot-smaller-blue.png");
}

.pot.pot--yellow-smaller {
  background-image: url("assets/pot-smaller-yellow.png");
}

.pot.pot--grey-smaller {
  background-image: url("assets/pot-smaller-grey.png");
}

/* Drag-and-drop pots: Pointer Events drive the move (see index.html),
   so touch must not scroll and text must not select mid-drag. */
.pot {
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.pot.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}

/* The blocked-drop outline hugs the visible pot sprite, not the
   32-unit button, so it shows the pot's real footprint. The sprite
   sits at the bottom centre of the button: clay 16x13 (left 8),
   white/blue/yellow/orange/grey 12x11 (left 10), the smaller pots
   10x9 (left 11), the smallest pots 8x7 (left 12). */
.pot.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: calc(8px * var(--scale));
  width: calc(16px * var(--scale));
  height: calc(13px * var(--scale));
  outline: 2px dashed #e05656;
}

.pot.pot--white.is-dragging.is-blocked::after,
.pot.pot--blue.is-dragging.is-blocked::after,
.pot.pot--yellow.is-dragging.is-blocked::after,
.pot.pot--orange.is-dragging.is-blocked::after,
.pot.pot--grey.is-dragging.is-blocked::after {
  left: calc(10px * var(--scale));
  width: calc(12px * var(--scale));
  height: calc(11px * var(--scale));
}

.pot.pot--orange-smaller.is-dragging.is-blocked::after,
.pot.pot--white-smaller.is-dragging.is-blocked::after,
.pot.pot--blue-smaller.is-dragging.is-blocked::after,
.pot.pot--yellow-smaller.is-dragging.is-blocked::after,
.pot.pot--grey-smaller.is-dragging.is-blocked::after {
  left: calc(11px * var(--scale));
  width: calc(10px * var(--scale));
  height: calc(9px * var(--scale));
}

.pot.pot--white-smallest.is-dragging.is-blocked::after,
.pot.pot--orange-smallest.is-dragging.is-blocked::after,
.pot.pot--yellow-smallest.is-dragging.is-blocked::after,
.pot.pot--blue-smallest.is-dragging.is-blocked::after,
.pot.pot--grey-smallest.is-dragging.is-blocked::after {
  left: calc(12px * var(--scale));
  width: calc(8px * var(--scale));
  height: calc(7px * var(--scale));
}

.pot:focus-visible {
  outline: 2px dashed #000;
  outline-offset: 2px;
}

.pot--top {
  top: var(--row-top);
}

.pot--bottom {
  top: var(--row-bottom);
}

.pot--c1,
.pot--h1 {
  left: var(--col-1);
}

.pot--c2,
.pot--h2 {
  left: var(--col-2);
}

.pot--c3,
.pot--h3 {
  left: var(--col-3);
}

.pot--c4,
.pot--h4 {
  left: var(--col-4);
}

/* Plant slots (48 × 32, sit above the bottom-row pots) */
.plant {
  position: absolute;
  top: calc(68px * var(--scale));
  width: calc(32px * var(--scale));
  height: calc(48px * var(--scale));
  pointer-events: none;
  background-size: contain;
  background-repeat: no-repeat;
  background-position: bottom center;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.plant--daisy {
  left: calc(35px * var(--scale));
}

.plant--peace-lily {
  left: calc(189px * var(--scale));
}

/* Hint */
.hint {
  position: absolute;
  left: calc(54.68px * var(--scale));
  /* 23px, not 21px: nudged 2 units down — the glyphs sit high in their
     box, so the visible gap to the arrow read ~23px. */
  top: calc(23px * var(--scale));
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: normal;
  color: #000;
  white-space: nowrap;
  pointer-events: none;
  animation: hint-bob 2s steps(1) infinite;
}

.hint-arrow {
  position: absolute;
  left: calc(79.18px * var(--scale));
  top: calc(29px * var(--scale));
  width: calc(9px * var(--scale));
  height: calc(9px * var(--scale));
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* Currency pill: top right corner of the SCREEN, showing today's
   dew drop count in the blank half of the sprite, next to its coin
   and x. The sprite is a 48x32 canvas shown at x0.75 (36x24). Its
   ink (44x16, 2 units of clear canvas on the right = 1.5 at this
   scale) sits 5 units in from the screen's right edge via a 3.5
   right offset (flush would be -1.5; Shusuke asked for 5 left).
   The pill is position:fixed — anchored to the window's
   top-right corner, not the stage's — so on a screen wider or
   taller than the 16:9 garden it hugs the real corner instead of
   floating in from the edge with the letterboxed stage. (On a
   16:9 screen the two corners coincide, so nothing moves there.)
   Both pills' tops were nudged 5 units up at Shusuke's request
   (pill -1, add-pot 13; were 4/18), so the pill's element starts
   1 unit above the window top and its ink sits 4.25 units down.
   Clicking opens the dew drops info card; hovering grows the pill
   a touch (like the add-a-pot button) to show it is clickable.
   Like the add-a-pot button and the sign-in text below it, the
   pill stays hidden until the intro hint flow finishes, then all
   three fade in together. */
.ui-currency {
  position: fixed;
  top: calc(-1px * var(--scale));
  right: calc(3.5px * var(--scale));
  width: calc(36px * var(--scale));
  height: calc(24px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.15s ease;
}

.ui-currency.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.ui-currency:hover {
  transform: scale(1.1);
}

.ui-currency-img {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* The day's dew drop count, centred on the pill's ink, right-aligned
   into its blank right half. */
.ui-currency-count {
  position: absolute;
  top: calc(11.25px * var(--scale));
  right: calc(4px * var(--scale));
  transform: translateY(-50%);
  font-family: "Tiny5", monospace;
  font-size: calc(8px * var(--scale));
  line-height: 1;
  color: #000;
  pointer-events: none;
}

/* While a dead plant's −5 is part of today's total, the count
   wears the penalty colour. */
.ui-currency-count.is-penalty {
  color: #465456;
}

/* Shop button: his ui-shop-pill sprite — a 17x17
   potted-sprout icon — at x0.75 like the pills (the
   currency and account pills are 48-wide artwork shown
   at 36), so 12.75 units. It REPLACED the add-a-pot
   button (at his word): it sits where that button sat,
   below the currency pill — top 17 (the old button's
   top, lowered 10 then raised 6 at his word) and its right side aligned with
   the old button's visible right edge: the sprite's
   ink is flush with the element's right edge, so a
   right offset of 5 puts the ink on the same line as
   the currency pill's ink, 5 units in from the
   screen's right edge. (The add-a-bin button is gone
   too — pots and bins are got from the shop now.)
   Hidden until the intro hint flow finishes, like the
   rest of the corner stack. */
.ui-shop {
  position: fixed;
  top: calc(17px * var(--scale));
  right: calc(5px * var(--scale));
  width: calc(18.75px * var(--scale));
  height: calc(12.75px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s ease, transform 0.15s ease;
}

.ui-shop-img {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.ui-shop.is-visible {
  opacity: 1;
  pointer-events: auto;
}

.ui-shop:hover {
  transform: scale(1.1);
}



/* Account pill: top left of the SCREEN, mirroring the currency
   pill at the top right — same element top (-1), and its ink sits
   the same 5 units in from its screen edge and 4.25 units down
   (the sprite is a 28x32 canvas shown at x0.75 like the add-pot
   button; its 16x15 ink starts 7,7 in the canvas, i.e. 5.25
   units into the element, so the element's left is -0.25).
   Unlike the rest of the corner UI, the pill is visible from the
   start. Clicking it opens the sign-in page; hovering grows it a
   touch, like the other pills. */
.ui-account {
  position: fixed;
  top: calc(-1px * var(--scale));
  left: calc(-0.25px * var(--scale));
  width: calc(21px * var(--scale));
  height: calc(24px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.ui-account:hover {
  transform: scale(1.1);
}

.ui-account-img {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* Sign-in text: beside the account pill, inside a slot clipped
   at the pill's ink right edge (17 units), so the text can
   scroll out of the pill and back into it. The text rests 2
   units right of the pill's ink. It starts parked inside the
   pill (translated left past the slot's edge, so the clip hides
   it); when the intro hint flow finishes it scrolls left to
   right into place, together with the pills appearing. Once
   signed in, the "signed in as …" text scrolls right to left
   back into the pill after 3 seconds (the accounts code adds
   .is-out on a timer) and stays there. The scroll speed is
   constant — a linear transition, no easing — at x0.75 of the
   first try (0.8s across the text's width; Shusuke's requests).
   Clicking the text opens the sign-in page; while signed in,
   the text shows the account instead. */
.ui-signin-slot {
  position: fixed;
  left: calc(17px * var(--scale));
  /* The text is centred on the pill: the pill's ink centre is at
     4.25 + 11.25/2 = 9.875 units, the text's glyphs are ~6.06
     tall starting ~0.45 below the element's top, so the element
     sits at 9.875 - 6.06/2 - 0.45 = 6.4. */
  top: calc(6.4px * var(--scale));
  overflow: hidden;
}

.ui-signin {
  display: block;
  margin-left: calc(2px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  white-space: nowrap;
  cursor: pointer;
  opacity: 0;
  pointer-events: none;
  transform: translateX(calc(-100% - 2px * var(--scale)));
  transition: transform 0.8s linear, opacity 0.2s ease;
}

.ui-signin.is-visible {
  opacity: 1;
  pointer-events: auto;
  transform: translateX(0);
}

.ui-signin:hover {
  text-decoration: underline;
}

.ui-signin.is-out {
  transform: translateX(calc(-100% - 2px * var(--scale)));
  pointer-events: none;
}

/* Drag-to-delete marker: floats above the dragged pot's starting
   spot for the length of a drag; dropping the pot on it deletes the
   pot. The sprite is a 55x55 canvas with a centred 25x25 X, shown
   at 13.2x13.2 so the visible X is 6x6. JS sets left/top per drag.
   Sits above the dragged pot (z-index 50), below the modals. */
.drag-delete-x {
  position: absolute;
  width: calc(13.2px * var(--scale));
  height: calc(13.2px * var(--scale));
  background: url("assets/ui-tiny-x.png") center / contain no-repeat;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.2s ease, transform 0.1s ease;
  z-index: 60;
}

.drag-delete-x.is-visible {
  opacity: 1;
}

.drag-delete-x.is-armed {
  transform: scale(1.3);
  filter: drop-shadow(0 0 3px rgba(224, 86, 86, 0.9));
}

/* Dew Drops info card: opened from the currency pill. Built on the
   Add Plant modal's panel background (ui-plant-1) and geometry,
   with the same rise/fall animations. */
.dd-modal {
  position: absolute;
  inset: 0;
  z-index: 100;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(10px);
}

.dd-modal.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
  animation: ap-rise-fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.dd-modal.is-closing,
.dd-modal.is-closing * {
  pointer-events: none !important;
}

.dd-modal.is-closing {
  visibility: visible;
  animation: ap-fall-fade-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.dd-container {
  position: absolute;
  inset: 0;
}

.dd-panel {
  position: absolute;
  left: calc(10px * var(--scale));
  top: calc(10px * var(--scale));
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  object-fit: cover;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.dd-title {
  position: absolute;
  left: calc(21px * var(--scale));
  top: calc(17px * var(--scale));
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(10px * var(--scale));
  line-height: normal;
  white-space: nowrap;
  color: #000;
  z-index: 2;
}

.dd-close {
  position: absolute;
  left: calc(var(--stage-w) * 0.8 + 23.42px * var(--scale));
  top: calc(16.53px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  padding: 0;
  border: 0;
  background: url("assets/ui-tiny-x.png") center / contain no-repeat;
  cursor: pointer;
  z-index: 2;
}

.dd-body {
  position: absolute;
  left: calc(21px * var(--scale));
  top: calc(34px * var(--scale));
  width: calc(214px * var(--scale));
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1.25;
  color: #000;
  z-index: 2;
}

.dd-line {
  display: flex;
  align-items: flex-start;
  gap: calc(2px * var(--scale));
  margin: 0 0 calc(2.5px * var(--scale));
}

/* The drop1 sprite is a 4x4 drop in a 16x16 canvas, so the box is
   drawn 14 units wide for a ~3.5-unit visible drop. */
.dd-bullet {
  flex: none;
  width: calc(14px * var(--scale));
  height: calc(14px * var(--scale));
  margin-top: calc(-3.5px * var(--scale));
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* Dew collection: the drop icon hovering over a plant that has
   drops waiting, the little drops scattered on it, the drop(s)
   that fly to the currency pill when collected, and the pill's
   pop when they land. The icon's visible drop is ~1/4 of its
   box (4x4 ink in a 16x16 canvas), so the box is 16 units for a
   ~4-unit drop; the scatter drops are single pixels in 16x16
   canvases and are sized per-drop from JS (16x the dot size). */
.dew-icon {
  position: absolute;
  left: 50%;
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  cursor: pointer;
  z-index: 5;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  animation: dew-bob 2.2s ease-in-out infinite;
}

@keyframes dew-bob {
  0%,
  100% {
    transform: translate(-50%, 0);
  }

  50% {
    transform: translate(-50%, calc(-1.5px * var(--scale)));
  }
}

.dew-effect {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
}

.dew-drop {
  position: absolute;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  animation-name: dew-pulse;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
}

@keyframes dew-pulse {
  from {
    transform: scale(0.8);
  }

  to {
    transform: scale(1.2);
  }
}

/* The "grows tomorrow" hint (see renderGrowHint): five
   sparkle1 dots on and around a bud on the day before its
   next counting watering will grow it, each swelling from
   size 0 and shrinking back to 0 at its own pace. */
.grow-hint {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  animation: grow-hint-in 0.6s ease-out both;
}

@keyframes grow-hint-in {
  from {
    opacity: 0;
  }

  to {
    opacity: 1;
  }
}

.grow-sparkle {
  position: absolute;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  /* Grow and shrink around the dot itself: sparkle1's one
     ink pixel sits at (16.5, 15.5) of its 32x32 canvas,
     not the box's exact centre. */
  transform-origin: 51.5625% 48.4375%;
  animation-name: grow-sparkle-pulse;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
}

@keyframes grow-sparkle-pulse {
  0% {
    transform: translate(0, 0) scale(0);
  }

  25% {
    transform: translate(var(--sway, 0px), calc(var(--fall, 0px) * 0.25)) scale(0.71);
  }

  50% {
    transform: translate(0, calc(var(--fall, 0px) / 2)) scale(1);
  }

  75% {
    transform: translate(calc(var(--sway, 0px) * -1), calc(var(--fall, 0px) * 0.75)) scale(0.71);
  }

  100% {
    transform: translate(0, var(--fall, 0px)) scale(0);
  }
}

.dew-flyer {
  position: fixed;
  pointer-events: none;
  z-index: 200;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* Delete-plant burst drops pulse like the dew scatter's
   mist drops (.dew-drop / dew-pulse above); the outward
   drift and fade are WAAPI animations added on top
   (composite: 'add'), exactly as animateDewScatterOut. */
.delete-drop-burst {
  animation-name: dew-pulse;
  animation-timing-function: ease-in-out;
  animation-iteration-count: infinite;
  animation-direction: alternate;
}

.ui-currency.is-pop {
  animation: dew-pill-pop 0.35s ease;
}

@keyframes dew-pill-pop {
  40% {
    transform: scale(1.22);
  }
}

/* Sign In page: opened from the sign-in text at the top centre.
   Same panel, geometry and animations as the Dew Drops card. */
.si-modal {
  position: absolute;
  inset: 0;
  z-index: 100;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(10px);
}

.si-modal.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
  animation: ap-rise-fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.si-modal.is-closing,
.si-modal.is-closing * {
  pointer-events: none !important;
}

.si-modal.is-closing {
  visibility: visible;
  animation: ap-fall-fade-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.si-container {
  position: absolute;
  inset: 0;
}

.si-panel {
  position: absolute;
  left: calc(10px * var(--scale));
  top: calc(10px * var(--scale));
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  object-fit: cover;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.si-title {
  position: absolute;
  left: calc(21px * var(--scale));
  top: calc(17px * var(--scale));
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(10px * var(--scale));
  line-height: normal;
  white-space: nowrap;
  color: #000;
  z-index: 2;
}

.si-close {
  position: absolute;
  left: calc(var(--stage-w) * 0.8 + 23.42px * var(--scale));
  top: calc(16.53px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  padding: 0;
  border: 0;
  background: url("assets/ui-tiny-x.png") center / contain no-repeat;
  cursor: pointer;
  z-index: 2;
}

.si-form,
.si-account {
  position: absolute;
  left: calc(21px * var(--scale));
  top: calc(34px * var(--scale));
  width: calc(214px * var(--scale));
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1.45;
  color: #000;
  z-index: 2;
}

/* The sign-out button sits in the flow, directly under the
   "your plants are saved to your account." line, with its
   left edge aligned with the text (the same 6.3-unit indent
   as the Google button). */
.si-account .si-btn {
  margin-left: calc(6.3px * var(--scale));
}

.si-form[hidden],
.si-account[hidden] {
  display: none;
}

/* The Google button sits in the flow under the "Already have
   a garden?" line, 2 units below it and with its left edge
   aligned with the text (the body lines are indented by the
   2-character tab, 6.3 units). */
#si-google {
  margin-top: calc(2px * var(--scale));
  margin-left: calc(6.3px * var(--scale));
}

.si-status {
  height: calc(10px * var(--scale));
  margin: calc(4px * var(--scale)) 0;
  /* Aligned with the body text and the button: the same
     6.3-unit indent. */
  margin-left: calc(6.3px * var(--scale));
  color: #000;
}

.si-status.is-error {
  color: #e05656;
}

.si-btn {
  padding: calc(2px * var(--scale)) calc(8px * var(--scale));
  border: calc(1px * var(--scale)) solid rgba(0, 0, 0, 0.4);
  background: rgba(255, 255, 255, 0.4);
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  color: #000;
  cursor: pointer;
}

.si-btn + .si-btn {
  margin-left: calc(6px * var(--scale));
}

.si-line {
  margin: 0 0 calc(5px * var(--scale));
  /* A tab space before the body text (2 characters wide). */
  text-indent: calc(6.3px * var(--scale));
}

/* "your plants are saved to your account." sits 6 units higher,
   a size smaller, in the tiny X's brown. */
.si-line--saved {
  margin-top: calc(-6px * var(--scale));
  font-size: calc(6px * var(--scale));
  color: #bda499;
}

/* ---------- The shop ----------
   Shusuke's Figma design (frames Shop-Pots / Shop-Pots 2 /
   Shop-Bins / Shop-Misc / Shop-Info): the standard panel with
   three tab icons at the top left, the shop logo centred, the
   currency pill showing through at the top right (see the
   .shop-open rule above), items standing on little planks in
   a 3x3 grid with their price underneath, page arrows at the
   sides (shown only when a page exists that way), and an
   info view with the item framed, its price, a description
   and a back link. Children sit in STAGE coordinates (the
   container covers the whole stage, the panel at 10,10). */
.shop-modal {
  position: absolute;
  inset: 0;
  z-index: 100;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(10px);
}

.shop-modal.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
  animation: ap-rise-fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.shop-modal.is-closing,
.shop-modal.is-closing * {
  pointer-events: none !important;
}

.shop-modal.is-closing {
  visibility: visible;
  animation: ap-fall-fade-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.shop-container {
  position: absolute;
  inset: 0;
}

.shop-panel {
  position: absolute;
  left: calc(10px * var(--scale));
  top: calc(10px * var(--scale));
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  object-fit: cover;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-logo {
  position: absolute;
  left: calc(88.5px * var(--scale));
  top: calc(14.03px * var(--scale));
  width: calc(79px * var(--scale));
  height: calc(26px * var(--scale));
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-tab {
  position: absolute;
  top: calc(15.35px * var(--scale));
  width: calc(17px * var(--scale));
  height: calc(17px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  transition: transform 0.15s ease;
}

/* Hovering grows a tab a touch, like the currency pill. */
.shop-tab:hover {
  transform: scale(1.1);
}

.shop-tab img {
  display: block;
  width: 100%;
  height: 100%;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

#shop-tab-pot {
  left: calc(25.22px * var(--scale));
}

#shop-tab-bin {
  left: calc(46.16px * var(--scale));
}

#shop-tab-misc {
  left: calc(67.11px * var(--scale));
}

.shop-close {
  position: absolute;
  left: calc(227.85px * var(--scale));
  top: calc(16.53px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  padding: 0;
  border: 0;
  background: url("assets/ui-tiny-x.png") center / contain no-repeat;
  cursor: pointer;
  z-index: 2;
}

.shop-grid,
.shop-info {
  position: absolute;
  inset: 0;
  /* The layers themselves take no clicks: they cover the
     whole panel, and the tabs and close button sit UNDER
     them in the markup — only their interactive children
     (the items, the back link) catch the pointer, so the
     chrome stays clickable. */
  pointer-events: none;
}

.shop-plank {
  position: absolute;
  width: calc(36px * var(--scale));
  height: calc(5px * var(--scale));
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-item {
  position: absolute;
  width: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  pointer-events: auto;
}

.shop-item img {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-price {
  position: absolute;
  z-index: 1; /* price text over the item icon */
  width: calc(36px * var(--scale));
  font-family: "Tiny5", monospace;
  color: #000;
  text-align: center;
  pointer-events: none;
}

.shop-price img {
  display: inline-block;
  width: calc(6px * var(--scale));
  height: calc(6px * var(--scale));
  margin-left: calc(1px * var(--scale));
  vertical-align: baseline;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-arrow {
  position: absolute;
  top: calc(67.83px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  z-index: 2;
}

.shop-arrow img {
  display: block;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

#shop-prev {
  left: calc(43.66px * var(--scale));
}

#shop-prev img {
  transform: scaleX(-1);
}

#shop-next {
  left: calc(201.34px * var(--scale));
}

.shop-arrow[hidden] {
  display: none;
}

/* The shop's first-visit guide (at his word): the
   down-arrow sprite, rotated to point at what it
   means, bobbing like the tutorial's arrow (hint-bob:
   a 1-unit hop on a 2-second stepped cycle) turned to
   each arrow's direction. One sits beside the shop
   pill when it first appears, pointing right at it;
   inside the shop the same arrow points up at the
   misc tab, down at the watering can, and left at
   the framed can on its info page, where "click to
   buy!" is written beside it. The sideways arrows
   hop left-right on screen (at his word): their
   keyframes translate along Y because the rotate
   property turns the hop sideways — a translateX
   hop would land up-down on screen instead. */
@keyframes shop-arrow-bob {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(calc(1px * var(--scale)));
  }
}

.shop-pill-arrow,
.shop-intro-arrow {
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  rotate: -90deg;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  animation: shop-arrow-bob 2s steps(1) infinite;
}

/* The misc step's arrow points up at the tab and bobs
   vertically, on the tutorial's own keyframes. */
.shop-intro-arrow.is-up {
  rotate: 180deg;
  animation-name: hint-bob;
}

/* The can step's arrow points down at the can (the
   sprite's own direction) and bobs vertically too. */
.shop-intro-arrow.is-down {
  rotate: 0deg;
  animation-name: hint-bob;
}

/* The buy step's arrow points left at the framed
   item; the shared sideways keyframes hop it
   left-right, toward the item. */
.shop-intro-arrow.is-left {
  rotate: 90deg;
}

.shop-pill-arrow {
  position: fixed;
  top: calc(17.88px * var(--scale));
  right: calc(24.5px * var(--scale));
  z-index: 69;
}

.shop-pill-arrow[hidden],
.shop-intro-arrow[hidden],
.shop-intro-text[hidden] {
  display: none;
}

.shop-intro-arrow {
  position: absolute;
  z-index: 5;
}

.shop-intro-text {
  position: absolute;
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  color: #000;
  white-space: nowrap;
  pointer-events: none;
  z-index: 5;
}



/* The framed item on the info page: the frame and the
   item inside it are one unit — hovering grows both
   (scale 1.1, like the pill), and clicking it buys the
   item and closes the shop. */
.shop-info-itembox {
  position: absolute;
  left: calc(110px * var(--scale));
  top: calc(39.48px * var(--scale));
  width: calc(36px * var(--scale));
  height: calc(37px * var(--scale));
  pointer-events: auto;
  cursor: pointer;
  transition: transform 0.15s ease;
}

.shop-info-itembox:hover {
  transform: scale(1.1);
}

/* The banner's info frame is wider to fit the whole
   banner (his word): the frame gains width in its
   middle — corners keep their shape, nothing stretches
   — via border-image slices of the same sprite. */
.shop-info-itembox.is-wide {
  left: calc(80px * var(--scale));
  width: calc(96px * var(--scale));
  box-sizing: border-box;
  border-style: solid;
  border-width: 0 calc(8px * var(--scale));
  border-image-source: url("assets/ui-shop-unit.png");
  border-image-slice: 0 8 0 8 fill;
  border-image-width: 0 calc(8px * var(--scale));
  border-image-repeat: stretch;
}
.shop-info-itembox.is-wide .shop-info-frame {
  display: none;
}

/* The hanging plant's info frame extends down to fit
   the whole icon sprite (his word): height gained in
   the middle via border-image, corners unstretched,
   and the price, back link and description shift down
   with it. */
.shop-info-itembox.is-tall {
  height: calc(46px * var(--scale));
  box-sizing: border-box;
  border-style: solid;
  border-width: calc(8px * var(--scale)) 0;
  border-image-source: url("assets/ui-shop-unit.png");
  border-image-slice: 8 0 8 0 fill;
  border-image-width: calc(8px * var(--scale)) 0;
  border-image-repeat: stretch;
}
.shop-info-itembox.is-tall .shop-info-frame {
  display: none;
}
.shop-info-price.is-tall {
  top: calc(85.48px * var(--scale));
}
.shop-back.is-tall {
  top: calc(77.48px * var(--scale));
}
.shop-info-text.is-tall {
  top: calc(97.97px * var(--scale));
}

.shop-info-frame {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-info-img {
  position: absolute;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-info-price {
  position: absolute;
  left: calc(92px * var(--scale));
  top: calc(76.48px * var(--scale));
  width: calc(72px * var(--scale));
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  color: #000;
  text-align: center;
}

.shop-info-price img {
  display: inline-block;
  width: calc(6px * var(--scale));
  height: calc(6px * var(--scale));
  margin-left: calc(1px * var(--scale));
  vertical-align: baseline;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-back {
  position: absolute;
  left: calc(81.48px * var(--scale));
  top: calc(68.48px * var(--scale));
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: calc(2px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  color: #bda499;
  cursor: pointer;
}

/* With the banner's widened frame the back link shifts
   left so it clears the frame (his word). */
.shop-back.is-wide {
  left: calc(51.48px * var(--scale));
}
.shop-back img {
  width: calc(8px * var(--scale));
  height: calc(8px * var(--scale));
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.shop-info-text {
  position: absolute;
  left: calc(40.09px * var(--scale));
  top: calc(88.97px * var(--scale));
  width: calc(187.76px * var(--scale));
}

.shop-info-desc {
  margin: 0;
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1.35;
  color: #000;
  /* The paragraph grows downward to fit its text (the
     divider flows after it), but only so far: once it
     would run off the panel it stops growing and scrolls
     instead. The cap keeps the text's bottom (and the
     divider under it) inside the panel. */
  max-height: calc(40px * var(--scale));
  overflow-y: auto;
  overflow-x: hidden;
  pointer-events: auto;
}

/* The thin line under the description; it flows after the
   text, so a long description (the watering can's) pushes
   it down instead of crossing it. Its left edge sits 5.03
   units left of the text's, per the design. */
.shop-info-line {
  margin-left: calc(-5.03px * var(--scale));
  width: calc(192.79px * var(--scale));
  height: calc(1px * var(--scale));
  background: #bcad9f;
}





/* ---------- Home Screen 2 (Figma node 184:110) ----------
   Narrower shelf, pots re-spaced and shifted toward the centre. */
.home-2 .pot--h1,
.home-2 .pot--c1 {
  left: calc(67px * var(--scale));
}

.home-2 .pot--h2,
.home-2 .pot--c2 {
  left: calc(96.94px * var(--scale));
}

.home-2 .pot--h3,
.home-2 .pot--c3 {
  left: calc(127.17px * var(--scale));
}

.home-2 .pot--h4,
.home-2 .pot--c4 {
  left: calc(157px * var(--scale));
}

.home-2 .plant--daisy {
  left: calc(35px * var(--scale));
}

.home-2 .plant--peace-lily {
  left: calc(189px * var(--scale));
}

.home-2 .hint {
  left: calc(54.68px * var(--scale));
}

.home-2 .hint-arrow {
  left: calc(79.18px * var(--scale));
}

@keyframes hint-bob {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(calc(-1px * var(--scale)));
  }
}

/* ---------- Add Plant Popup Modal (Figma node 71:38) ---------- */

@keyframes ap-rise-fade-in {
  from {
    opacity: 0;
    transform: translateY(10px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ap-fall-fade-out {
  from {
    opacity: 1;
    transform: translateY(0);
  }

  to {
    opacity: 0;
    transform: translateY(10px);
  }
}

.ap-modal {
  position: absolute;
  inset: 0;
  z-index: 100;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transform: translateY(10px);
}

.ap-modal.is-open {
  opacity: 1;
  visibility: visible;
  pointer-events: auto;
  transform: translateY(0);
  animation: ap-rise-fade-in 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.ap-modal.is-closing,
.ap-modal.is-closing * {
  pointer-events: none !important;
}

.ap-modal.is-closing {
  visibility: visible;
  animation: ap-fall-fade-out 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}

.ap-container {
  position: absolute;
  inset: 0;
}

.ap-container button {
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.ap-container button:focus-visible,
.ap-input:focus-visible {
  outline: 2px dashed #000;
  outline-offset: 2px;
}

.ap-panel {
  position: absolute;
  left: calc(10px * var(--scale));
  top: calc(10px * var(--scale));
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  object-fit: cover;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: auto;
}

.ap-header {
  position: absolute;
  left: calc(21px * var(--scale));
  top: calc(17px * var(--scale));
  display: flex;
  align-items: baseline;
  gap: 1ch;
  z-index: 2;
  font-family: "Tiny5", monospace;
  font-size: calc(10px * var(--scale));
}

.ap-title {
  position: static;
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(10px * var(--scale));
  line-height: normal;
  white-space: nowrap;
  color: #000;
}

.ap-remove {
  position: static;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  font-family: "Tiny5", monospace;
  font-size: calc(5px * var(--scale));
  line-height: normal;
  color: #bda499;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s ease;
}

.ap-remove:hover {
  color: #000;
}

.ap-remove.is-confirming,
.ap-remove.is-confirming:hover {
  color: #e05656;
}

.ap-remove:focus-visible {
  outline: 1px dashed #e05656;
  outline-offset: 1px;
}

.ap-remove[hidden] {
  display: none !important;
}

.ap-label,
.ap-input {
  position: absolute;
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  line-height: normal;
  white-space: nowrap;
  color: #000;
}

.ap-label {
  font-size: calc(7px * var(--scale));
}

.ap-label--name {
  left: calc(23px * var(--scale));
  top: calc(32px * var(--scale));
}

.ap-label--choose {
  left: calc(23px * var(--scale));
  top: calc(56px * var(--scale));
}

.ap-input {
  left: calc(var(--stage-w) * 0.2 + 10.8px * var(--scale));
  top: calc(32px * var(--scale));
  width: calc(120px * var(--scale));
  height: calc(9px * var(--scale));
  line-height: normal;
  padding: 0;
  border: 0;
  background: none;
  font-size: calc(7px * var(--scale));
}

.ap-input::placeholder {
  color: #bda499;
  opacity: 1;
}

.ap-input:focus {
  outline: none;
}

/* Repeat row with auto-adjusting right arrow & custom days selector */
.ap-repeat-row {
  position: absolute;
  left: calc(23px * var(--scale));
  top: calc(44px * var(--scale));
  height: calc(7px * var(--scale));
  display: flex;
  align-items: center;
  z-index: 2;
}

.ap-repeat-row .ap-label--repeat {
  position: static;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: normal;
  white-space: nowrap;
  color: #000;
  min-width: calc(21px * var(--scale));
}

/* Editing a plant locks its schedule: the repeat row
   stops taking pointer input, so it reads as set in
   stone. Adding a plant is unaffected — the lock is
   edit-only. */
.ap-modal.is-edit .ap-repeat-row {
  pointer-events: none;
}

/* In edit mode the row's controls hide and a one-line
   summary in the game's grey says the schedule instead
   ("Repeats daily", "Repeats every Sun Mon", ...). */
.ap-repeat-summary {
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: normal;
  white-space: nowrap;
  color: #bda499;
}

.ap-modal.is-edit .ap-label--repeat,
.ap-modal.is-edit .ap-repeat-control,
.ap-modal.is-edit .ap-days-picker,
.ap-modal.is-edit .ap-monthly-picker,
.ap-modal.is-edit .ap-yearly-picker {
  display: none;
}

.ap-repeat-control {
  display: inline-flex;
  align-items: center;
  height: calc(7px * var(--scale));
  gap: calc(3px * var(--scale));
  margin-left: calc(5px * var(--scale));
}

.ap-repeat-control .ap-step,
.ap-month-control .ap-step {
  position: static;
  width: calc(7px * var(--scale));
  height: calc(7px * var(--scale));
  flex-shrink: 0;
  background: url("assets/ui-tiny-button-1.png") center / contain no-repeat !important;
  cursor: pointer;
}

.ap-repeat-control .ap-step--prev,
.ap-month-control .ap-step--prev {
  transform: scaleX(-1);
}

.ap-repeat-control .ap-repeat-value {
  position: static;
  display: inline-block;
  width: calc(33px * var(--scale));
  text-align: center;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  white-space: nowrap;
  user-select: none;
}

/* Custom days of the week picker (matching screenshot) */
.ap-days-picker {
  display: inline-flex;
  align-items: center;
  height: calc(7px * var(--scale));
  gap: calc(4px * var(--scale));
  margin-left: calc(8px * var(--scale));
  user-select: none;
}

.ap-days-picker[hidden] {
  display: none !important;
}

.ap-day-btn {
  padding: 0;
  border: 0;
  background: none;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #bda499;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.12s ease;
}

.ap-day-btn:hover {
  color: #8b7367;
}

.ap-day-btn.is-active {
  color: #000;
}

.ap-day-btn.is-active:hover {
  color: #222;
}

.ap-day-btn:focus-visible {
  outline: 1px dashed #000;
  outline-offset: 1px;
}

/* Clock notification menu: the Add Plant page's panel,
   fonts and day-button style, rows down the panel. */
.cn-row {
  position: absolute;
  left: calc(23px * var(--scale));
  display: flex;
  align-items: center;
  gap: calc(10px * var(--scale));
  z-index: 2;
}
.cn-row--alarms { top: calc(31px * var(--scale)); }
.cn-row[hidden] { display: none !important; }
.cn-alarm-tab.is-active { color: #000; }
.cn-row--modes { top: calc(43px * var(--scale)); }
.cn-label--mode { min-width: calc(45px * var(--scale)); }
.cn-row--time { top: calc(57px * var(--scale)); }
.cn-row--repeat { top: calc(69px * var(--scale)); }
.cn-label {
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  min-width: calc(21px * var(--scale));
}
.cn-time-control, .cn-repeat-control {
  display: inline-flex;
  align-items: center;
  gap: calc(3px * var(--scale));
}
.cn-step {
  width: calc(7px * var(--scale));
  height: calc(7px * var(--scale));
  flex-shrink: 0;
  background: url("assets/ui-tiny-button-1.png") center / contain no-repeat !important;
  cursor: pointer;
}
.cn-step.ap-step--prev { transform: scaleX(-1); }
.cn-time-value, .cn-colon {
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  min-width: calc(10px * var(--scale));
  text-align: center;
}
.cn-colon { min-width: 0; }
.cn-repeat-value {
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  width: calc(33px * var(--scale));
  text-align: center;
}
.cn-linked-text {
  position: absolute;
  left: calc(23px * var(--scale));
  top: calc(69px * var(--scale));
  margin: 0;
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  white-space: nowrap;
  max-width: calc(200px * var(--scale));
  overflow: hidden;
  text-overflow: ellipsis;
  z-index: 2;
}
.cn-clear {
  position: absolute;
  left: calc(23px * var(--scale));
  top: calc(96px * var(--scale));
  z-index: 2;
}
.cn-clear[hidden] { display: none !important; }
.cn-add {
  position: absolute;
  left: calc(23px * var(--scale));
  top: calc(43px * var(--scale));
  color: #bda499;
  z-index: 2;
}
.cn-add:hover { color: #8b7367; }
.cn-add[hidden] { display: none !important; }
.cn-link-btn { color: #bda499 !important; }
.cn-link-btn:hover { color: #8b7367 !important; }
.cn-link-btn[hidden] { display: none !important; }
.cn-time-input {
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  background: none;
  border: 0;
  border-bottom: calc(1px * var(--scale)) solid #000;
  width: calc(28px * var(--scale));
  padding: 0;
  outline: none;
}
.cn-time-value[contenteditable="true"] {
  outline: none;
}

/* Monthly day of month picker */
.ap-monthly-picker {
  display: inline-flex;
  align-items: center;
  height: calc(7px * var(--scale));
  gap: calc(2px * var(--scale));
  margin-left: calc(8px * var(--scale));
  user-select: none;
}

.ap-monthly-picker[hidden] {
  display: none !important;
}

.ap-monthly-text,
.ap-ordinal-suffix {
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  white-space: nowrap;
}

.ap-day-num-input {
  width: calc(14px * var(--scale));
  height: calc(7px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  text-align: center;
}

.ap-day-num-input::placeholder {
  color: #bda499;
  opacity: 1;
}

.ap-day-num-input:focus {
  outline: none;
}

.ap-day-num-input:focus-visible {
  outline: 1px dashed #bda499;
  outline-offset: 1px;
}

/* Yearly date picker */
.ap-yearly-picker {
  display: inline-flex;
  align-items: center;
  height: calc(7px * var(--scale));
  gap: calc(2px * var(--scale));
  margin-left: calc(8px * var(--scale));
  user-select: none;
}

.ap-yearly-picker[hidden] {
  display: none !important;
}

.ap-yearly-text {
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  white-space: nowrap;
}

.ap-month-control {
  display: inline-flex;
  align-items: center;
  height: calc(7px * var(--scale));
  gap: calc(2px * var(--scale));
}

.ap-month-value {
  display: inline-block;
  min-width: calc(18px * var(--scale));
  text-align: center;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #000;
  white-space: nowrap;
  cursor: pointer;
  user-select: none;
}

/* Close button (11 × 11) */
.ap-close {
  position: absolute;
  left: calc(var(--stage-w) * 0.8 + 23.42px * var(--scale));
  top: calc(16.53px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  background: url("assets/ui-tiny-x.png") center / contain no-repeat !important;
}

/* Carousel arrows (11 × 11) */
.ap-arrow {
  position: absolute;
  top: calc(86px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  background: url("assets/ui-tiny-arrow-1.png") center / contain no-repeat !important;
}

.ap-arrow--prev {
  left: calc(24px * var(--scale));
  transform: scaleX(-1);
}

.ap-arrow--next {
  left: calc(var(--stage-w) * 0.8 + 14.2px * var(--scale));
}

/* Mini steppers for pot style (7 × 7) */
.ap-mini {
  position: absolute;
  width: calc(7px * var(--scale));
  height: calc(7px * var(--scale));
  background: url("assets/ui-tiny-button-1.png") center / contain no-repeat !important;
  border: 0;
  padding: 0;
  cursor: pointer;
  z-index: 2;
}

.ap-mini--prev {
  left: calc(26.98px * var(--scale));
  top: calc(103.06px * var(--scale));
  transform: scaleX(-1);
}

.ap-mini--next {
  left: calc(var(--stage-w) * 0.8 + 15.19px * var(--scale));
  top: calc(102.91px * var(--scale));
}

/* Plant carousel viewport & track */
.ap-carousel-viewport {
  position: absolute;
  left: calc(39px * var(--scale));
  top: 0;
  width: calc(176px * var(--scale));
  height: 100%;
  overflow: hidden;
  pointer-events: none;
  z-index: 2;
}

.ap-carousel-track {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  pointer-events: none;
}

/* The seamless wrap's silent jump (see the carousel JS):
   the track repositions by exactly one set of plants with
   no transition, onto an identical clone view. */
.ap-carousel-track.is-jumping {
  transition: none;
}

.ap-carousel-track>* {
  pointer-events: auto;
}

/* Plant choices */
.ap-plant {
  position: absolute;
  width: calc(32px * var(--scale));
  border-radius: 4px;
  cursor: pointer;
  background: none;
  border: 0;
  padding: 0;
  transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.ap-plant.is-selected {
  outline: none;
  transform: translateY(calc(-5px * var(--scale)));
}

.ap-plant img {
  display: block;
  width: 100%;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.ap-plant-sprite {
  position: absolute;
  left: 0;
  bottom: calc(13px * var(--scale));
  width: 100%;
  height: auto;
}

.ap-carousel-track.is-white-pot .ap-plant-sprite {
  bottom: calc(11px * var(--scale));
}

.ap-carousel-track.is-short-pot .ap-plant-sprite {
  bottom: calc(11px * var(--scale));
}

/* Dorado sits 8 units lower than usual, in the picker too. */
.ap-plant--dorado .ap-plant-sprite {
  bottom: calc(5px * var(--scale));
}

/* The dracaena sits 7 units lower, in the picker too,
   and half a unit right (the small-pot lefts include the
   same scaled nudge, like the lily's). */
.ap-plant--dracaena .ap-plant-sprite {
  bottom: calc(6px * var(--scale));
  left: calc(0.5px * var(--scale));
}

.ap-carousel-track.is-small-pot .ap-plant--dracaena .ap-plant-sprite {
  left: calc(8.5px * var(--scale));
}

.ap-carousel-track.is-smaller-pot .ap-plant--dracaena .ap-plant-sprite {
  left: calc(4.25px * var(--scale));
}

.ap-carousel-track.is-white-pot .ap-plant--dracaena .ap-plant-sprite,
.ap-carousel-track.is-short-pot .ap-plant--dracaena .ap-plant-sprite {
  bottom: calc(4px * var(--scale));
}

.ap-carousel-track.is-white-pot .ap-plant--dorado .ap-plant-sprite,
.ap-carousel-track.is-short-pot .ap-plant--dorado .ap-plant-sprite {
  bottom: calc(3px * var(--scale));
}

/* Dorado's leaves drape over the front of its pot, so in its
   picker preview the plant paints over the pot (the pot img
   otherwise covers the drape: it comes later in the markup). */
.ap-plant--dorado .ap-plant-sprite {
  z-index: 1;
}

/* The dracaena's rosette likewise sits in front of its pot
   in the picker preview. */
.ap-plant--dracaena .ap-plant-sprite {
  z-index: 1;
}

.ap-carousel-track.is-small-pot .ap-plant-sprite {
  bottom: calc(7px * var(--scale));
  width: 50%;
  left: calc(8px * var(--scale));
}

.ap-carousel-track.is-smaller-pot .ap-plant-sprite {
  bottom: calc(9px * var(--scale));
  width: 75%;
  left: calc(4px * var(--scale));
}

/* The seat drop scales with the plant on the small pots
   (the generic small-pot bottoms above would otherwise
   outrank the dorado/dracaena rules and lose it). */
.ap-carousel-track.is-small-pot .ap-plant--dorado .ap-plant-sprite {
  bottom: calc(3px * var(--scale));
}

.ap-carousel-track.is-smaller-pot .ap-plant--dorado .ap-plant-sprite {
  bottom: calc(3px * var(--scale));
}

.ap-carousel-track.is-small-pot .ap-plant--dracaena .ap-plant-sprite {
  bottom: calc(3.5px * var(--scale));
}

.ap-carousel-track.is-smaller-pot .ap-plant--dracaena .ap-plant-sprite {
  bottom: calc(3.75px * var(--scale));
}

.ap-plant-pot {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: calc(13px * var(--scale));
}

.ap-carousel-track.is-white-pot .ap-plant-pot {
  height: calc(11px * var(--scale));
}

.ap-carousel-track.is-short-pot .ap-plant-pot {
  height: calc(11px * var(--scale));
}

.ap-carousel-track.is-small-pot .ap-plant-pot {
  height: calc(7px * var(--scale));
}

.ap-carousel-track.is-smaller-pot .ap-plant-pot {
  height: calc(9px * var(--scale));
}

/* Centre the peace lily in the plant picker: its ink centre sits
   1.0 unit right of the pot rim centre (17.0 vs 16.0) after the sprite
   was shifted +1 in the file, so shift it left 1.0 to centre it exactly. */
.ap-plant--lily .ap-plant-sprite {
  left: calc(-1px * var(--scale));
}

.ap-carousel-track.is-small-pot .ap-plant--lily .ap-plant-sprite {
  left: calc(7.5px * var(--scale));
}

.ap-carousel-track.is-smaller-pot .ap-plant--lily .ap-plant-sprite {
  left: calc(3.25px * var(--scale));
}

/* Carousel slots, left to right in picker order: cactus, droopy,
   tree, lily, daisy, lavender, dorado, dracaena. These left offsets ARE the visible
   order — the buttons are absolutely positioned, so rearranging
   the markup alone does not move them; swap the offsets too. */
.ap-plant--cactus {
  left: 0;
  top: calc(71px * var(--scale));
  height: calc(45px * var(--scale));
}

.ap-plant--lavender {
  left: calc(180px * var(--scale));
  top: calc(55px * var(--scale));
  height: calc(61px * var(--scale));
}

.ap-plant--dorado {
  left: calc(216px * var(--scale));
  top: calc(55px * var(--scale));
  height: calc(61px * var(--scale));
}

.ap-plant--dracaena {
  left: calc(252px * var(--scale));
  top: calc(55px * var(--scale));
  height: calc(61px * var(--scale));
}

.ap-plant--tree {
  left: calc(72px * var(--scale));
  top: calc(55px * var(--scale));
  height: calc(61px * var(--scale));
}

.ap-plant--lily {
  left: calc(108px * var(--scale));
  top: calc(55px * var(--scale));
  height: calc(61px * var(--scale));
}

.ap-plant--daisy {
  left: calc(144px * var(--scale));
  top: calc(55px * var(--scale));
  height: calc(61px * var(--scale));
}

.ap-plant--droopy {
  left: calc(36px * var(--scale));
  top: calc(55px * var(--scale));
  height: calc(61px * var(--scale));
}

/* Commit button */
.ap-commit {
  position: absolute;
  left: calc(var(--stage-w) * 0.4 + 13.1px * var(--scale));
  top: calc(120.63px * var(--scale));
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: normal;
  white-space: nowrap;
  color: #bda499;
  /* greyed out like the x button */
  background: none;
  border: 0;
  padding: 0;
  cursor: not-allowed;
  user-select: none;
  transition: color 0.15s ease;
  z-index: 2;
}

.ap-commit.is-ready {
  color: #000;
  /* black like the design provided */
  cursor: pointer;
}

/* The decor picker (his word): clicking a decor pot
   opens this page with ONLY the two carousels — the
   plant carousel and the pot stepper — under a
   "Choose your plant" title, with a SELECT button
   where COMMIT sits. Picks stay pending until SELECT;
   the X cancels them. */
.ap-modal.is-decor .ap-remove,
.ap-modal.is-decor .ap-label--name,
.ap-modal.is-decor .ap-input,
.ap-modal.is-decor .ap-repeat-row,
.ap-modal.is-decor .ap-label--choose,
.ap-modal.is-decor .ap-commit {
  display: none;
}

.ap-select {
  display: none;
}

.ap-modal.is-decor .ap-commit.ap-select {
  display: block;
}

/* In the decor picker the carousel centres itself in
   the space the hidden rows leave behind. */
.ap-modal.is-decor .ap-carousel-viewport {
  top: calc(-14px * var(--scale));
}

.ap-modal.is-decor .ap-arrow {
  top: calc(72px * var(--scale));
}

.ap-modal.is-decor .ap-mini--prev {
  top: calc(89.06px * var(--scale));
}

.ap-modal.is-decor .ap-mini--next {
  top: calc(88.91px * var(--scale));
}

.ap-commit:focus-visible {
  outline: 1px dashed #000;
  outline-offset: 2px;
}

/* Planted pot preview on shelf */
/* Keep the default pot-template.png background visible under the plant sprite */
/* PLANT BOTTOM*/

.pot-plant {
  position: absolute;
  bottom: calc(13px * var(--scale));
  left: 0;
  width: 100%;
  height: auto;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  transition: filter 0.2s ease, opacity 0.2s ease;
}

/* Dorado sits 8 units lower than usual (its leaves drape
   over the pot): a negative bottom margin drops the whole
   sprite without touching the per-pot seat rules above or
   the grow animation, which owns transform. */
.pot-plant[src*="dorado"] {
  margin-bottom: calc(-8px * var(--scale));
}

/* The limelight dracaena sits 7 units lower than usual,
   the same way (its rosette nestles into the pot), and
   half a unit right (its ink sits a unit left of centre,
   at his word). The side shift scales with the plant on
   the smaller pots, like the bud's and lily's nudges. */
.pot-plant[src*="dracaena"] {
  margin-bottom: calc(-7px * var(--scale));
  margin-left: calc(0.5px * var(--scale));
}

.pot.pot--white-smaller .pot-plant[src*="dracaena"],
.pot.pot--orange-smaller .pot-plant[src*="dracaena"],
.pot.pot--yellow-smaller .pot-plant[src*="dracaena"],
.pot.pot--blue-smaller .pot-plant[src*="dracaena"],
.pot.pot--grey-smaller .pot-plant[src*="dracaena"] {
  margin-left: calc(0.375px * var(--scale));
}

.pot.pot--white-smallest .pot-plant[src*="dracaena"],
.pot.pot--orange-smallest .pot-plant[src*="dracaena"],
.pot.pot--yellow-smallest .pot-plant[src*="dracaena"],
.pot.pot--blue-smallest .pot-plant[src*="dracaena"],
.pot.pot--grey-smallest .pot-plant[src*="dracaena"] {
  margin-left: calc(0.25px * var(--scale));
}

/* The seat drop scales with the plant too, like the
   dracaena's side shift above: unscaled, a dorado on a
   smallest pot dropped the full 8 and its leaves hung
   below the pot's bottom (over the shelf board when
   stacked), and the dracaena likewise sat too low. */
.pot.pot--white-smaller .pot-plant[src*="dorado"],
.pot.pot--orange-smaller .pot-plant[src*="dorado"],
.pot.pot--yellow-smaller .pot-plant[src*="dorado"],
.pot.pot--blue-smaller .pot-plant[src*="dorado"],
.pot.pot--grey-smaller .pot-plant[src*="dorado"] {
  margin-bottom: calc(-6px * var(--scale));
}

.pot.pot--white-smallest .pot-plant[src*="dorado"],
.pot.pot--orange-smallest .pot-plant[src*="dorado"],
.pot.pot--yellow-smallest .pot-plant[src*="dorado"],
.pot.pot--blue-smallest .pot-plant[src*="dorado"],
.pot.pot--grey-smallest .pot-plant[src*="dorado"] {
  margin-bottom: calc(-4px * var(--scale));
}

.pot.pot--white-smaller .pot-plant[src*="dracaena"],
.pot.pot--orange-smaller .pot-plant[src*="dracaena"],
.pot.pot--yellow-smaller .pot-plant[src*="dracaena"],
.pot.pot--blue-smaller .pot-plant[src*="dracaena"],
.pot.pot--grey-smaller .pot-plant[src*="dracaena"] {
  margin-bottom: calc(-5.25px * var(--scale));
}

.pot.pot--white-smallest .pot-plant[src*="dracaena"],
.pot.pot--orange-smallest .pot-plant[src*="dracaena"],
.pot.pot--yellow-smallest .pot-plant[src*="dracaena"],
.pot.pot--blue-smallest .pot-plant[src*="dracaena"],
.pot.pot--grey-smallest .pot-plant[src*="dracaena"] {
  margin-bottom: calc(-3.5px * var(--scale));
}

.pot.pot--white .pot-plant {
  bottom: calc(11px * var(--scale));
}

.pot.pot--blue .pot-plant,
.pot.pot--yellow .pot-plant,
.pot.pot--orange .pot-plant,
.pot.pot--grey .pot-plant {
  bottom: calc(11px * var(--scale));
}

/* The smallest pots are only 7 units tall, and plants on them render
   at 0.5 size: 50% width, centred (left 8px of the 32-wide pot),
   sitting on the 7-unit rim. Width-based, not transform, so it can't
   fight the plant-grow animation, which owns transform. The bud/lily
   centring offsets scale too (bud 0.25 instead of 0.5; lily 0.5 instead of 1.0). */
.pot.pot--white-smallest .pot-plant,
.pot.pot--orange-smallest .pot-plant,
.pot.pot--yellow-smallest .pot-plant,
.pot.pot--blue-smallest .pot-plant,
.pot.pot--grey-smallest .pot-plant {
  bottom: calc(7px * var(--scale));
  width: 50%;
  left: calc(8px * var(--scale));
}

.pot.pot--white-smallest .pot-plant[src*="bud-4.png"],
.pot.pot--orange-smallest .pot-plant[src*="bud-4.png"],
.pot.pot--yellow-smallest .pot-plant[src*="bud-4.png"],
.pot.pot--blue-smallest .pot-plant[src*="bud-4.png"],
.pot.pot--grey-smallest .pot-plant[src*="bud-4.png"],
.pot.pot--white-smallest .pot-plant[src*="dead-bud.png"],
.pot.pot--orange-smallest .pot-plant[src*="dead-bud.png"],
.pot.pot--yellow-smallest .pot-plant[src*="dead-bud.png"],
.pot.pot--blue-smallest .pot-plant[src*="dead-bud.png"],
.pot.pot--grey-smallest .pot-plant[src*="dead-bud.png"] {
  left: calc(8.25px * var(--scale));
}

.pot.pot--white-smallest .pot-plant[src*="peace-lily"],
.pot.pot--orange-smallest .pot-plant[src*="peace-lily"],
.pot.pot--yellow-smallest .pot-plant[src*="peace-lily"],
.pot.pot--blue-smallest .pot-plant[src*="peace-lily"],
.pot.pot--grey-smallest .pot-plant[src*="peace-lily"] {
  left: calc(7.5px * var(--scale));
}

/* The smaller pots are 9 units tall, and plants on them render at
   0.75 size: 75% width, centred (left 4px of the 32-wide pot),
   sitting on the 9-unit rim. The bud/lily centring offsets scale too
   (bud 0.375 instead of 0.5; lily 0.75 instead of 1.0). */
.pot.pot--orange-smaller .pot-plant,
.pot.pot--white-smaller .pot-plant,
.pot.pot--blue-smaller .pot-plant,
.pot.pot--yellow-smaller .pot-plant,
.pot.pot--grey-smaller .pot-plant {
  bottom: calc(9px * var(--scale));
  width: 75%;
  left: calc(4px * var(--scale));
}

.pot.pot--orange-smaller .pot-plant[src*="bud-4.png"],
.pot.pot--white-smaller .pot-plant[src*="bud-4.png"],
.pot.pot--blue-smaller .pot-plant[src*="bud-4.png"],
.pot.pot--yellow-smaller .pot-plant[src*="bud-4.png"],
.pot.pot--grey-smaller .pot-plant[src*="bud-4.png"],
.pot.pot--orange-smaller .pot-plant[src*="dead-bud.png"],
.pot.pot--white-smaller .pot-plant[src*="dead-bud.png"],
.pot.pot--blue-smaller .pot-plant[src*="dead-bud.png"],
.pot.pot--yellow-smaller .pot-plant[src*="dead-bud.png"],
.pot.pot--grey-smaller .pot-plant[src*="dead-bud.png"] {
  left: calc(4.375px * var(--scale));
}

.pot.pot--orange-smaller .pot-plant[src*="peace-lily"],
.pot.pot--white-smaller .pot-plant[src*="peace-lily"],
.pot.pot--blue-smaller .pot-plant[src*="peace-lily"],
.pot.pot--yellow-smaller .pot-plant[src*="peace-lily"],
.pot.pot--grey-smaller .pot-plant[src*="peace-lily"] {
  left: calc(3.25px * var(--scale));
}

/* Centre bud / dead-bud / peace-lily sprites over the pot rim.
   Pot rim centre is 16.0 of the 32-wide pot box; bud and dead-bud
   artwork centres are 15.5 (shift right 0.5); the peace lily's ink
   centre is 17.0 after its +1 shift in the sprite file, so shift it
   left 1.0 to centre it exactly. CSS offsets only. */
.pot-plant[src*="bud-4.png"],
.pot-plant[src*="dead-bud.png"] {
  left: calc(0.5px * var(--scale));
}

.pot-plant[src*="peace-lily"] {
  left: calc(-1px * var(--scale));
}

/* Growth stages (his spec): a smallest plant is the grown
   sprite at 0.25 size, a smaller plant at 0.65, bottom-anchored
   on the pot rim (the bottom rules above are untouched, so the
   shrunken canvas sits on the same seat) and centred. Width/left
   based like the pot-size rules, so the grow animation's
   transform cannot fight it. The stage scale multiplies the
   pot-size scale: smallest on a smaller pot is 0.25 x 0.75 =
   18.75% wide, and so on. The seat drops (dorado/dracaena) and
   centring nudges (peace-lily/dracaena) scale by the same
   total, matching plantRenderScale in the script. */
.pot .pot-plant.plant-stage-smallest {
  width: 25%;
  left: calc(12px * var(--scale));
}
.pot .pot-plant.plant-stage-smaller {
  width: 65%;
  left: calc(5.6px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smallest {
  width: 18.75%;
  left: calc(13px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smaller {
  width: 48.75%;
  left: calc(8.2px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smallest {
  width: 12.5%;
  left: calc(14px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smaller {
  width: 32.5%;
  left: calc(10.8px * var(--scale));
}
.pot .pot-plant.plant-stage-smallest[src*="peace-lily"] {
  left: calc(11.75px * var(--scale));
}
.pot .pot-plant.plant-stage-smaller[src*="peace-lily"] {
  left: calc(4.95px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smallest[src*="peace-lily"] {
  left: calc(12.8125px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smaller[src*="peace-lily"] {
  left: calc(7.7125px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smallest[src*="peace-lily"] {
  left: calc(13.875px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smaller[src*="peace-lily"] {
  left: calc(10.475px * var(--scale));
}
.pot .pot-plant.plant-stage-smallest[src*="dorado"] {
  margin-bottom: calc(-2px * var(--scale));
}
.pot .pot-plant.plant-stage-smaller[src*="dorado"] {
  margin-bottom: calc(-5.2px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smallest[src*="dorado"] {
  margin-bottom: calc(-1.5px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smaller[src*="dorado"] {
  margin-bottom: calc(-3.9px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smallest[src*="dorado"] {
  margin-bottom: calc(-1px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smaller[src*="dorado"] {
  margin-bottom: calc(-2.6px * var(--scale));
}
.pot .pot-plant.plant-stage-smallest[src*="dracaena"] {
  margin-bottom: calc(-1.75px * var(--scale));
  margin-left: calc(0.125px * var(--scale));
}
.pot .pot-plant.plant-stage-smaller[src*="dracaena"] {
  margin-bottom: calc(-4.55px * var(--scale));
  margin-left: calc(0.325px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smallest[src*="dracaena"] {
  margin-bottom: calc(-1.3125px * var(--scale));
  margin-left: calc(0.09375px * var(--scale));
}
.pot[class*="-smaller"] .pot-plant.plant-stage-smaller[src*="dracaena"] {
  margin-bottom: calc(-3.4125px * var(--scale));
  margin-left: calc(0.24375px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smallest[src*="dracaena"] {
  margin-bottom: calc(-0.875px * var(--scale));
  margin-left: calc(0.0625px * var(--scale));
}
.pot[class*="-smallest"] .pot-plant.plant-stage-smaller[src*="dracaena"] {
  margin-bottom: calc(-2.275px * var(--scale));
  margin-left: calc(0.1625px * var(--scale));
}


@keyframes plant-grow {
  0% {
    transform: scale(0.85);
    opacity: 0.7;
  }

  100% {
    transform: scale(1);
    opacity: 1;
  }
}

.plant-growing {
  animation: plant-grow 0.45s ease-out forwards;
  transform-origin: bottom center;
}

/* ---------- Plant Details Popup Modal ---------- */
.pd-modal {
  position: absolute;
  inset: 0;
  z-index: 90;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition: opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.pd-modal.is-open {
  opacity: 1;
  visibility: visible;
  /* The layer stays click-through even while open: the popup
  opens on hover, so the shelf underneath must keep receiving
  presses (dew collecting, drags). Only the dialog's children
  take pointer events. */
}

.pd-dialog {
  position: absolute;
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  pointer-events: none;
}

.pd-dialog>* {
  pointer-events: auto;
}

.pd-bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.pd-content {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.pd-content>* {
  pointer-events: auto;
}

.pd-bar {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.pd-title,
.pd-repeat {
  position: absolute;
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  line-height: normal;
  white-space: nowrap;
}

.pd-title {
  left: calc(61px * var(--scale));
  top: calc(42px * var(--scale));
  width: calc(107px * var(--scale));
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  cursor: grab;
  user-select: none;
  -webkit-user-select: none;
  font-size: calc(10px * var(--scale));
  color: #000;
}

.pd-title::-webkit-scrollbar {
  display: none;
}

.pd-title.is-dragging {
  cursor: grabbing;
}

.pd-title-line {
  display: inline-block;
  white-space: nowrap;
}

.pd-title-status {
  font-size: 0.5em;
  vertical-align: baseline;
  color: inherit;
  margin-left: calc(2px * var(--scale));
}

/* The stage-wide img rule (.home-screen img) makes every
   sprite display: block, and it outranks a lone class —
   so these icons were quietly block boxes all along:
   each one dropped onto its own line at the title's left
   edge instead of sitting in the text. (The first worm's
   wide left margin happened to park it near the (bud)
   label for short names, but a second worm landed a full
   line lower, at the far left — his screenshot caught
   it.) inline-block on this stronger selector puts the
   icons back in the title line. */
.pd-dialog .pd-title-icon {
  display: inline-block;
  width: auto;
  image-rendering: pixelated;
}

/* Both icons render at their natural 16-unit size, and
   their margins cancel the transparent padding inside
   the sprite canvas, so the VISIBLE ink lands exactly
   2 units right of the text before it with its bottom
   edge on the text's baseline. The bee's ink sits 6 in
   from the left and 6 up from the bottom of its canvas;
   the worm's ink sits 5 in and 7 up. The bee's right
   margin cancels its left one, so the (bud) text after
   it does not move. (The earlier +20-right / up-shift
   nudges were steering the broken block layout above —
   they are superseded by this fix.) */
.pd-title-icon--bee {
  height: calc(16px * var(--scale));
  margin-left: calc(-4px * var(--scale));
  margin-right: calc(-6px * var(--scale));
  vertical-align: calc(-6px * var(--scale));
}

.pd-title-icon--worm {
  height: calc(16px * var(--scale));
  margin-left: calc(-3px * var(--scale));
  vertical-align: calc(-7px * var(--scale));
}

/* A stacked worm after the first sits with its visible
   ink exactly 2 units right of the previous worm's ink
   (at his word): the pitch is 8 — the 16-wide box minus
   this 8 — and the ink runs 5..11 inside the box, so
   8 + 5 − 11 = 2. */
.pd-title-icon--worm.pd-title-icon--stack {
  margin-left: calc(-8px * var(--scale));
}

.pd-repeat {
  left: calc(61px * var(--scale));
  top: calc(53px * var(--scale));
  font-size: calc(7px * var(--scale));
  color: #000;
}

/* Each streak box's date label, sitting just above its box
   (where the lone "today" label used to sit above the last
   box), centred on the box. The top is set so the bottom
   of the text sits exactly 2 units above the box's top:
   in Tiny5 the baseline rests 0.875 × the font size below
   the label's top, so at size 5 that is 4.375 down, and
   -6.375 + 4.375 = -2. */
.pd-streak-label {
  position: absolute;
  left: 0;
  top: calc(-6.375px * var(--scale));
  width: 100%;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  line-height: normal;
  white-space: nowrap;
  text-align: center;
  font-size: calc(5px * var(--scale));
  color: #bda499;
}

/* "this wk" / "last wk" labels (weekly habits with one
   due day): at the normal label size the words would run
   about 16 units wide — wider than one box. At 3.3 they
   measure 10.31 units, inside one 11-wide box (the same
   width the full "this week" / "last week" took at 2.5).
   The top keeps the text's bottom 2 units above the box,
   like every label: -4.8875 + 0.875 × 3.3 = -2. */
.pd-streak-label--week {
  font-size: calc(3.3px * var(--scale));
  top: calc(-4.8875px * var(--scale));
}

.pd-streak {
  margin: 0;
  padding: 0;
  list-style: none;
}

.pd-streak-day {
  position: absolute;
  top: calc(70px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
}

.pd-streak-day img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* The watering can's target day in the details popup:
   while a can pick is showing the plant, the missed
   day's box is clickable — hovering grows its X sprite
   — and a down arrow bobs above the box, pointing at
   it. Clicking the box marks the day as watered. */
.pd-streak-day--can-target {
  cursor: pointer;
}

.pd-streak-day--can-target > img:not(.can-x-arrow) {
  transition: transform 0.15s ease;
}

.pd-streak-day--can-target:hover > img:not(.can-x-arrow) {
  transform: scale(1.3);
}

.can-x-arrow {
  position: absolute;
  left: calc(1px * var(--scale));
  bottom: calc(100% + 4px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  pointer-events: none;
  animation: hint-bob 2s steps(1) infinite;
}

.pd-streak-day--1 {
  left: calc(72px * var(--scale));
}

.pd-streak-day--2 {
  left: calc(84px * var(--scale));
}

.pd-streak-day--3 {
  left: calc(96px * var(--scale));
}

.pd-streak-day--4 {
  left: calc(108px * var(--scale));
}

.pd-streak-day--5 {
  left: calc(120px * var(--scale));
}

.pd-streak-day--6 {
  left: calc(132px * var(--scale));
}

.pd-streak-day--7 {
  left: calc(144px * var(--scale));
}

.pd-streak-day--8 {
  left: calc(156px * var(--scale));
}

.pd-water {
  position: absolute;
  left: calc(90px * var(--scale));
  top: calc(80px * var(--scale));
  width: calc(56px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background: url("assets/water-button.png") center / contain no-repeat !important;
  cursor: pointer;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  transition: transform 0.1s ease, filter 0.15s ease;
}

.pd-water:hover {
  transform: scale(1.04);
}

.pd-water:active {
  transform: scale(0.96);
}

.pd-water:focus-visible {
  outline: 1px dashed #000;
  outline-offset: 1px;
}

.pd-water.is-watered {
  filter: grayscale(0.35) opacity(0.75);
}

.pd-actions {
  position: absolute;
  left: calc(146px * var(--scale));
  top: calc(98px * var(--scale));
  white-space: pre;
  font-family: "Tiny5", monospace;
  font-size: calc(5px * var(--scale));
  line-height: normal;
  color: #bda499;
}

/* "unwater" sits left of the water button, clear of the streak
   row (y 70-81) and the title/repeat text above. Right-anchored so
   its right edge stays just left of the water button.
   Explicit Tiny5 font: unlike edit/remove it is a direct child of
   .pd-content, not .pd-actions, so it cannot inherit the font from
   there — without this it fell back to the browser default serif. */
.pd-unwater {
  position: absolute;
  right: calc(147px * var(--scale) - 4px);
  top: calc(98px * var(--scale));
  padding: 0;
  border: 0;
  background: none;
  font-family: "Tiny5", monospace;
  font-size: calc(5px * var(--scale));
  line-height: normal;
  color: #bda499;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.12s ease;
}

.pd-edit,
.pd-remove {
  padding: 0;
  border: 0;
  background: none;
  font-family: inherit;
  font-size: inherit;
  color: inherit;
  cursor: pointer;
  line-height: inherit;
  white-space: nowrap;
  transition: color 0.12s ease;
}

/* The popup's close x: his tiny-x sprite, at the
   card's top-right corner (the visible ink runs
   52..187 across and starts at 31 down in the 236x124
   dialog). The sprite's canvas is 55x55 with its ink
   centred at 25x25, so an 8.4-unit box (the original
   12 units at 0.7x, at his word) shows the x itself
   at about 3.7 units across. */
.pd-close {
  position: absolute;
  right: calc(56px * var(--scale));
  top: calc(42px * var(--scale));
  width: calc(8.4px * var(--scale));
  height: calc(8.4px * var(--scale));
  padding: 0;
  border: 0;
  background: url("assets/ui-tiny-x.png") center / contain no-repeat;
  cursor: pointer;
  transition: filter 0.12s ease;
}

.pd-close:hover {
  filter: brightness(0.55);
}

/* The x follows the card's top-right corner in every
   orientation (measured from the popup sprites): flipped
   sideways, the body's right edge sits at 184 instead of
   187, so the x moves 3 units left with it; flipped
   vertically, the body's top edge sits at about 15
   instead of 37, so the x moves up 22. */
.pd-dialog.pd-flip-x .pd-close {
  right: calc(59px * var(--scale));
}

.pd-dialog.pd-flip-y .pd-close {
  top: calc(20px * var(--scale));
}

.pd-edit:hover {
  color: #000;
}

.pd-edit:focus-visible {
  outline: 1px dashed #000;
  outline-offset: 1px;
}

.pd-remove:hover {
  color: #000;
}

.pd-unwater:hover {
  color: #000;
}

.pd-unwater:focus-visible {
  outline: 1px dashed #000;
  outline-offset: 1px;
}

.pd-remove.is-confirming,
.pd-remove.is-confirming:hover {
  color: #e05656;
}

.pd-remove:focus-visible {
  outline: 1px dashed #e05656;
  outline-offset: 1px;
}

/* Watering Animation */
.watering-anim {
  position: absolute;
  inset: 0;
  overflow: visible;
  pointer-events: none;
  z-index: 30;
}

.water-drop {
  position: absolute;
  top: calc(-16px * var(--scale));
  width: calc(1px * var(--scale));
  height: calc(2.5px * var(--scale));
  background: #5caef8;
  border-radius: 1px;
  opacity: 0;
  animation: water-fall 0.65s cubic-bezier(0.55, 0.055, 0.675, 0.19) forwards;
}

@keyframes water-fall {
  0% {
    opacity: 0;
    transform: translateY(0);
  }

  25% {
    opacity: 0.95;
  }

  85% {
    opacity: 0.95;
    transform: translateY(calc(30px * var(--scale)));
  }

  100% {
    opacity: 0;
    transform: translateY(calc(34px * var(--scale))) scaleX(2) scaleY(0.4);
  }
}

/* Sparkle Animation */
/* The bee: a rare visitor that shows up when the site is
   opened during a bee time (see the bee code below). It
   hovers over a flower; clicking it sends it to the next
   one. Its floating drift is driven from JS (beeHoverTick)
   so it can face the way it drifts; the flight animation
   owns the button's transform while it flies. */
.bee {
  position: absolute;
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  z-index: 65;
}

.bee img {
  width: 100%;
  height: 100%;
  display: block;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* The butterfly: a third rare visitor on the bee's
   schedule (see the butterfly code below). It flits from
   flower to flower on its own; clicking it pays dew
   drops — 3, plus 3 more for every flower it has flown
   around — and sends it away. Its drift and flights are
   driven from JS, like the bee's. */
.butterfly {
  position: absolute;
  width: calc(20px * var(--scale));
  height: calc(20px * var(--scale));
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  z-index: 65;
}

/* The butterfly's sprite: his butterfly2.png, a strip
   of five 40x40 frames of one wing flap. The frames are
   bigger than the old 16x16 sprite, so the butterfly
   wears them at half size (at his word): a 20-unit box,
   each frame scaled to fill it. The flap plays (five
   frames forth and back, 0.1s a frame) while the
   butterfly is flying. */
.bf-sprite {
  width: 100%;
  height: 100%;
  display: block;
  background-image: url("assets/butterfly2.png");
  background-size: calc(100px * var(--scale)) calc(20px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  animation: bf-flap 0.4s steps(4) infinite alternate;
}

@keyframes bf-flap {
  from { background-position: 0 0; }
  to { background-position: calc(-80px * var(--scale)) 0; }
}

/* During the click bounce the flap stops and the
   sprite holds its first frame. (While it floats
   around a flower the flap keeps playing, at his
   word.) */
.butterfly.is-resting .bf-sprite {
  animation: none;
  background-position: 0 0;
}

/* The progress bar for a float around a flower (his
   butterfly-bar.png: thirteen 16x16 frames of a bar
   filling with yellow, shown at native size). It is a
   stage element of its own — centred on the pot, above
   the butterfly, and held still while the butterfly
   drifts under it; its position is set when the float
   starts. It plays ONCE over exactly the float's
   length — the duration is set from the float's rolled
   length when the float starts — stepping frame by
   frame and ending full. */
.bf-bar {
  position: absolute;
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  display: none;
  z-index: 66;
  pointer-events: none;
  background-image: url("assets/butterfly-bar.png");
  background-size: calc(208px * var(--scale)) calc(16px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.bf-bar.is-on {
  display: block;
  animation: bf-bar-fill 5s steps(12) forwards;
}

/* The specks of the collecting animation that follows
   a finished bar (drop2.png / drop3.png — a single
   pixel of ink in a 16-unit box each): a scatter of
   them fades in around the butterfly and is sucked
   into it — their paths are worked out per tick in
   positionBfDrop. */
.bf-drop {
  position: absolute;
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  z-index: 66;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* One sparkle of the burst that plays as the butterfly
   starts moving again after collecting: sparkle1 /
   sparkle2 scaled by the same x0.5 as the butterfly
   itself (at his word) — their 32x32 canvases in a
   16-unit box, centred on the burst point by the
   negative margins — twinkling with the plants'
   fade-and-drift. */
.bf-sparkle {
  position: absolute;
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  margin-left: calc(-8px * var(--scale));
  margin-top: calc(-8px * var(--scale));
  z-index: 66;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  animation: sparkle-fade-shift 1.35s ease-out both;
}

/* The hover name tag (his ui-popup-name sprites): a
   small popup that shows a plant's or bin flower's name
   while the pointer hovers over it. Same 236x124 box as
   the details popup; the sprite inside flips with the
   item's location (see namePopupConfig), and the name
   itself is positioned in the flipped body's coordinates
   so it always reads the right way round. It never takes
   pointer events — hovering is tracked from the pointer's
   position, and clicking still opens the item's own
   screen underneath. */
.name-popup {
  position: absolute;
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  z-index: 68;
  pointer-events: none;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.15s ease-out, visibility 0.15s;
}

.name-popup.is-on {
  opacity: 1;
  visibility: visible;
}

.np-bg {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-repeat: no-repeat;
  background-size: 100% 100%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.name-popup.np-flip-x .np-bg {
  transform: scaleX(-1);
}

.name-popup.np-flip-y .np-bg {
  transform: scaleY(-1);
}

.name-popup.np-flip-x.np-flip-y .np-bg {
  transform: scale(-1, -1);
}

/* The name sits centred in the sprite's body (ink x
   88..150, y 38..45, measured), keeping a 4-unit
   margin from the body's edges on the left and right
   (at his word); the flip variants centre it in the
   mirrored body instead. The font is the game's own
   — Tiny5 at 5 units (at his word) — and a name
   longer than the margined width scrolls inside the
   tag, like the details popup's title. */
.np-name {
  position: absolute;
  left: calc(92px * var(--scale));
  top: calc(37px * var(--scale)); /* raised 1 unit (at his word) */
  width: calc(55px * var(--scale));
  height: calc(8px * var(--scale));
  line-height: calc(8px * var(--scale));
  font-family: "Tiny5", monospace;
  font-size: calc(5px * var(--scale));
  color: #000;
  text-align: center;
  white-space: nowrap;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  text-overflow: ellipsis;
  pointer-events: none;
}

.name-popup.np-flip-x .np-name {
  left: calc(89px * var(--scale));
}

.name-popup.np-flip-y .np-name {
  top: calc(79px * var(--scale));
}

@keyframes bf-bar-fill {
  from { background-position: 0 0; }
  to { background-position: calc(-192px * var(--scale)) 0; }
}

/* The devshowpoint marker: a plain red dot on the point
   the butterfly is chasing (see toggleBfPoint). */
.dev-hitbox {
  position: absolute;
  border: calc(1px * var(--scale)) solid #ff3b30;
  box-sizing: border-box;
  z-index: 67;
  pointer-events: none;
}

/* The devshowlayer label: the item's layer (z-index)
   number at its hitbox's top right corner. */
.dev-layer {
  position: absolute;
  transform: translate(50%, -50%);
  font-family: "Tiny5", monospace;
  font-size: calc(7px * var(--scale));
  line-height: 1;
  color: #ff3b30;
  text-shadow: calc(1px * var(--scale)) 0 #fff, calc(-1px * var(--scale)) 0 #fff, 0 calc(1px * var(--scale)) #fff, 0 calc(-1px * var(--scale)) #fff;
  z-index: 68;
  pointer-events: none;
}

/* The devseeexample close label: black Tiny5 text at
   the bottom centre while the example garden shows;
   clicking it closes the example (his word). */
.example-close {
  position: absolute;
  left: 50%;
  bottom: calc(4px * var(--scale));
  transform: translateX(-50%);
  padding: 0;
  border: 0;
  background: transparent;
  font-family: "Tiny5", monospace;
  font-size: calc(10px * var(--scale));
  line-height: 1;
  color: #000;
  cursor: pointer;
  z-index: 68;
}

/* The marquee multi-move tool (his word): the drag
   rectangle on empty space, and the outline each
   selected item's grab hitbox wears. */
.marquee-rect {
  position: absolute;
  border: calc(1px * var(--scale)) dashed #fff;
  background: rgba(255, 255, 255, 0.18);
  box-sizing: border-box;
  z-index: 66;
  pointer-events: none;
}
.marquee-selected-box {
  position: absolute;
  border: calc(1px * var(--scale)) dashed #fff;
  box-sizing: border-box;
  z-index: 65;
  pointer-events: none;
}
/* Resize handles on a lone marquee-selected shelf
   (his word): drag an edge or corner to stretch it. */
.marquee-resize-handle {
  position: absolute;
  width: calc(2.5px * var(--scale));
  height: calc(2.5px * var(--scale));
  background: #fff;
  border: calc(0.75px * var(--scale)) solid #8b7367;
  box-sizing: border-box;
  z-index: 67;
  touch-action: none;
}
.marquee-resize-handle[data-handle="n"],
.marquee-resize-handle[data-handle="s"] { cursor: ns-resize; }
.marquee-resize-handle[data-handle="e"],
.marquee-resize-handle[data-handle="w"] { cursor: ew-resize; }
.marquee-resize-handle[data-handle="nw"],
.marquee-resize-handle[data-handle="se"] { cursor: nwse-resize; }
.marquee-resize-handle[data-handle="ne"],
.marquee-resize-handle[data-handle="sw"] { cursor: nesw-resize; }
.bf-point {
  position: absolute;
  width: calc(3px * var(--scale));
  height: calc(3px * var(--scale));
  background: #ff3b30;
  border-radius: 50%;
  z-index: 66;
  pointer-events: none;
}

/* The worm: a second rare visitor (see the worm code).
   Its crawl is a 20-frame strip shown through a one-frame
   window; the frame step and the movement are driven
   together from JS (wormTick). */
.worm {
  position: absolute;
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  z-index: 40;
}

/* A clicked worm pauses and bounces before setting off,
   with the currency pill's own pop (and its 60ms pause
   before the bounce, as the animation's delay). */
.worm.is-clicked {
  animation: dew-pill-pop 0.35s ease 0.06s;
}

/* The butterfly's click bounce: the same pop as the
   worm's, during its click pause (see clickButterfly).
   The pop scales around the visible sprite's centre,
   not the box's: the ink sits at (3,2)-(11,12) of the
   16x16 canvas, so its centre is 7.5/16 across and down. */
.butterfly.is-clicked {
  animation: dew-pill-pop 0.35s ease 0.06s;
  /* The pop grows around the sprite's visible centre:
     frame 0's ink centres at (23, 17) of its 40x40. */
  transform-origin: 57.5% 42.5%;
}

/* The same bounce, played as it collects the specks at
   the end of a float. */
.butterfly.is-collect {
  animation: dew-pill-pop 0.35s ease 0.06s;
  transform-origin: 57.5% 42.5%;
}

.worm-frame {
  position: absolute;
  left: 0;
  top: 0;
  width: 100%;
  height: 100%;
  background-image: url("assets/worm.png");
  background-size: calc(320px * var(--scale)) calc(16px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.sparkle-anim {
  position: absolute;
  inset: 0;
  overflow: visible;
  pointer-events: none;
  z-index: 35;
}

.sparkle {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(32px * var(--scale));
  margin-left: calc(-16px * var(--scale));
  margin-top: calc(-16px * var(--scale));
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  animation: sparkle-fade-shift 1.35s ease-out forwards;
}

@keyframes sparkle-fade-shift {
  0% {
    opacity: 0;
    transform: translate(0, 0);
  }

  33.33% {
    opacity: 1;
  }

  57.33% {
    opacity: 1;
  }

  100% {
    opacity: 0;
    transform: translate(var(--dx, 0px), var(--dy, 0px));
  }
}

/* No fixed responsive scale steps: fitStage() in index.html sets
   --scale from the real window size, so every window size fits. */

/* Bins on the shelf: a 32x48 jar sprite (the position is set
   from JS: left on a shelf slot, top 14 above the row so the
   jar lands on the shelf line). A bin with a flower wears the
   placeholder flower sprite (the jar with its stem) instead. */
.bin {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(48px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/bin.png");
  background-position: bottom center;
  background-size: contain;
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  /* Left/top animate to the resolved spot on drop, like the
     pots; disabled while dragging. Pointer Events drive the
     drag, so touch must not scroll and text must not select. */
  transition: left 0.18s ease, top 0.18s ease;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.bin.has-flower {
  background-image: url("assets/bin-yellow-flower.png");
}

/* The white flower's jar — same shape, its own sprite. (The
   stem rule below still wins when both classes are on: it
   comes later at the same specificity.) */
.bin.has-flower.is-white {
  background-image: url("assets/bin-white-flower.png");
}

/* The blue flower's jar — same shape, its own sprite. */
.bin.has-flower.is-blue {
  background-image: url("assets/bin-blue-flower.png");
}

/* Every petal picked: only the stem is left in the jar. */
.bin.has-flower.is-stem {
  background-image: url("assets/bin-stem.png");
}

.bin:focus-visible {
  outline: 2px dashed #000;
  outline-offset: 2px;
}

.bin.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}

/* The blocked-drop outline hugs the visible jar: ink 6x10 at
   (13, 38) of the 32x48 sprite, flush with its bottom. */
.bin.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  left: calc(13px * var(--scale));
  bottom: calc(0px * var(--scale));
  width: calc(6px * var(--scale));
  height: calc(10px * var(--scale));
  outline: 2px dashed #e05656;
}
/* Flower up: ink 8x16 at (11,32); stem: 6x13 at (13,35). */
.bin.has-flower.is-dragging.is-blocked::after {
  left: calc(11px * var(--scale));
  width: calc(8px * var(--scale));
  height: calc(16px * var(--scale));
}
.bin.has-flower.is-stem.is-dragging.is-blocked::after {
  left: calc(13px * var(--scale));
  width: calc(6px * var(--scale));
  height: calc(13px * var(--scale));
}

/* Watering cans on the shelf: a shelf item like the pots
   and bins — bought in the shop, placed on a shelf row,
   and dragged around the same way. Clicking one starts a
   pick: water a plant whose previous due day went
   unwatered, and that due date is marked as watered (see
   the can code below). */
.can {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/watering-can2.png");
  background-position: bottom center;
  /* His watering-can2 sprite at x1 (its natural 17 units),
     not stretched across the box (at his word). */
  background-size: calc(17px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  transition: left 0.18s ease, top 0.18s ease;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.can:focus-visible {
  outline: 2px dashed #000;
  outline-offset: 2px;
}

/* The can's pick: a "choose a plant to water" prompt
   floating above the can (its bottom 5 units above
   the can's ink, centred on the can) and a down arrow
   over each plant that can take the watering (its
   bottom 3 units above the plant's highest visible
   pixel). The prompt shifts — sideways first, then
   up — so it never overlaps an arrow or a plant.
   Both are click-through — the pick's clicks are
   caught at the document level. */
.can-prompt {
  position: absolute;
  z-index: 67;
  transform: translate(-50%, -100%);
  font-family: "Tiny5", monospace;
  font-size: calc(5px * var(--scale));
  line-height: 1;
  color: #000;
  white-space: nowrap;
  pointer-events: none;
  /* Bobbing like the tutorial text (hint-bob), with the
     centring baked into the keyframes. */
  animation: can-bob 2s steps(1) infinite;
}

@keyframes can-bob {
  0%,
  100% {
    transform: translate(-50%, -100%);
  }

  50% {
    transform: translate(-50%, calc(-100% - 1px * var(--scale)));
  }
}

.can-arrow {
  position: absolute;
  z-index: 66;
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  /* Bobbing like the tutorial text. */
  animation: hint-bob 2s steps(1) infinite;
}

.can.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}

/* The blocked-drop outline matches the can's hitbox
   exactly (CAN_INK: 10x7 at (11.5,25)). */
.can.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  left: calc(11.5px * var(--scale));
  bottom: calc(0px * var(--scale));
  width: calc(10px * var(--scale));
  height: calc(7px * var(--scale));
  outline: 2px dashed #e05656;
}

/* Clocks on the shelf: a shelf item like the pots, bins
   and cans — bought in the shop, placed on a shelf row,
   and dragged around the same way. His clock.png is a
   16x16 sprite (ink 13x13 at (2,3), the centre pin at
   (8,9), ticks 3 units out) shown at x1, centred in
   the 32x32 box and flush with its bottom, so the face
   sits at left 8, top 16 and the pin lands at (16, 25)
   in the box. The hands are his hour-hand.png (ink 1x3
   at (8,13)) and minute-hand.png (ink 1x5 at (8,11))
   in 16x16 canvases drawn pointing up from the
   canvas's bottom centre. Each hand element sits so
   the hand's bottom pixel lies exactly on the pin
   pixel, and it turns about that pixel's centre
   (transform-origin 53.125% 96.875% — the centre of
   the bottom ink pixel, x 8.5, y 15.5 of the canvas):
   rotate(0) is 12 o'clock. The hands are scaled to
   the smaller face (see makeClockHands). */
.clock {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  cursor: pointer;
  transition: left 0.18s ease, top 0.18s ease;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.clock-face {
  position: absolute;
  left: calc(8px * var(--scale));
  top: calc(16px * var(--scale));
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.clock-hand {
  position: absolute;
  left: calc(8px * var(--scale));
  top: calc(10px * var(--scale));
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  transform-origin: 53.125% 96.875%;
  pointer-events: none;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

/* In the shop's info frame the face stands at left 10,
   top 17 (see openShopInfo), so the hands shift with it. */
.shop-info-itembox .clock-hand {
  left: calc(10px * var(--scale));
  top: calc(11px * var(--scale));
}

/* In the shop grid the generic .shop-item img rule
   (width/height 100%) outranks .clock-hand and would
   stretch the hands across the whole item box; keep
   them at their natural 16 units. */
.shop-item .clock-hand {
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
}

.clock.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}
.is-rider-lifted {
  transform: translateY(calc(-2px * var(--scale)));
}

/* The blocked-drop outline hugs the clock's ink (13x13 at
   (10,19)). */
.clock.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  left: calc(10px * var(--scale));
  bottom: calc(0px * var(--scale));
  width: calc(13px * var(--scale));
  height: calc(13px * var(--scale));
  outline: 2px dashed #e05656;
}

/* Candles on the shelf: a shelf item like the cans and
   clocks — bought in the shop, placed on a shelf row,
   and dragged around the same way. His candle.png is a
   16x16 sprite (ink 3x14 at (6,2)) shown at x1, centred
   in the 32x32 box and flush with its bottom, so its
   ink lands at (14, 18), 3x14. */
.candle {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/candle.png");
  background-position: bottom center;
  background-size: calc(16px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  transition: left 0.18s ease, top 0.18s ease;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.candle.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}

/* The blocked-drop outline hugs the candle's ink (3x14
   at (14,18)). */
.candle.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  left: calc(14px * var(--scale));
  bottom: calc(0px * var(--scale));
  width: calc(3px * var(--scale));
  height: calc(14px * var(--scale));
  outline: 2px dashed #e05656;
}

/* Short candles on the shelf: a shelf item like the
   candles — bought in the shop, placed on a shelf row,
   and dragged around the same way. His candle-short.png
   is a 16x16 sprite (ink 5x11 at (5,5)) shown at x1,
   centred in the 32x32 box and flush with its bottom,
   so its ink lands at (13, 21), 5x11. */
.candle-short {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/candle-short.png");
  background-position: bottom center;
  background-size: calc(16px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  transition: left 0.18s ease, top 0.18s ease;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}

.candle-short.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}

/* The blocked-drop outline hugs the short candle's ink
   (5x11 at (13,21)). */
.candle-short.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  left: calc(13px * var(--scale));
  bottom: calc(0px * var(--scale));
  width: calc(5px * var(--scale));
  height: calc(11px * var(--scale));
  outline: 2px dashed #e05656;
}

/* Dried flowers on the wall: bought in the shop and
   hung anywhere, like the triangle banner — no shelf
   snap, they stay where they are dropped, behind the
   pots. His dried-flowers.png is a 32x48 sprite (ink
   21x29 at (6,18)) shown at x1. */
.dried-flowers {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(48px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/dried-flowers.png");
  background-size: calc(32px * var(--scale)) calc(48px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  z-index: 0;
}
.dried-flowers.is-dragging {
  cursor: grabbing;
  /* Stays at the back while dragging too, like the banner. */
}

/* The candles' flame: his flame.png is an eight-frame
   strip (40x16, frames 5 wide, the flame ink 3x5 at
   each frame's bottom). The element shows the first
   frame only (no animation, his word), centred on the
   wick with its bottom on the wick's top. */
.candle-flame {
  position: absolute;
  width: calc(5px * var(--scale));
  height: calc(5px * var(--scale));
  background-image: url("assets/flame.png");
  background-size: calc(40px * var(--scale)) calc(16px * var(--scale));
  background-position: calc(0px * var(--scale)) calc(-11px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: none;
}
/* A transparent yellow glow orb around the flame (his
   word), fading out from the flame's centre, pulsing
   gently. Shelf only — not in the shop. The glow and
   the candle/lamp sit on the same layer, following
   the same layer logic as any other item (his word):
   syncGlowLayer gives the clip the source's normal
   tier (row / stacked / front-of-shelf); only an
   actual move of the source re-appends clip then
   source, so within that tier the glow paints over
   neighbouring items and the source over its own
   glow. Candle glow never shines on a candle or
   short candle (his word): within a tier every
   candle glow clip is kept before every candle
   element in DOM order (orderCandleGlowClips), so
   candle sprites always paint over candle glow.
   Only clips ever move for this — never candles —
   so no candle is pushed over a non-candle item
   moved later than it.
   The gradient keeps its
   original colours and alphas exactly, so over the
   background it looks as it always did; a screen
   blend would pale it (screen can only lighten, and
   the original warm tint darkens the blue channel
   of the cream wall). The glow sits in a .glow-clip
   layer whose height ends
   1 unit below the background shelf board's top
   for its row (board top y 53/113 in the backdrop,
   clip y 54/114), so the glow shows 1 unit onto
   the board and no further below that shelf (his
   word) — the overflow cut also
   holds through the pulse scale. */
.glow-clip {
  position: absolute;
  left: 0;
  top: 0;
  width: var(--stage-w);
  overflow: hidden;
  pointer-events: none;
}
.candle-glow {
  position: absolute;
  width: calc(28px * var(--scale));
  height: calc(28px * var(--scale));
  transform: translate(-50%, -50%);
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 214, 90, 0.55) 0%, rgba(255, 190, 60, 0.25) 40%, rgba(255, 180, 50, 0) 70%);
  pointer-events: none;
  animation: candle-glow-pulse 2.4s ease-in-out infinite;
}
@keyframes candle-glow-pulse {
  0%, 100% { transform: translate(-50%, -50%) scale(1); }
  50% { transform: translate(-50%, -50%) scale(1.15); }
}
.candle .candle-flame {
  left: calc(13px * var(--scale));
  top: calc(18px * var(--scale));
}
.candle-short .candle-flame {
  left: calc(13px * var(--scale));
  top: calc(21px * var(--scale));
}

/* Lamps on the shelf: a shelf item like the candles.
   His lamp1.png is a 32x32 sprite (ink 14x19 at
   (9,13)) shown at x1 in the 32x32 box. */
.lamp {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/lamp1.png");
  background-position: bottom center;
  background-size: calc(32px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  transition: left 0.18s ease, top 0.18s ease;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}
.lamp.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}
/* The blocked-drop outline matches the lamp's hitbox
   exactly (LAMP_INK: 10x25 at (14,7); facing right the
   hitbox sits at x11). */
.lamp.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  left: calc(14px * var(--scale));
  bottom: calc(0px * var(--scale));
  width: calc(10px * var(--scale));
  height: calc(25px * var(--scale));
  outline: 2px dashed #e05656;
}
.lamp.is-right.is-dragging.is-blocked::after {
  left: calc(11px * var(--scale));
}
/* Shelves on the shelf (his word): a stackable shelf
   item like the clock. His shelf-shelf.png is a 48x32
   sprite (ink 28x5 at (10,27)) shown at x1; its size
   is adjustable (see shelfW/shelfH). */
.shelf-item {
  position: absolute;
  width: calc(48px * var(--scale));
  height: calc(32px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  /* Slices never paint outside the box: a resized
     shelf cannot leave a second copy of itself
     spilling past its own edges (his report). */
  overflow: hidden;
  cursor: pointer;
  transition: left 0.18s ease, top 0.18s ease;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
}
/* No top transition while resizing: height changes
   instantly, so a lagging top would make the feet
   dip below the row and settle back (his word:
   the bottom of the feet don't move). */
.shelf-item.is-resizing {
  transition: none;
  will-change: left, top, width, height;
}
.shelf-item.is-dragging {
  z-index: 50;
  cursor: grabbing;
  transition: none;
  transform: translateY(calc(-2px * var(--scale)));
}
.shelf-item.is-dragging.is-blocked::after {
  content: "";
  position: absolute;
  left: calc(var(--shelf-ink-x, 10px) * var(--scale));
  bottom: calc(0px * var(--scale));
  width: calc(var(--shelf-ink-w, 28px) * var(--scale));
  height: calc(var(--shelf-ink-h, 6px) * var(--scale));
  outline: 2px dashed #e05656;
}
/* The taller second shelf (his shelf-shelf2.png, ink
   20x14 at (14,18), also 48 wide). */
/* Board and legs are separate layers (his word):
   vertical resize grows/shrinks only the legs, the
   board keeps its natural 3-unit thickness.
   Horizontally each layer is three slices (his
   word): only the centre 4 units of the sprite
   grow/shrink, the ends keep natural width.
   Sizes and slice offsets are set from JS in
   setShelfPos. */
.shelf-board, .shelf-legs {
  position: absolute;
  left: 0;
  overflow: hidden;
  transition: none;
  pointer-events: none;
}
.shelf-slice {
  position: absolute;
  top: 0;
  height: 100%;
  background-image: url("assets/shelf-shelf.png");
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  transition: none;
  pointer-events: none;
}
.shelf-item.is-variant2 .shelf-slice {
  background-image: url("assets/shelf-shelf2.png");
}
.shelf-item.is-variant2.is-dragging.is-blocked::after {
  left: calc(var(--shelf-ink-x, 14px) * var(--scale));
  width: calc(var(--shelf-ink-w, 20px) * var(--scale));
  height: calc(var(--shelf-ink-h, 14px) * var(--scale));
}
/* The lamp's light: a cone of transparent yellow
   widening downward from the bulb (his word). Shelf
   only, on the same layer as the lamp itself, like
   the candle glow (same .glow-clip shelf cut,
   original colours and alphas kept exactly). */
.lamp.is-right {
  background-image: url("assets/lamp1-right.png");
}
.lamp-glow {
  position: absolute;
  width: calc(17px * var(--scale));
  height: calc(23px * var(--scale));
  transform: translateX(-50%);
  clip-path: polygon(35% 0, 65% 0, 85% 100%, 15% 100%);
  background: linear-gradient(to bottom, rgba(255, 220, 110, 0.68) 0%, rgba(255, 195, 70, 0.32) 55%, rgba(255, 180, 50, 0) 100%);
  pointer-events: none;
  animation: lamp-glow-pulse 2.4s ease-in-out infinite;
}
@keyframes lamp-glow-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.82; }
}

/* Hanging plants on the wall: bought in the shop and
   hung anywhere — no shelf snap, they stay where they
   are dropped, in front of the pots (his word).
   His hanging-plant1.png is a 32x72 sprite (ink 23x62
   at (5,5)) shown at x1. */
.hanging {
  position: absolute;
  width: calc(32px * var(--scale));
  height: calc(72px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/hanging-plant1.png");
  background-size: calc(32px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  z-index: 20;
}
.hanging.is-dragging {
  cursor: grabbing;
}

/* Triangle banners on the wall: bought in the shop and
   hung anywhere — no shelf snap, they stay where they
   are dropped. His triangle-bannar.png is a 96x48
   sprite (ink 85x17 at (6,24)) shown at x1. They hang
   behind the pots. */
.banner {
  position: absolute;
  width: calc(96px * var(--scale));
  height: calc(48px * var(--scale));
  padding: 0;
  border: 0;
  background-color: transparent;
  background-image: url("assets/triangle-bannar.png");
  background-size: calc(96px * var(--scale));
  background-repeat: no-repeat;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  cursor: pointer;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-touch-callout: none;
  z-index: 0;
}
.banner.is-dragging {
  cursor: grabbing;
  /* Stays at the back while dragging too (his word). */
}





/* Add Flower menu: the Add Plant modal's frame with its own
   spacing — no repeat row, so "Customize flower" sits where
   the repeat row would be, and the picker arrows drop to the
   flower row. */
.af-modal .ap-label--choose {
  top: calc(44px * var(--scale));
}

/* The flower name field sits 1 unit up and 4 units right of
   where the plant name field sits in Add Plant. */
.af-modal .ap-input {
  left: calc(var(--stage-w) * 0.2 + 14.8px * var(--scale));
  top: calc(31px * var(--scale));
}

.af-modal .ap-arrow {
  top: calc(84px * var(--scale));
}

/* Flower choices in the picker: one 32x48 jar-and-flower
   sprite per type, side by side in the carousel viewport
   like the plant choices (each type's rule below gives its
   button a left at the same 36-unit pitch; the pair is
   centred as a group). The selected flower lifts, like
   the plants do. */
.af-flower {
  position: absolute;
  left: calc(72px * var(--scale));
  top: calc(35px * var(--scale));
  width: calc(32px * var(--scale));
  height: calc(62px * var(--scale));
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
  transition: transform 1.2s cubic-bezier(0.16, 1, 0.3, 1);
  /* The button is 32x62 but the jar's ink is only 8x16 of its
     32x48 sprite (at x 11..19, y 32..48), which renders at the
     button's bottom — so clicks count only on the visible
     flower: the clip window ends on the ink's outer edges
     (x 11..19 of 32; y 46..62 of the 62-tall button). */
  clip-path: inset(74.19% 40.625% 0% 34.375%);
}

.af-flower.is-selected {
  transform: translateY(calc(-5px * var(--scale)));
}

.af-flower-sprite {
  position: absolute;
  left: 0;
  bottom: 0;
  width: 100%;
  height: auto;
  display: block;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.af-flower--placeholder {
  left: calc(36px * var(--scale));
}

.af-flower--white {
  left: calc(72px * var(--scale));
}

.af-flower--blue {
  left: calc(108px * var(--scale));
}

/* "How does this method work?" sits next to the Add Flower
   title, in the remove button's small beige style. Clicking
   it plants an "example" flower in an empty bin and starts
   the tutorial inside the bin page. */
.af-howto {
  position: static;
  margin: 0;
  padding: 0;
  border: 0;
  background: none;
  font-family: "Tiny5", monospace;
  font-size: calc(5px * var(--scale));
  line-height: normal;
  color: #bda499;
  cursor: pointer;
  white-space: nowrap;
  transition: color 0.15s ease;
}

.af-howto:hover {
  color: #000;
}

/* Bin flower page: full-panel layers (the jar drawing and one
   layer per petal still on the flower), the month/day columns
   on either side, and an invisible button over the jar that
   drops a petal when clicked. Positions follow the bad-habits
   design: the panel sits at 10,10 and the layers on top of it. */
.bh-layer {
  position: absolute;
  left: calc(10.49px * var(--scale));
  top: calc(10px * var(--scale));
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  /* The click pop grows the drawing from the jar's centre
     (ink centre (118, 70) of the 236x124 layer). */
  transform-origin: 50% 56.5%;
  object-fit: cover;
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: none;
}

/* The drawing was shortened by 7 units (its upper artwork
   moved down 7, the jar's base unmoved), so the petal
   overlays — still drawn for the taller flower — sit 7
   units lower too, keeping them on the flower's head.
   The shortened flower as a whole also sits 2 units lower
   (see the #bh-drawing rule below), so the petals get
   those 2 as well: 10 + 7 + 2 = 19. */
.bh-layer.bh-petal-layer {
  top: calc(19px * var(--scale));
}

/* The shortened drawing sits 2 units lower than the tall
   one (the tall drawing uses the layers' own top, 10). */
.bh-modal:not(.bh-long-drawing) #bh-drawing {
  top: calc(12px * var(--scale));
}

/* Hidden span for measuring a flower name's true width
   (renderBinPage decides which drawing fits). */
.bh-name-measure {
  position: absolute;
  visibility: hidden;
  white-space: nowrap;
}

/* When the name is short enough, the bin page shows the
   TALL drawing instead: the petal overlays sit at the
   layers' own top again and the click pop centres on the
   taller flower (ink centre (118, 67) of the 236x124
   layer). */
.bh-modal.bh-long-drawing .bh-layer {
  transform-origin: 50% 54%;
}

.bh-modal.bh-long-drawing .bh-layer.bh-petal-layer {
  top: calc(10px * var(--scale));
}

/* On the bad-habits page the flower drawing paints ABOVE the
   habit name (the header sits at z-index 2). The layers let
   clicks pass through, so the header's buttons still work. */
.bh-modal .bh-layer {
  z-index: 3;
}

/* Bin page header: the flower name takes its own row, with
   the edit and remove buttons left-aligned just below it
   (the plant page keeps them beside the name). */
.bh-modal .ap-header {
  flex-wrap: wrap;
  row-gap: calc(2px * var(--scale));
}

.bh-modal .ap-title {
  flex: 0 0 100%;
}

.bh-modal .ap-remove {
  margin-top: calc(-3px * var(--scale));
}

.bh-days {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

/* One month's days in the bin page: a tall column inside a
   short viewport, scrolled to reach the month's end. The
   scrollbar stays invisible; the wheel and touch do the work. */
.bh-col {
  position: absolute;
  width: calc(78px * var(--scale));
  height: calc(81.83px * var(--scale));
  overflow-y: auto;
  overflow-x: hidden;
  pointer-events: auto;
  scrollbar-width: none;
}

.bh-col::-webkit-scrollbar {
  display: none;
}

.bh-col-inner {
  position: relative;
  width: 100%;
}

.bh-t {
  position: absolute;
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(7px * var(--scale));
  line-height: normal;
  color: #000;
  white-space: nowrap;
}

.bh-petal {
  position: absolute;
  width: calc(16px * var(--scale));
  height: calc(16px * var(--scale));
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: auto;
  cursor: pointer;
  /* The icons' visible petal is only the middle 7x7 of the
     16x16 canvas (ink at 5,4): clip the element to the ink
     so clicks land on the petal itself, not its transparent
     padding — the picture is unchanged. */
  clip-path: inset(25% 25% 31.25% 31.25%);
}

/* The petal popup: a small card (ui-badhabit-popup.png, a
   full-panel canvas whose card ink sits at canvas x 88..155,
   y 31..75) over the bin page, opened by hovering over a
   fallen petal. The content sits inside the card: the pick
   time, the notes box and the undo button. There is no
   close button: the card is up only while it (or its petal)
   is hovered.
   The overlay itself takes no pointer events, so the petals
   underneath stay hoverable while the card is up (hovering
   another petal switches the card to it); only the card
   group (.bh-pp-shift) is solid, so the card can be hovered
   and used. */
.bh-petal-popup {
  position: absolute;
  inset: 0;
  z-index: 6;
  pointer-events: none;
}

.bh-petal-popup[hidden] {
  display: none;
}

/* The card and its content, shifted as one group so the
   card lands below the hovered petal. The group is given
   the card canvas's own size and takes pointer events, so
   hovering the card counts as hovering the card (which
   keeps it open — see the hover code below) — but only
   the VISIBLE card: the group's box is the whole 247x134
   canvas while the card's ink is just x 98.49..166.49,
   y 41..86 of it (the outer edges of the ink pixels —
   ending the window on the last ink pixel's near edge
   shaved a unit off the right and bottom), so the clip
   trims the hover area to exactly the card. The picture
   is unchanged (everything outside the ink is
   transparent anyway). */
.bh-pp-shift {
  position: absolute;
  left: 0;
  top: 0;
  width: calc(247px * var(--scale));
  height: calc(134px * var(--scale));
  pointer-events: auto;
  clip-path: inset(30.6% 32.6% 35.82% 39.87%);
}

/* In the flipped case the sprite sits 5 lower inside the
   group AND turns 180 degrees around the ink's centre,
   which mirrors the ink inside its box: it lands 1 unit
   left of its unflipped spot and, with the 5-unit drop,
   4 lower — ink at x 97.47..165.47, y 45..90 of the
   group. (An earlier version of this window only counted
   the 5-unit drop, so it started 1 unit inside the ink
   on the top and left and those two card edges were
   clipped away.) */
.bh-petal-popup.is-flipped .bh-pp-shift {
  clip-path: inset(33.58% 33% 32.83% 39.46%);
}

.bh-popup-card {
  position: absolute;
  left: calc(10.49px * var(--scale));
  top: calc(10px * var(--scale));
  width: calc(236px * var(--scale));
  height: calc(124px * var(--scale));
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
  pointer-events: none;
}

/* Above the petal (the flipped case) the card sprite turns
   180 degrees so its arrow nub points down at the petal.
   The turn is around the ink's own centre (canvas 121.5,53
   of 236x124), so the card stays in its box and the text on
   top of it is untouched. */
.bh-petal-popup.is-flipped .bh-popup-card {
  transform: rotate(180deg);
  transform-origin: 51.48% 42.74%;
  /* In the flipped case the sprite alone sits 5 lower;
     the text does not move with it. */
  top: calc(15px * var(--scale));
}

/* The pick time with the undo button right after it, on
   one line. */
.bh-pp-timerow {
  position: absolute;
  left: calc(104.5px * var(--scale));
  top: calc(51px * var(--scale));
  white-space: nowrap;
}

.bh-pp-time {
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(5px * var(--scale));
  line-height: normal;
  color: #000;
}

/* The notes line: the label, then the field 2 units after
   the colon. */
.bh-pp-notesrow {
  position: absolute;
  left: calc(104.5px * var(--scale));
  top: calc(56px * var(--scale));
  white-space: nowrap;
}

.bh-pp-label {
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(5px * var(--scale));
  line-height: normal;
  color: #000;
  /* Pinned to the top of the line: when the note wraps and
     the field grows downward, the label stays where it was
     (baseline alignment would drag it down with the box). */
  vertical-align: top;
}

/* No box: the note is typed on the same line as "notes:",
   right after the colon. */
.bh-pp-notes {
  position: relative;
  top: calc(0.7px * var(--scale));
  vertical-align: top;
  margin-left: calc(2px * var(--scale));
  width: calc(40px * var(--scale));
  height: calc(9px * var(--scale));
  box-sizing: border-box;
  padding: 0;
  font-family: "Tiny5", monospace;
  font-size: calc(4px * var(--scale));
  line-height: normal;
  color: #bda499;
  background: transparent;
  border: 0;
  outline: none;
  resize: none;
  overflow: hidden;
  overflow-wrap: break-word;
}

.bh-pp-notes::placeholder {
  color: #bda499;
  opacity: 1;
}

.bh-pp-undo {
  margin-left: calc(3px * var(--scale));
  padding: 0;
  font-family: "Tiny5", monospace;
  font-size: calc(4px * var(--scale));
  color: #bda499;
  background: none;
  border: 0;
  cursor: pointer;
  vertical-align: baseline;
}

/* Bin tutorial: the bad-habit method, taught inside this
   page in the garden tutorial's own style — the same bobbing
   hint line and the same little arrow. The line sits mainly
   on the right side of the page, its arrow turned to point
   left at the flower. The block starts at x 147: the flower
   drawing's ink ends at x 146, so the text just clears it. */
.bh-tut {
  position: absolute;
  right: calc(19px * var(--scale));
  top: calc(26px * var(--scale));
  width: calc(90px * var(--scale));
  z-index: 21;
  display: flex;
  align-items: center;
  gap: calc(3px * var(--scale));
}

.bh-tut[hidden] {
  display: none;
}

.bh-tut-text {
  flex: 1;
  min-width: 0;
  text-align: left;
  /* The bob lives on the wrapper, not the text itself:
     the text flows inline so the last step's "create
     plant?" can sit on the same line as the sentence's
     end, and wrapper and button bob together. */
  animation: hint-bob 2s steps(1) infinite;
}

.bh-hint {
  display: inline;
  margin: 0;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(6px * var(--scale));
  line-height: 1.45;
  color: #000;
  white-space: pre-line;
}

/* The flower steps' "(click to proceed)": a line of its
   own under the sentence, shown once the drop has landed. */
.bh-proceed {
  display: block;
  font-family: "Tiny5", monospace;
  font-weight: 400;
  font-size: calc(6px * var(--scale));
  line-height: 1.45;
  color: #000;
}

.bh-proceed[hidden] {
  display: none;
}

.bh-hint-arrow {
  flex: none;
  width: calc(9px * var(--scale));
  height: calc(9px * var(--scale));
  transform: rotate(90deg);
  image-rendering: -webkit-crisp-edges;
  image-rendering: -moz-crisp-edges;
  image-rendering: pixelated;
  image-rendering: crisp-edges;
}

.bh-hint-arrow[hidden] {
  display: none;
}

/* The petal step: the line moves below the petal popup,
   centred, its arrow on top pointing up at the card. (The
   script can also place it exactly under the card; this low
   spot is the fallback.) */
/* The flower step sits 10 units further left, so its arrow
   nearly reaches the flower it points at. */
.bh-tut.is-flower {
  right: calc(29px * var(--scale));
}

.bh-tut.is-low {
  left: calc(-2px * var(--scale));
  right: auto;
  top: calc(102px * var(--scale));
  width: calc(140px * var(--scale));
  flex-direction: column;
  gap: calc(2px * var(--scale));
}

.bh-tut.is-low .bh-hint-arrow {
  position: relative;
  left: calc(-17px * var(--scale));
  transform: rotate(180deg);
}

.bh-tut.is-low .bh-tut-text {
  position: relative;
  left: calc(-15px * var(--scale));
  text-align: center;
}

/* The last step's way forward: a small, greyed "create
   plant?" right after the end of the closing sentence. */
.bh-tut-create {
  display: inline-block;
  margin: 0 0 0 calc(2px * var(--scale));
  padding: 0;
  font-family: "Tiny5", monospace;
  font-size: calc(5px * var(--scale));
  color: #bda499;
  background: none;
  border: 0;
  cursor: pointer;
  transition: color 0.15s ease;
}

.bh-tut-create:hover {
  color: #000;
}

.bh-tut-create[hidden] {
  display: none;
}

.bh-centre {
  position: absolute;
  left: calc(104px * var(--scale));
  top: calc(20px * var(--scale));
  width: calc(48px * var(--scale));
  height: calc(112px * var(--scale));
  background: none;
  border: 0;
  padding: 0;
  cursor: pointer;
}

/* Page arrows for the day columns: the carousel's tiny arrow,
   at the panel's bottom corners, shown only when there is a
   page in that direction (the code hides them otherwise). */
/* Scoped under .bh-modal so this beats the generic
   .ap-container button reset (background: none) — without
   the extra weight the arrows render with no picture. */
.bh-modal .bh-arrow {
  position: absolute;
  top: calc(117px * var(--scale));
  width: calc(11px * var(--scale));
  height: calc(11px * var(--scale));
  background: url("assets/ui-tiny-button-1.png") center / contain no-repeat;
  border: 0;
  padding: 0;
  cursor: pointer;
  z-index: 3;
}

.bh-arrow--prev {
  left: calc(16px * var(--scale));
  transform: scaleX(-1);
}

.bh-arrow--next {
  left: calc(229px * var(--scale));
}`;

// Inject the stylesheet into the page head.
const hgStyleEl = document.createElement('style');
hgStyleEl.textContent = HG_STYLESHEET;
document.head.appendChild(hgStyleEl);

// ---------- 2. Page markup ----------
// Every element of the original page body, built by JavaScript.
// A template string assigned via innerHTML, so every id, class,
// attribute, hidden flag and text matches the original exactly.
const HG_MARKUP = `  <!-- DEV OPTION: Date Setter (Remove anytime - type 'devdate' to show) -->
  <div id="dev-date-container" hidden
    style="display: none; position: fixed; top: 12px; right: 12px; z-index: 9999; background: rgba(0, 0, 0, 0.75); padding: 6px 10px; border-radius: 6px; font-family: monospace; font-size: 12px; color: #fff; align-items: center; gap: 6px; box-shadow: 0 2px 8px rgba(0,0,0,0.3); cursor: grab; user-select: none; touch-action: none;">
    <label for="dev-date-input" style="font-size: 11px; opacity: 0.85; user-select: none;">dev date:</label>
    <button id="dev-date-prev" type="button" title="One day before"
      style="background: #444; border: 0; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px; cursor: pointer;">&#8592;</button>
    <input id="dev-date-input" type="date"
      style="background: #222; border: 1px solid #555; color: #fff; padding: 2px 6px; border-radius: 4px; font-family: inherit; font-size: 12px; cursor: pointer;">
    <button id="dev-date-next" type="button" title="One day after"
      style="background: #444; border: 0; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px; cursor: pointer;">&#8594;</button>
    <button id="dev-date-reset" type="button" title="Reset to today"
      style="background: #444; border: 0; color: #fff; padding: 2px 6px; border-radius: 4px; font-size: 11px; cursor: pointer;">reset</button>
    <button id="dev-date-close" type="button" title="Hide dev date"
      style="background: none; border: 0; color: #aaa; padding: 0 4px; font-size: 14px; line-height: 1; cursor: pointer;">&times;</button>
  </div>
  <!-- /DEV OPTION: Date Setter -->

  <main class="home-screen home-2" aria-label="Habits Garden">
    <img class="shelf" src="assets/shelf-2-1.png" alt="">

    <!-- Plant slots (empty in the design: peace-lily / daisy) -->
    <div class="plant plant--daisy" aria-hidden="true"></div>
    <div class="plant plant--peace-lily" aria-hidden="true"></div>

    <!-- The page starts with a single pot; more are added with the
         shop button (below) once the intro hint flow is done. -->
    <button class="pot pot--h1 pot--c1 pot--top pot--orange" type="button" data-pot-type="orange" aria-label="Add a plant"></button>

    <p class="hint">click to add a plant!</p>
    <img class="hint-arrow" src="assets/ui-arrow-down.png" alt="">

    <!-- Currency pill (top right): shows today's dew drop count.
         Clicking it opens the dew drops info card. -->
    <button class="ui-currency" id="ui-currency" type="button" aria-label="Dew drops: how they work">
      <img class="ui-currency-img" src="assets/ui-currency.png" alt="">
      <span class="ui-currency-count" id="ui-currency-count">0</span>
    </button>

    <!-- Shop button: sits below the currency display where the
         add-a-pot button used to be (it replaced both the
         add-a-pot and add-a-bin buttons — pots and bins are
         got from the shop now), hidden until the intro hint
         flow finishes. -->
    <button class="ui-shop" id="ui-shop" type="button" aria-label="Shop"><img class="ui-shop-img" src="assets/ui-shop-pill.png" alt=""></button>
    <img class="shop-pill-arrow" id="shop-pill-arrow" src="assets/ui-arrow-down.png" alt="" hidden>

    <!-- Account pill: top left of the screen, mirroring the
         currency pill's margins. Unlike the rest of the corner
         UI it is visible from the start. Clicking it opens the
         sign-in page. -->
    <button class="ui-account" id="ui-account" type="button" aria-label="Account">
      <img class="ui-account-img" src="assets/ui-account.png" alt="">
    </button>

    <!-- Sign-in text: sits right of the account pill, inside a
         clipped slot whose left edge is the pill's right edge, so
         the text scrolls out of the pill when it appears (at the
         end of the intro, together with the pills) and scrolls
         back into it once signed in. Clicking it opens the
         sign-in page; while signed in it shows the account. -->
    <div class="ui-signin-slot">
      <button class="ui-signin" id="ui-signin" type="button">already have a garden?</button>
    </div>

    <!-- Drag-to-delete marker: while a pot is dragged, this X floats
         above the spot the drag started from; dropping the pot on it
         deletes the pot. Positioned by the drag code. -->
    <div class="drag-delete-x" id="drag-delete-x" aria-hidden="true"></div>

    <!-- Dew Drops info card: opened by clicking the currency pill.
         Built on the Add Plant modal's panel background. -->
    <div class="dd-modal" id="dew-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="dd-title">
      <div class="dd-container">
        <img class="dd-panel" src="assets/ui-plant-1.png" alt="">
        <h2 class="dd-title" id="dd-title">Dew Drops</h2>
        <button class="dd-close" id="dd-close" type="button" aria-label="Close"></button>
        <div class="dd-body">
          <p class="dd-line"><img class="dd-bullet" src="assets/drop1-2.png" alt="">Dew drops can be collected from healthy buds and plants at the start of each day.</p>
          <p class="dd-line"><img class="dd-bullet" src="assets/drop1-2.png" alt="">Buds reward 1 drop per day</p>
          <p class="dd-line"><img class="dd-bullet" src="assets/drop1-2.png" alt="">Flowers reward 2 drops per day and a bonus on the day after watering your flower.</p>
          <p class="dd-line"><img class="dd-bullet" src="assets/drop1-2.png" alt="">Dead plants subtract 5 from your dew drops per day.</p>
          <p class="dd-line"><img class="dd-bullet" src="assets/drop1-2.png" alt="">Plants you forgot to water will not produce any dew.</p>
        </div>
      </div>
    </div>

    <!-- Sign In page: opened from the sign-in text under the pills.
         Built on the same panel as the Dew Drops card. Signing in
         ties the garden to the account: while signed in, every
         change is saved and the garden is rebuilt on the next
         visit (see the accounts code further down). -->
    <div class="si-modal" id="signin-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="si-title">
      <div class="si-container">
        <img class="si-panel" src="assets/ui-plant-1.png" alt="">
        <h2 class="si-title" id="si-title">Sign In</h2>
        <button class="si-close" id="si-close" type="button" aria-label="Close"></button>
        <div class="si-form" id="si-form">
          <button class="si-btn" id="si-google" type="button">sign in with Google</button>
          <p class="si-status" id="si-status"></p>
        </div>
        <div class="si-account" id="si-account" hidden>
          <p class="si-line">signed in as <span id="si-account-email"></span></p>
          <p class="si-line si-line--saved">your plants are saved to your account.</p>
          <button class="si-btn" id="si-signout" type="button">sign out</button>
        </div>
      </div>
    </div>

    <!-- The shop: opened from the shop pill under the add
         buttons. Three tabs (pots / bins / misc) page a 3x3
         grid of items standing on planks; clicking an item
         opens its info view, and clicking the framed item
         there buys it (pots and bins are free, the watering
         can costs 1 of today's dew drops) and closes the
         shop. The grid and the
         info view are filled in by the shop code. -->
    <div class="shop-modal" id="shop-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-label="Shop">
      <div class="shop-container">
        <img class="shop-panel" src="assets/ui-plant-1.png" alt="">
        <img class="shop-logo" src="assets/shop-logo.png" alt="">

        <button class="shop-tab" id="shop-tab-pot" type="button" aria-label="Pots"><img src="assets/ui-shop-pot.png" alt=""></button>
        <button class="shop-tab" id="shop-tab-bin" type="button" aria-label="Bins"><img src="assets/ui-shop-bin.png" alt=""></button>
        <button class="shop-tab" id="shop-tab-misc" type="button" aria-label="Misc"><img src="assets/ui-shop-misc.png" alt=""></button>
        <button class="shop-close" id="shop-close" type="button" aria-label="Close"></button>
        <div class="shop-grid" id="shop-grid"></div>
        <button class="shop-arrow" id="shop-prev" type="button" aria-label="Previous page" hidden><img src="assets/ui-tiny-arrow-1.png" alt=""></button>
        <button class="shop-arrow" id="shop-next" type="button" aria-label="Next page" hidden><img src="assets/ui-tiny-arrow-1.png" alt=""></button>
        <div class="shop-info" id="shop-info" hidden>
          <div class="shop-info-itembox" id="shop-info-itembox">
            <img class="shop-info-frame" src="assets/ui-shop-unit.png" alt="">
            <img class="shop-info-img" id="shop-info-img" src="" alt="">
          </div>
          <div class="shop-info-price" id="shop-info-price"></div>
          <button class="shop-back" id="shop-back" type="button"><img src="assets/ui-tiny-full-arrow.png" alt="">back</button>
          <div class="shop-info-text">
            <p class="shop-info-desc" id="shop-info-desc"></p>
            <div class="shop-info-line"></div>
          </div>
        </div>
        <img class="shop-intro-arrow" id="shop-intro-arrow" src="assets/ui-arrow-down.png" alt="" hidden>
        <div class="shop-intro-text" id="shop-intro-text" hidden>click to buy!</div>
      </div>
    </div>

    <!-- Add Plant Popup Modal -->
    <div class="ap-modal" id="add-plant-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="ap-title">
      <div class="ap-container">
        <img class="ap-panel" src="assets/ui-plant-1.png" alt="">

        <div class="ap-header">
          <h2 class="ap-title" id="ap-title">Grow your good habits</h2>
          <button class="ap-remove" id="ap-remove" type="button" hidden>remove</button>
          <button class="ap-remove" id="ap-unwater" type="button" hidden>unwater</button>
        </div>
        <button class="ap-close" id="ap-close" type="button" aria-label="Close"></button>

        <!-- Plant name -->
        <label class="ap-label ap-label--name" for="plant-name">Plant Name:</label>
        <input class="ap-input" id="plant-name" type="text" placeholder="go to the gym..." autocomplete="off">

        <!-- Repeat row -->
        <div class="ap-repeat-row">
          <span class="ap-label ap-label--repeat" id="repeat-label">Repeat</span>
          <span class="ap-repeat-summary" id="ap-repeat-summary" hidden></span>
          <div class="ap-repeat-control">
            <button class="ap-step ap-step--prev" id="ap-repeat-prev" type="button"
              aria-label="Previous repeat option"></button>
            <span class="ap-repeat-value" id="ap-repeat-val" aria-labelledby="repeat-label">daily</span>
            <button class="ap-step ap-step--next" id="ap-repeat-next" type="button"
              aria-label="Next repeat option"></button>
          </div>
          <!-- Weekly days picker -->
          <div class="ap-days-picker" id="ap-days-picker" aria-label="Choose days of week" hidden>
            <button type="button" class="ap-day-btn is-active" aria-label="Sunday" aria-pressed="true">sun</button>
            <button type="button" class="ap-day-btn is-active" aria-label="Monday" aria-pressed="true">mon</button>
            <button type="button" class="ap-day-btn" aria-label="Tuesday" aria-pressed="false">tue</button>
            <button type="button" class="ap-day-btn" aria-label="Wednesday" aria-pressed="false">wed</button>
            <button type="button" class="ap-day-btn" aria-label="Thursday" aria-pressed="false">thu</button>
            <button type="button" class="ap-day-btn" aria-label="Friday" aria-pressed="false">fri</button>
            <button type="button" class="ap-day-btn" aria-label="Saturday" aria-pressed="false">sat</button>
          </div>
          <!-- Monthly day of month picker -->
          <div class="ap-monthly-picker" id="ap-monthly-picker" aria-label="Choose day of month" hidden>
            <span class="ap-monthly-text">on the</span>
            <input class="ap-day-num-input" id="ap-day-num" type="text" inputmode="numeric" maxlength="2"
              placeholder="__" value="" aria-label="Day of month">
            <span class="ap-ordinal-suffix" id="ap-ordinal-suffix">th</span>
          </div>
          <!-- Yearly date picker -->
          <div class="ap-yearly-picker" id="ap-yearly-picker" aria-label="Choose date of year" hidden>
            <span class="ap-yearly-text">on</span>
            <div class="ap-month-control">
              <button class="ap-step ap-step--prev" id="ap-year-month-prev" type="button"
                aria-label="Previous month"></button>
              <span class="ap-month-value" id="ap-year-month-val">Jan</span>
              <button class="ap-step ap-step--next" id="ap-year-month-next" type="button"
                aria-label="Next month"></button>
            </div>
            <input class="ap-day-num-input" id="ap-year-day-num" type="text" inputmode="numeric" maxlength="2"
              placeholder="__" value="" aria-label="Day of month">
            <span class="ap-ordinal-suffix" id="ap-year-ordinal-suffix">th</span>
          </div>
        </div>

        <!-- Customize plant -->
        <p class="ap-label ap-label--choose">Customize plant</p>
        <button class="ap-arrow ap-arrow--prev" id="ap-plant-prev" type="button" aria-label="Previous plants"></button>
        <div class="ap-carousel-viewport">
          <div class="ap-carousel-track" id="ap-carousel-track">
            <button class="ap-plant ap-plant--cactus" type="button" aria-label="Cactus" data-plant="cactus">
              <img class="ap-plant-sprite" src="assets/cactus-1.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--droopy" type="button" aria-label="White droopy flower" data-plant="droopy">
              <img class="ap-plant-sprite" src="assets/white-droopy-flower.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--tree" type="button" aria-label="White flowered tree" data-plant="tree">
              <img class="ap-plant-sprite" src="assets/white-flowered-tree-2.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--lily" type="button" aria-label="Peace lily" data-plant="lily">
              <img class="ap-plant-sprite" src="assets/peace-lily-3-2.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--daisy" type="button" aria-label="Daisy" data-plant="daisy">
              <img class="ap-plant-sprite" src="assets/daisy-2-1.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--lavender" type="button" aria-label="Lavender" data-plant="lavender">
              <img class="ap-plant-sprite" src="assets/lavender-3.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--dorado" type="button" aria-label="Dorado" data-plant="dorado">
              <img class="ap-plant-sprite" src="assets/dorado.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--dracaena" type="button" aria-label="Limelight dracaena" data-plant="dracaena">
              <img class="ap-plant-sprite" src="assets/limelight-dracaena.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <!-- Clone sets for the seamless wrap: two more copies of
                 the eight plants, offset by one and two set widths
                 (288 / 576). They select the same plants as the
                 originals; the carousel JS steps onto them and
                 silently resets by one set. -->
            <button class="ap-plant ap-plant--cactus ap-plant--clone" type="button" aria-label="Cactus" data-plant="cactus" aria-hidden="true" tabindex="-1" style="left: calc(288px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/cactus-1.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--droopy ap-plant--clone" type="button" aria-label="White droopy flower" data-plant="droopy" aria-hidden="true" tabindex="-1" style="left: calc(324px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/white-droopy-flower.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--tree ap-plant--clone" type="button" aria-label="White flowered tree" data-plant="tree" aria-hidden="true" tabindex="-1" style="left: calc(360px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/white-flowered-tree-2.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--lily ap-plant--clone" type="button" aria-label="Peace lily" data-plant="lily" aria-hidden="true" tabindex="-1" style="left: calc(396px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/peace-lily-3-2.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--daisy ap-plant--clone" type="button" aria-label="Daisy" data-plant="daisy" aria-hidden="true" tabindex="-1" style="left: calc(432px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/daisy-2-1.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--lavender ap-plant--clone" type="button" aria-label="Lavender" data-plant="lavender" aria-hidden="true" tabindex="-1" style="left: calc(468px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/lavender-3.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--dorado ap-plant--clone" type="button" aria-label="Dorado" data-plant="dorado" aria-hidden="true" tabindex="-1" style="left: calc(504px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/dorado.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--dracaena ap-plant--clone" type="button" aria-label="Limelight dracaena" data-plant="dracaena" aria-hidden="true" tabindex="-1" style="left: calc(540px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/limelight-dracaena.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--cactus ap-plant--clone" type="button" aria-label="Cactus" data-plant="cactus" aria-hidden="true" tabindex="-1" style="left: calc(576px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/cactus-1.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--droopy ap-plant--clone" type="button" aria-label="White droopy flower" data-plant="droopy" aria-hidden="true" tabindex="-1" style="left: calc(612px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/white-droopy-flower.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--tree ap-plant--clone" type="button" aria-label="White flowered tree" data-plant="tree" aria-hidden="true" tabindex="-1" style="left: calc(648px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/white-flowered-tree-2.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--lily ap-plant--clone" type="button" aria-label="Peace lily" data-plant="lily" aria-hidden="true" tabindex="-1" style="left: calc(684px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/peace-lily-3-2.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--daisy ap-plant--clone" type="button" aria-label="Daisy" data-plant="daisy" aria-hidden="true" tabindex="-1" style="left: calc(720px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/daisy-2-1.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--lavender ap-plant--clone" type="button" aria-label="Lavender" data-plant="lavender" aria-hidden="true" tabindex="-1" style="left: calc(756px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/lavender-3.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--dorado ap-plant--clone" type="button" aria-label="Dorado" data-plant="dorado" aria-hidden="true" tabindex="-1" style="left: calc(792px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/dorado.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
            <button class="ap-plant ap-plant--dracaena ap-plant--clone" type="button" aria-label="Limelight dracaena" data-plant="dracaena" aria-hidden="true" tabindex="-1" style="left: calc(828px * var(--scale))">
              <img class="ap-plant-sprite" src="assets/limelight-dracaena.png" alt="">
              <img class="ap-plant-pot" src="assets/pot-template.png" alt="">
            </button>
          </div>
        </div>
        <button class="ap-arrow ap-arrow--next" id="ap-plant-next" type="button" aria-label="Next plants"></button>

        <!-- Mini steppers for pot style (Add Plant 3) -->
        <button class="ap-mini ap-mini--prev" id="ap-pot-prev" type="button" aria-label="Previous pot style"></button>
        <button class="ap-mini ap-mini--next" id="ap-pot-next" type="button" aria-label="Next pot style"></button>

        <!-- Commit button -->
        <button class="ap-commit" id="ap-commit" type="button" disabled>COMMIT</button>
        <button class="ap-commit ap-select is-ready" id="ap-select" type="button">SELECT</button>
      </div>
    </div>

    <!-- Plant Details Popup Modal -->
    <div class="pd-modal" id="plant-details-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="pd-title">
      <div class="pd-dialog" id="pd-dialog">
        <img class="pd-bg" id="pd-bg" src="assets/ui-popup-left.png" alt="">
        <button class="pd-close" id="pd-close" type="button" aria-label="Close"></button>
        <div class="pd-content" id="pd-content">
          <img class="pd-bar" src="assets/ui-streak-bar.png" alt="">

          <h2 class="pd-title" id="pd-title">Plant Name</h2>
          <p class="pd-repeat" id="pd-repeat">Repeat</p>

          <ul class="pd-streak" id="pd-streak">
            <!-- 8 days rendered dynamically -->
          </ul>

          <button class="pd-unwater" id="pd-unwater" type="button">unwater</button>
          <button class="pd-water" id="pd-water" type="button" aria-label="Water plant"></button>
          <div class="pd-actions"><button class="pd-edit" id="pd-edit" type="button">edit</button>&nbsp;&nbsp;<button
              class="pd-remove" id="pd-remove" type="button">remove</button></div>
        </div>
      </div>
    </div>

    <!-- Clock notification menu: mirrors the Add Plant
         page (same panel, fonts and buttons). Three
         alarms per clock; each is either a time with a
         Repeat rule or a time on a linked plant's due
         day (mutually exclusive, his word). -->
    <div class="ap-modal cn-modal" id="clock-notify-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="cn-title">
      <div class="ap-container">
        <img class="ap-panel" src="assets/ui-plant-1.png" alt="">
        <div class="ap-header">
          <h2 class="ap-title" id="cn-title">Set Alarm</h2>
        </div>
        <button class="ap-close" id="cn-close" type="button" aria-label="Close"></button>

        <div class="cn-row cn-row--alarms" role="tablist" aria-label="Alarms">
          <button type="button" class="ap-day-btn cn-alarm-tab is-active" data-alarm="0">Alarm 1</button>
          <button type="button" class="ap-day-btn cn-alarm-tab" data-alarm="1">Alarm 2</button>
          <button type="button" class="ap-day-btn cn-alarm-tab" data-alarm="2">Alarm 3</button>
        </div>

        <button type="button" class="ap-day-btn cn-add" id="cn-add" hidden>Add alarm</button>
        <div class="cn-row cn-row--modes" id="cn-mode-row">
          <span class="cn-label cn-label--mode">Clock mode</span>
          <span class="cn-repeat-control">
            <button type="button" class="ap-step ap-step--prev cn-step" id="cn-mode-prev" aria-label="Previous option"></button>
            <span class="cn-repeat-value" id="cn-mode-val">Set time</span>
            <button type="button" class="ap-step cn-step" id="cn-mode-next" aria-label="Next option"></button>
          </span>
          <button type="button" class="ap-day-btn cn-link-btn" id="cn-link-btn" hidden>click to link</button>
        </div>

        <div class="cn-row cn-row--time" id="cn-time-row">
          <span class="cn-label">Time</span>
          <span class="cn-time-control">
            <button type="button" class="ap-step ap-step--prev cn-step" id="cn-hour-prev" aria-label="Hour earlier"></button>
            <span class="cn-time-value" id="cn-hour-val">09</span>
            <button type="button" class="ap-step cn-step" id="cn-hour-next" aria-label="Hour later"></button>
            <span class="cn-colon">:</span>
            <button type="button" class="ap-step ap-step--prev cn-step" id="cn-min-prev" aria-label="Minute earlier"></button>
            <span class="cn-time-value" id="cn-min-val">00</span>
            <button type="button" class="ap-step cn-step" id="cn-min-next" aria-label="Minute later"></button>
          </span>
        </div>

        <div class="cn-row cn-row--repeat" id="cn-repeat-row">
          <span class="cn-label">Repeat</span>
          <span class="cn-repeat-control">
            <button type="button" class="ap-step ap-step--prev cn-step" id="cn-repeat-prev" aria-label="Previous repeat option"></button>
            <span class="cn-repeat-value" id="cn-repeat-val">daily</span>
            <button type="button" class="ap-step cn-step" id="cn-repeat-next" aria-label="Next repeat option"></button>
          </span>
          <span class="ap-days-picker" id="cn-days-picker" aria-label="Choose days of week" hidden>
            <button type="button" class="ap-day-btn cn-day-btn is-active" data-day="sun">sun</button>
            <button type="button" class="ap-day-btn cn-day-btn is-active" data-day="mon">mon</button>
            <button type="button" class="ap-day-btn cn-day-btn" data-day="tue">tue</button>
            <button type="button" class="ap-day-btn cn-day-btn" data-day="wed">wed</button>
            <button type="button" class="ap-day-btn cn-day-btn" data-day="thu">thu</button>
            <button type="button" class="ap-day-btn cn-day-btn" data-day="fri">fri</button>
            <button type="button" class="ap-day-btn cn-day-btn" data-day="sat">sat</button>
          </span>
          <span class="ap-monthly-picker" id="cn-monthly-picker" hidden>
            <span class="ap-monthly-text">on the</span>
            <input class="ap-day-num-input" id="cn-day-num" type="text" inputmode="numeric" maxlength="2" placeholder="__" aria-label="Day of month">
            <span class="ap-ordinal-suffix" id="cn-ordinal-suffix">th</span>
          </span>
          <span class="ap-yearly-picker" id="cn-yearly-picker" hidden>
            <span class="ap-yearly-text">on</span>
            <span class="ap-month-control">
              <button type="button" class="ap-step ap-step--prev cn-step" id="cn-year-month-prev" aria-label="Previous month"></button>
              <span class="ap-month-value" id="cn-year-month-val">Jan</span>
              <button type="button" class="ap-step cn-step" id="cn-year-month-next" aria-label="Next month"></button>
            </span>
            <input class="ap-day-num-input" id="cn-year-day-num" type="text" inputmode="numeric" maxlength="2" placeholder="__" aria-label="Day of month">
            <span class="ap-ordinal-suffix" id="cn-year-ordinal-suffix">th</span>
          </span>
        </div>

        <p class="cn-linked-text" id="cn-linked-text" hidden></p>
        <button type="button" class="ap-remove cn-clear" id="cn-clear" hidden>clear alarm</button>
      </div>
    </div>

    <!-- Add Flower Popup Modal (for bins): mirrors the Add Plant
         modal — a name field and a scrolling flower picker. No
         flower artwork exists yet, so the picker offers the
         placeholder flower only. -->
    <div class="ap-modal af-modal" id="add-flower-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="af-title">
      <div class="ap-container">
        <img class="ap-panel" src="assets/ui-plant-1.png" alt="">

        <div class="ap-header">
          <h2 class="ap-title" id="af-title">Fix bad habits</h2>
          <button class="af-howto" id="af-howto" type="button">How does this method work?</button>
          <button class="ap-remove" id="af-remove" type="button" hidden>remove</button>
        </div>
        <button class="ap-close" id="af-close" type="button" aria-label="Close"></button>

        <!-- Flower name -->
        <label class="ap-label ap-label--name" for="flower-name">Flower name:</label>
        <input class="ap-input" id="flower-name" type="text" placeholder="check my phone less..." autocomplete="off">

        <!-- Customize flower -->
        <p class="ap-label ap-label--choose">Customize flower</p>
        <button class="ap-arrow ap-arrow--prev" id="af-flower-prev" type="button"
          aria-label="Previous flowers"></button>
        <div class="ap-carousel-viewport">
          <div class="ap-carousel-track" id="af-carousel-track">
            <button class="af-flower af-flower--placeholder" type="button" aria-label="Placeholder flower"
              data-flower="placeholder">
              <img class="af-flower-sprite" src="assets/bin-yellow-flower.png" alt="">
            </button>
            <button class="af-flower af-flower--white" type="button" aria-label="White flower"
              data-flower="white">
              <img class="af-flower-sprite" src="assets/bin-white-flower.png" alt="">
            </button>
            <button class="af-flower af-flower--blue" type="button" aria-label="Blue flower"
              data-flower="blue">
              <img class="af-flower-sprite" src="assets/bin-blue-flower.png" alt="">
            </button>
          </div>
        </div>
        <button class="ap-arrow ap-arrow--next" id="af-flower-next" type="button"
          aria-label="Next flowers"></button>

        <!-- Commit button -->
        <button class="ap-commit" id="af-commit" type="button" disabled>COMMIT</button>
      </div>
    </div>

    <!-- Bin Flower Page: opened by clicking a bin that has a
         flower. The flower stands in its jar in the middle; the
         days from the flower's creation to today run down the
         columns on either side (a new month always starts a new
         column, two columns to a page, tiny arrows switch pages),
         and every petal the flower has lost sits next to the date
         it fell on. Clicking the flower drops another petal. -->
    <div class="ap-modal bh-modal" id="bin-page-modal" aria-hidden="true" role="dialog" aria-modal="true"
      aria-labelledby="bh-name">
      <div class="ap-container">
        <img class="ap-panel" src="assets/ui-plant-1.png" alt="">
        <img class="bh-layer" id="bh-drawing" src="assets/bin-flower-drawing.png" alt="">
        <img class="bh-layer bh-petal-layer" id="bh-petal-1" data-petal="1" src="assets/petal1.png" alt="">
        <img class="bh-layer bh-petal-layer" id="bh-petal-2" data-petal="2" src="assets/petal2.png" alt="">
        <img class="bh-layer bh-petal-layer" id="bh-petal-3" data-petal="3" src="assets/petal3.png" alt="">
        <img class="bh-layer bh-petal-layer" id="bh-petal-4" data-petal="4" src="assets/petal4.png" alt="">
        <img class="bh-layer bh-petal-layer" id="bh-petal-5" data-petal="5" src="assets/petal5.png" alt="">
        <img class="bh-layer bh-petal-layer" id="bh-petal-6" data-petal="6" src="assets/petal6.png" alt="">
        <div class="bh-days" id="bh-days"></div>
        <button class="bh-centre" id="bh-centre" type="button" aria-label="Drop a petal"></button>
        <div class="ap-header">
          <h2 class="ap-title" id="bh-name">Flower Name</h2>
          <button class="ap-remove" id="bh-edit" type="button">edit</button>
          <button class="ap-remove" id="bh-remove" type="button">remove</button>
        </div>
        <button class="ap-close" id="bh-close" type="button" aria-label="Close"></button>
        <button class="bh-arrow bh-arrow--prev" id="bh-page-prev" type="button"
          aria-label="Previous page"></button>
        <button class="bh-arrow bh-arrow--next" id="bh-page-next" type="button" aria-label="Next page"></button>
        <!-- Hovering over a fallen petal opens this card: when
             the petal was picked, a notes box, and an undo button. -->
        <div class="bh-petal-popup" id="bh-petal-popup" hidden>
          <div class="bh-pp-shift" id="bh-pp-shift">
            <img class="bh-popup-card" src="assets/ui-badhabit-popup.png" alt="">
            <div class="bh-pp-timerow"><span class="bh-pp-time" id="bh-pp-time"></span><button class="bh-pp-undo" id="bh-pp-undo" type="button">undo</button></div>
            <div class="bh-pp-notesrow"><label class="bh-pp-label" for="bh-pp-notes">notes:</label><textarea class="bh-pp-notes" id="bh-pp-notes" placeholder="type here..." rows="1"></textarea></div>
          </div>
        </div>
        <!-- The bin tutorial lives here, in the garden
             tutorial's style: a bobbing hint line and the
             little down arrow over the top of the panel. -->
        <div class="bh-tut" id="bh-tut" hidden>
          <img class="bh-hint-arrow" id="bh-hint-arrow" src="assets/ui-arrow-down.png" alt="">
          <div class="bh-tut-text">
            <p class="bh-hint" id="bh-hint"></p>
            <span class="bh-proceed" id="bh-proceed" hidden>(click to proceed)</span>
            <button class="bh-tut-create" id="bh-tut-create" type="button" hidden>create plant?</button>
          </div>
        </div>
      </div>
    </div>
  </main>

  `;

document.body.innerHTML = HG_MARKUP;

// ---------- 3. Game logic ----------
// The original inline game script, carried over unchanged (including
// the DEV date helper at its top). It runs here, after the markup
// above exists, preserving the original load order.

// DEV OPTION: Date Setter helper (Remove anytime)
    function getCurrentDate() {
      if (window.__DEV_DATE__) {
        return new Date(window.__DEV_DATE__);
      }
      return new Date();
    }
    // /DEV OPTION

    // ---- Game day: every day starts at 4am ----
    // Before 4am it is still yesterday's game day: 2am on the 12th
    // counts as the 11th. Everything date-based — watering days,
    // missed days and plant death, dew drop rewards — follows this
    // game day, never the calendar day. getGameDate() returns the
    // current moment shifted back a day when it falls before 4am,
    // so its calendar date IS the game date. (A plain formatter like
    // getLocalDateStr must NOT shift: opportunity dates built at
    // midnight would slide a day. Only "now" gets shifted.)
    const DAY_START_HOUR = 4;
    function getGameDate(date = getCurrentDate()) {
      const d = new Date(date);
      if (d.getHours() < DAY_START_HOUR) d.setDate(d.getDate() - 1);
      return d;
    }
    // The game day as a toDateString() ("Tue Nov 11 2026") — the
    // format lastWateredDate is stored and compared in.
    function getGameDayStr() {
      return getGameDate().toDateString();
    }

    // ---- Fit the garden to the screen ----
    // The stage is 256x144 design units and everything on it is
    // sized from the single --scale variable. Set that scale from
    // the real window size — the smaller of (window width / 256)
    // and (window height / 144) — so the whole garden always fits
    // on one screen at any window size, in fullscreen too, with
    // nothing to scroll (the body also hides overflow, see
    // styles.css). Runs at load and again whenever the window is
    // resized or the visible viewport changes (browser zoom, device
    // toolbars). On a screen that is not exactly 16:9 the stage
    // centres with the page background showing at the sides or the
    // top/bottom — stretching it to fill both axes would distort
    // the pixel art, since everything scales from one --scale.
    function fitStage() {
      const vv = window.visualViewport;
      const vw = vv ? vv.width : window.innerWidth;
      const vh = vv ? vv.height : window.innerHeight;
      if (!vw || !vh) return;
      const scale = Math.min(vw / 256, vh / 144);
      document.documentElement.style.setProperty('--scale', String(scale));
    }
    fitStage();
    window.addEventListener('resize', fitStage);
    window.addEventListener('orientationchange', fitStage);
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', fitStage);
    }

    const modal = document.getElementById('add-plant-modal');
    const closeBtn = document.getElementById('ap-close');
    const apTitle = document.getElementById('ap-title');
    const apRepeatSummary = document.getElementById('ap-repeat-summary');
    const apRemove = document.getElementById('ap-remove');
    const apUnwater = document.getElementById('ap-unwater');
    const plantInput = document.getElementById('plant-name');
    const commitBtn = document.getElementById('ap-commit');
    // A plain array (not the live NodeList) so the add-a-pot button
    // can push new pots into every loop below at runtime.
    const pots = Array.from(document.querySelectorAll('.pot'));
    // Bins (bad-habit flower jars) share the shelf with the pots;
    // the bins code lives further down, past the garden saving.
    const bins = [];
    const cans = [];
    const clocks = [];
    const candles = [];
    const shortCandles = [];
    const lamps = [];
    const shelfs = [];
    const driedFlowers = [];
    let shelfZSeq = 0; // shelf recency stamps (see bringShelfToFront)
    const banners = [];
    const hangings = [];
    const repeatVal = document.getElementById('ap-repeat-val');
    const daysPicker = document.getElementById('ap-days-picker');
    const monthlyPicker = document.getElementById('ap-monthly-picker');
    const dayNumInput = document.getElementById('ap-day-num');
    const ordinalSuffix = document.getElementById('ap-ordinal-suffix');
    const yearlyPicker = document.getElementById('ap-yearly-picker');
    const yearMonthPrev = document.getElementById('ap-year-month-prev');
    const yearMonthNext = document.getElementById('ap-year-month-next');
    const yearMonthVal = document.getElementById('ap-year-month-val');
    const yearDayNumInput = document.getElementById('ap-year-day-num');
    const yearOrdinalSuffix = document.getElementById('ap-year-ordinal-suffix');
    const dayBtns = document.querySelectorAll('.ap-day-btn');
    const plantBtns = document.querySelectorAll('.ap-plant');

    // Plant details modal elements
    const pdModal = document.getElementById('plant-details-modal');
    const pdDialog = document.getElementById('pd-dialog');
    const pdBg = document.getElementById('pd-bg');
    const pdContent = document.getElementById('pd-content');
    const pdTitle = document.getElementById('pd-title');
    const pdRepeat = document.getElementById('pd-repeat');
    const pdStreak = document.getElementById('pd-streak');
    const pdWater = document.getElementById('pd-water');
    const pdUnwater = document.getElementById('pd-unwater');
    const pdClose = document.getElementById('pd-close');
    const pdEdit = document.getElementById('pd-edit');
    const pdRemove = document.getElementById('pd-remove');

    // Manual scrolling for a too-long name: drag it sideways,
    // or use the wheel over it. Used by the plant popup's name
    // (which used to scroll itself back and forth on its own)
    // and by the bin page's name continuation.
    function wireManualScroll(el) {
      if (!el) return;
      let drag = null;
      el.addEventListener('pointerdown', (e) => {
        drag = { x: e.clientX, scroll: el.scrollLeft || 0 };
        el.classList.add('is-dragging');
      });
      el.addEventListener('pointermove', (e) => {
        if (!drag) return;
        el.scrollLeft = drag.scroll - (e.clientX - drag.x);
      });
      const endDrag = () => { drag = null; el.classList.remove('is-dragging'); };
      el.addEventListener('pointerup', endDrag);
      el.addEventListener('pointercancel', endDrag);
      el.addEventListener('wheel', (e) => {
        if (el.scrollWidth <= el.clientWidth) return;
        e.preventDefault();
        el.scrollLeft += (e.deltaY || 0) + (e.deltaX || 0);
      }, { passive: false });
    }
    wireManualScroll(pdTitle);

    const potOptions = [
      { id: 'clay', name: 'Clay pot', src: 'assets/pot-template.png', isWhite: false, isShort: false },
      { id: 'orange', name: 'Orange pot', src: 'assets/pot-orange.png', isWhite: false, isShort: true },
      { id: 'white', name: 'White pot', src: 'assets/pot-white.png', isWhite: true, isShort: true },
      { id: 'blue', name: 'Blue pot', src: 'assets/pot-blue.png', isWhite: false, isShort: true },
      { id: 'yellow', name: 'Yellow pot', src: 'assets/pot-yellow.png', isWhite: false, isShort: true },
      { id: 'grey', name: 'Grey pot', src: 'assets/pot-grey.png', isWhite: false, isShort: true },
      { id: 'orange-smaller', name: 'Smaller orange pot', src: 'assets/pot-smaller-orange.png', isWhite: false, isShort: true, isSmaller: true },
      { id: 'white-smaller', name: 'Smaller white pot', src: 'assets/pot-smaller-white.png', isWhite: true, isShort: true, isSmaller: true },
      { id: 'blue-smaller', name: 'Smaller blue pot', src: 'assets/pot-smaller-blue.png', isWhite: false, isShort: true, isSmaller: true },
      { id: 'yellow-smaller', name: 'Smaller yellow pot', src: 'assets/pot-smaller-yellow.png', isWhite: false, isShort: true, isSmaller: true },
      { id: 'grey-smaller', name: 'Smaller grey pot', src: 'assets/pot-smaller-grey.png', isWhite: false, isShort: true, isSmaller: true },
      { id: 'orange-smallest', name: 'Smallest orange pot', src: 'assets/pot-smallest-orange.png', isWhite: false, isShort: true, isSmall: true },
      { id: 'white-smallest', name: 'Smallest white pot', src: 'assets/pot-smallest-white.png', isWhite: true, isShort: true, isSmall: true },
      { id: 'blue-smallest', name: 'Smallest blue pot', src: 'assets/pot-smallest-blue.png', isWhite: false, isShort: true, isSmall: true },
      { id: 'yellow-smallest', name: 'Smallest yellow pot', src: 'assets/pot-smallest-yellow.png', isWhite: false, isShort: true, isSmall: true },
      { id: 'grey-smallest', name: 'Smallest grey pot', src: 'assets/pot-smallest-grey.png', isWhite: false, isShort: true, isSmall: true },
    ];
    let selectedPotIndex = 0; // clay pot by default

    function setSelectedPot(index) {
      if (index < 0 || index >= potOptions.length) return;
      selectedPotIndex = index;
      const potData = potOptions[selectedPotIndex];

      // Update the pots on all plant options in the carousel
      const carouselPots = document.querySelectorAll('.ap-plant-pot');
      carouselPots.forEach(p => {
        p.src = potData.src;
      });
      const carouselTrack = document.getElementById('ap-carousel-track');
      if (carouselTrack) {
        carouselTrack.classList.toggle('is-white-pot', potData.isWhite);
        carouselTrack.classList.toggle('is-short-pot', !!potData.isShort);
        carouselTrack.classList.toggle('is-small-pot', !!potData.isSmall);
        carouselTrack.classList.toggle('is-smaller-pot', !!potData.isSmaller);
      }
    }

    const potPrevBtn = document.getElementById('ap-pot-prev');
    const potNextBtn = document.getElementById('ap-pot-next');
    potPrevBtn?.addEventListener('click', () => {
      const prevIdx = (selectedPotIndex - 1 + potOptions.length) % potOptions.length;
      setSelectedPot(prevIdx);
    });
    potNextBtn?.addEventListener('click', () => {
      const nextIdx = (selectedPotIndex + 1) % potOptions.length;
      setSelectedPot(nextIdx);
    });

    // ---------- Drag-and-drop pots (free position on the shelf) ----------
    // Shelf slots in design units (1 unit = 1px before --scale).
    // Columns match the --col-1..4 positions; rows match --row-top/bottom.
    // Pots start on the 8 slots, but dragging can put a pot at any
    // continuous horizontal position on a shelf row (like the space):
    // vertical position always snaps to the nearest shelf row.
    const stageEl = document.querySelector('.home-screen');
    const SLOT_COL_LEFT = [67, 96.94, 127.17, 157];
    const SLOT_ROW_TOP = { top: 21, bottom: 81 };
    const POT_SIZE = 32;
    const POT_MIN_LEFT = 37; // shelf's left edge in design units
    const POT_MAX_LEFT = 183; // shelf's right edge minus the pot width
    // Visible sprite bounds per pot type, measured from the PNGs:
    // ink width, and the height the sprite occupies at the bottom of
    // the 32-unit pot button. clay 16x13, white/blue/yellow/orange/grey
    // 12x11, orange-smaller/white-smaller/blue-smaller/yellow-smaller/
    // grey-smaller 10x9, the smallest pots (orange/white/blue/yellow/
    // grey) 8x7. The overlap detection zone is the sprite shrunk by 1
    // unit on each side (detection widths 14/10/8/6), so two pots block
    // each other when their left edges are closer than the average of
    // their detection widths: clay-clay 14, clay-mid 12, clay-smaller
    // 11, mid-mid 10, mid-smaller 9, smaller-smaller 8, clay-small
    // 10, mid-small 8, smaller-small 7, small-small 6.
    // Pointer hit zones are a separate thing (see the hit-test
    // helpers below): dragging uses the pot's full sprite,
    // clicking uses the pot sprite plus the plant's artwork, and
    // collecting dew uses that same pot+plant zone and always
    // takes precedence over the other two.
    const POT_SPRITE = {
      clay: { w: 16, h: 13 },
      white: { w: 12, h: 11 }, blue: { w: 12, h: 11 }, yellow: { w: 12, h: 11 },
      orange: { w: 12, h: 11 }, grey: { w: 12, h: 11 },
      'orange-smaller': { w: 10, h: 9 }, 'white-smaller': { w: 10, h: 9 },
      'blue-smaller': { w: 10, h: 9 }, 'yellow-smaller': { w: 10, h: 9 },
      'grey-smaller': { w: 10, h: 9 },
      'orange-smallest': { w: 8, h: 7 }, 'white-smallest': { w: 8, h: 7 },
      'blue-smallest': { w: 8, h: 7 }, 'yellow-smallest': { w: 8, h: 7 },
      'grey-smallest': { w: 8, h: 7 },
    };
    function getPotSprite(pot) {
      const type = (pot && pot.dataset.potType) || 'clay';
      return POT_SPRITE[type] ?? POT_SPRITE.clay;
    }

    // ---- Pointer hit zones ----
    // Three zones, one per action:
    // - dragging: the pot's own sprite, at its full size;
    // - clicking: the pot's sprite plus the plant's artwork, so a
    //   click on the leaves counts as a click on that plant;
    // - collecting dew: the same pot+plant zone, and it always
    //   wins — a press or click landing on a plant with drops
    //   waiting collects them instead of dragging or opening
    //   anything (see wirePotDrag / wirePotClick).
    // Without zones at all, a press on the empty part of a pot's
    // 32-unit button box — or, now that pots can sit close
    // together, on a neighbour's sprite — would hit the wrong
    // pot. Zones are tested in each pot's own box coordinates,
    // topmost pot first (later in the DOM paints above earlier
    // pots). Drop blocking uses this same ink box, shrunk
    // 1 unit per side (see shelfSpotFree).

    // A pointer position in a pot's own 32-unit box coordinates,
    // or null when the pot has no size (not laid out).
    function potBoxPoint(pot, clientX, clientY) {
      const rect = pot.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      const scale = rect.width / POT_SIZE;
      return {
        x: (clientX - rect.left) / scale,
        y: (clientY - rect.top) / scale,
      };
    }

    // The pot sprite's full ink box: bottom-centred in the
    // 32-unit box, exactly the visible sprite (no shrink).
    function potInkBox(pot) {
      const s = getPotSprite(pot);
      return { left: (POT_SIZE - s.w) / 2, top: POT_SIZE - s.h, w: s.w, h: s.h };
    }

    // The plant artwork's ink box in the same coordinates, or
    // null when the pot is empty. The plant image sits on the
    // pot's rim (its bottom is the sprite height) and renders at
    // the pot size's scale; the ink starts at ink.left inside the
    // image, and the image itself is offset by the .pot-plant
    // CSS left for the pot's size, plus the bud / peace-lily
    // centring nudges (which scale with the plant).
    // How far a plant's ink sits below the usual seat, in
    // design units: dorado 8, dracaena 6 net (its 7-unit
    // seat drop minus the 1 unit of air under its ink),
    // scaled with the plant on the smaller pots, matching
    // the .pot-plant margin-bottom rules. Every anchor
    // computed from the seat (ink box, dew icon/scatter)
    // subtracts/adds this, so the lowered plants' effects
    // sit on the plant instead of floating a seat-drop
    // above it.
    function plantSeatShift(pot) {
      const src = plantSpriteSrc(pot);
      const pScale = plantRenderScale(pot);
      if (src.includes('dorado')) return 8 * pScale;
      if (src.includes('dracaena')) return 6 * pScale;
      return 0;
    }

    function plantInkBox(pot) {
      if (!pot.classList.contains('has-plant')) return null;
      const src = plantSpriteSrc(pot);
      const ink = plantInkSize(pot);
      const pScale = plantRenderScale(pot);
      const seat = getPotSprite(pot).h;
      let imgLeft = 16 * (1 - pScale);
      if (src.includes('bud')) imgLeft += 0.5 * pScale;
      if (src.includes('peace-lily')) imgLeft -= 1 * pScale;
      if (src.includes('dracaena')) imgLeft += 0.5 * pScale;
      const topShift = plantSeatShift(pot);
      return {
        left: imgLeft + ink.left * pScale,
        top: POT_SIZE - seat - ink.h * pScale + topShift,
        w: ink.w * pScale,
        h: ink.h * pScale,
      };
    }

    function inBox(box, x, y) {
      return !!box && x >= box.left && x <= box.left + box.w && y >= box.top && y <= box.top + box.h;
    }

    // Dragging starts on the pot itself: its full visible sprite.
    function isInDragZone(pot, clientX, clientY) {
      const p = potBoxPoint(pot, clientX, clientY);
      return !!p && inBox(potInkBox(pot), p.x, p.y);
    }

    // Clicking and collecting work on the pot or the plant.
    function isInPlantZone(pot, clientX, clientY) {
      const p = potBoxPoint(pot, clientX, clientY);
      if (!p) return false;
      return inBox(potInkBox(pot), p.x, p.y) || inBox(plantInkBox(pot), p.x, p.y);
    }

    // The topmost pot whose given zone contains the pointer, or
    // null when the point is in no pot's zone.
    // Where pots overlap, the one in front wins (at his
    // word): the paint order is the z-order — the size
    // tiers with the last-dragged pot of a tier in front
    // — so hovering and clicking pick the plant you can
    // actually see. Ties keep the old last-in-array win.
    function potAtPoint(clientX, clientY, zoneFn) {
      let best = null;
      let bestZ = -Infinity;
      for (let i = pots.length - 1; i >= 0; i--) {
        if (!zoneFn(pots[i], clientX, clientY)) continue;
        const z = parseInt(pots[i].style.zIndex, 10) || 0;
        if (z > bestZ) { best = pots[i]; bestZ = z; }
      }
      return best;
    }

    // Does this plant have dew drops waiting to be collected?
    function potHasDew(pot) {
      return pot.classList.contains('has-plant')
        && !!pot.dataset.dewToday
        && pot.dataset.dewCollected !== 'true';
    }

    // The topmost plant with drops waiting whose pot+plant zone
    // contains the pointer. Collecting takes precedence over
    // every other action on that press.
    function dewPotAtPoint(clientX, clientY) {
      for (let i = pots.length - 1; i >= 0; i--) {
        if (potHasDew(pots[i]) && isInPlantZone(pots[i], clientX, clientY)) return pots[i];
      }
      return null;
    }

    // Set when a pointer press collects dew: the click the same
    // press produces must not then open the plant's popup.
    // wirePotClick checks and clears it, and any new press clears
    // it too, so it can only ever eat its own press's click.
    let dewSwallowPot = null;

    // The last collection, stamped as it happens (collectDew
    // is the one funnel every collecting path goes through).
    // handlePotClick also refuses to open a popup for a click
    // that lands on the just-collected plant within a moment
    // of the stamp — a second net in case the press's own
    // click reaches the handler by a route the swallow flag
    // did not cover.
    let lastDewCollectPot = null;
    let lastDewCollectAt = 0;

    // Paint order by pot size, then by last drag within a size: the
    // smallest pot goes on top, so a tiny pot tucked against a big one
    // stays visible instead of being swallowed by it; among pots of the
    // same size, the last dragged one goes in front (a drag counts even
    // if the pot ends up back where it started). Tiers follow the
    // measured sprite width, so they still hold if the sprites are
    // resized: the smallest pots (8) front, the smaller pots (10) next,
    // white/blue/yellow/orange/grey (12) middle, clay (16, and empty
    // pots) back. Called when a pot is planted (its
    // type changes) and after a drag (to restore the tier after the
    // dragging pot was lifted to z-index 50).
    const lastDraggedByTier = { small: null, narrow: null, mid: null, clay: null };
    function getPotTier(pot) {
      const w = getPotSprite(pot).w;
      return w <= 8 ? 'small' : w <= 10 ? 'narrow' : w <= 12 ? 'mid' : 'clay';
    }
    function updatePotZOrder(pot) {
      if (pot.dataset.stackedOn) {
        pot.style.zIndex = stackedZ(pot, getPotPos(pot).row);
        return;
      }
      if (pot.dataset.underShelf) {
        pot.style.zIndex = underZ(pot, getPotPos(pot).row);
        return;
      }
      const tier = getPotTier(pot);
      const isFront = lastDraggedByTier[tier] === pot;
      if (tier === 'small') pot.style.zIndex = isFront ? 11 : 10;
      else if (tier === 'narrow') pot.style.zIndex = isFront ? 9 : 8;
      else if (tier === 'mid') pot.style.zIndex = isFront ? 6 : 5;
      else pot.style.zIndex = isFront ? 2 : 1; // above the wall banners (z 0)
    }
    function notePotDragged(pot) {
      const tier = getPotTier(pot);
      const prev = lastDraggedByTier[tier];
      lastDraggedByTier[tier] = pot;
      if (prev && prev !== pot) updatePotZOrder(prev);
    }
    // Shelf switching while dragging follows the cursor
    // (at his word): the item takes the top shelf once the
    // grab point (where the pointer is holding it) reaches
    // 4 units below the top shelf row's top edge
    // (21 + 4 = 25), and the bottom shelf once it reaches
    // 4 units above the bottom shelf row's top edge
    // (81 − 4 = 77). Between the two lines it keeps the
    // row it is on. Applies to pots and bins alike.
    // The top shelf takes the item once the grab point
    // reaches the top shelf's own base line (the top row's
    // bottom edge, 53 — at his word: the item should switch
    // up when the cursor reaches the shelf, not only near
    // the top of the row above it).
    const TOP_SNAP_POINTER_Y = SLOT_ROW_TOP.top + 32; // 53
    const BOTTOM_SNAP_POINTER_Y = SLOT_ROW_TOP.bottom - 4; // 77
    function dragRow(currentRow, pointerY) {
      if (pointerY <= TOP_SNAP_POINTER_Y) return 'top';
      if (pointerY >= BOTTOM_SNAP_POINTER_Y) return 'bottom';
      return currentRow;
    }

    // The pot's starting slot, from its pot--cN/pot--hN + row classes.
    function getPotSlot(pot) {
      let col = 1;
      if (pot.classList.contains('pot--c2') || pot.classList.contains('pot--h2')) col = 2;
      else if (pot.classList.contains('pot--c3') || pot.classList.contains('pot--h3')) col = 3;
      else if (pot.classList.contains('pot--c4') || pot.classList.contains('pot--h4')) col = 4;
      const row = pot.classList.contains('pot--bottom') ? 'bottom' : 'top';
      return { col, row };
    }

    // Live position: { left, row }. Left is the last free position
    // (dataset.posLeft, in design units); before any move it is the
    // starting slot's left. Row comes from the pot--top/pot--bottom class.
    function getPotPos(pot) {
      const row = pot.classList.contains('pot--bottom') ? 'bottom' : 'top';
      if (pot.dataset.posLeft !== undefined && pot.dataset.posLeft !== '') {
        return { left: parseFloat(pot.dataset.posLeft), row };
      }
      const slot = getPotSlot(pot);
      return { left: SLOT_COL_LEFT[slot.col - 1], row: slot.row };
    }

    function setPotPos(pot, left, row) {
      pot.dataset.posLeft = String(left);
      syncStackDx(pot, left);
      validateUnder(pot, left, row);
      pot.style.left = `calc(${left}px * var(--scale))`;
      for (let i = 1; i <= 4; i++) {
        pot.classList.remove(`pot--c${i}`, `pot--h${i}`);
      }
      pot.classList.remove('pot--top', 'pot--bottom');
      pot.classList.add(`pot--${row}`);
      // Stacked on a clock, the pot rides above its row
      // class with an inline top; unstacked, the class
      // rules again.
      pot.style.top = pot.dataset.stackDy
        ? `calc(${SLOT_ROW_TOP[row] + effectiveStackDy(pot)}px * var(--scale))`
        : '';
      // Every move (drag, arrow keys, reset, add-a-pot) goes through
      // here, so this is the one place that keeps a signed-in
      // account's saved garden up to date on positions.
      saveGarden();
    }

    // Each pot's home slot, recorded once at load from its initial
    // classes. Dragging never rewrites it, so "reset position" always
    // means the original slot.
    pots.forEach(pot => {
      const slot = getPotSlot(pot);
      pot.dataset.homeLeft = String(SLOT_COL_LEFT[slot.col - 1]);
      pot.dataset.homeRow = slot.row;
    });

    // Blocking matches the grab hitbox (his word): an
    // item blocks with the same ink box a press grabs it
    // by, shrunk 1 unit per side — the old detection
    // convention, so pots keep their exact spacing — and
    // two items on a row block each other when those
    // intervals overlap. (The old test compared
    // centre-distance of detection widths, which centred
    // every item on its 32-unit box even when its ink
    // sits off-centre, like the lamp's stem.) A rider
    // stacked on a clock sits above the shelf and blocks
    // nothing; nor does its clock block the rider.
    // The layer an item blocks on (his word): row,
    // on a carrier, and in front of a shelf are
    // different layers even at the same height — a
    // front item (z14) stands over a row item (z13)
    // at stackDy 0, and in front of a stacked shelf
    // over a rider on the host board at stackDy -6.
    // Height still separates levels within a layer:
    // riders on boards at different heights, front
    // items at different surfaces. Only items on
    // the same layer at the same height block.
    function blockLevel(el) {
      if (!el) return 'row:0';
      const kind = el.dataset.stackedOn ? 'on'
        : el.dataset.underShelf ? 'front' : 'row';
      return kind + ':' + effectiveStackDy(el);
    }
    function shelfSpotFree(ink, left, row, exceptEl) {
      const a0 = left + ink.x + 1;
      const a1 = left + ink.x + ink.w - 1;
      // A rider blocks nothing on the shelf, but riders
      // sharing a carrier block each other (several can
      // sit on one carrier, his word): a stacked item's
      // candidate spot must clear its sibling riders.
      if (exceptEl && exceptEl.dataset.stackedOn) {
        const carrier = carrierById(exceptEl.dataset.stackedOn);
        if (carrier) {
          for (const sib of ridersOf(carrier)) {
            if (sib === exceptEl) continue;
            const sp = shelfItemPos(sib);
            if (sp.row !== row) continue;
            const si = riderInk(sib);
            if (a0 < sp.left + si.x + si.w - 1 && sp.left + si.x + 1 < a1) return false;
          }
        }
      }
      // Items block only on their own layer (see
      // blockLevel): moving an item off a shelf item
      // to the bottom, it can stand in front of an
      // item on the shelf — front layer over the
      // on-carrier and row layers. The host chain
      // of a front item (its shelf, and the carrier
      // that shelf rides) never blocks it either.
      const level = blockLevel(exceptEl);
      const exemptCarriers = new Set();
      if (exceptEl && exceptEl.dataset.stackedOn) {
        exemptCarriers.add(exceptEl.dataset.stackedOn);
      }
      if (exceptEl && exceptEl.dataset.underShelf) {
        let cur = shelfs.find(sh => sh.dataset.shelfId === exceptEl.dataset.underShelf);
        const seen = new Set();
        while (cur && !seen.has(cur)) {
          seen.add(cur);
          exemptCarriers.add(carrierId(cur));
          cur = cur.dataset.stackedOn ? carrierById(cur.dataset.stackedOn) : null;
        }
      }
      const hit = (el, elLeft, elRow, elInk) =>
        el !== exceptEl && blockLevel(el) === level && elRow === row
        && !(el.dataset.underShelf && exceptEl
          && exceptEl.dataset.shelfId === el.dataset.underShelf)
        && a0 < elLeft + elInk.x + elInk.w - 1
        && elLeft + elInk.x + 1 < a1;
      for (const p of pots) {
        const s = getPotPos(p);
        const b = potInkBox(p);
        if (hit(p, s.left, s.row, { x: b.left, w: b.w })) return false;
      }
      for (const b of bins) {
        if (hit(b, Number(b.dataset.binLeft), b.dataset.binRow, binInkBox(b))) return false;
      }
      for (const c of cans) {
        if (hit(c, Number(c.dataset.canLeft), c.dataset.canRow, CAN_INK)) return false;
      }
      for (const c of clocks) {
        if (c.dataset.clockId && exemptCarriers.has(c.dataset.clockId)) continue;
        if (hit(c, Number(c.dataset.clockLeft), c.dataset.clockRow, CLOCK_INK)) return false;
      }
      for (const sh of shelfs) {
        if (sh.dataset.shelfId && exemptCarriers.has(sh.dataset.shelfId)) continue;
        if (hit(sh, Number(sh.dataset.shelfLeft), sh.dataset.shelfRow, shelfInk(sh))) return false;
      }
      for (const c of candles) {
        if (hit(c, Number(c.dataset.candleLeft), c.dataset.candleRow, CANDLE_INK)) return false;
      }
      for (const c of shortCandles) {
        if (hit(c, Number(c.dataset.shortCandleLeft), c.dataset.shortCandleRow, SHORT_CANDLE_INK)) return false;
      }
      for (const l of lamps) {
        const inkX = l.dataset.facing === 'right' ? 11 : LAMP_INK.x;
        if (hit(l, Number(l.dataset.lampLeft), l.dataset.lampRow, { x: inkX, w: LAMP_INK.w })) return false;
      }
      return true;
    }
    function potBlockInk(pot) {
      if (!pot) return { x: 8, w: 16 }; // a new pot starts clay-sized
      const b = potInkBox(pot);
      return { x: b.left, w: b.w };
    }
    function lampBlockInk(lamp) {
      const inkX = lamp && lamp.dataset.facing === 'right' ? 11 : LAMP_INK.x;
      return { x: inkX, w: LAMP_INK.w };
    }

    function posIsFree(left, row, exceptPot) {
      return shelfSpotFree(potBlockInk(exceptPot), left, row, exceptPot);
    }

    // Resolve a drop: the drop point if free, else the nearest free spot
    // on the same row (scanning outward 1 unit at a time, left first),
    // else null (row full — the pot snaps back to the drag origin).
    function resolveDrop(left, row, exceptPot) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(left)));
      if (posIsFree(lo, row, exceptPot)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && posIsFree(lo - d, row, exceptPot)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && posIsFree(lo + d, row, exceptPot)) return { left: lo + d, row };
      }
      return null;
    }

    // ---------- Intro hint flow ----------
    // The hint stays at one fixed spot (pointing at the top-left pot)
    // and never follows a pot. It starts as "click to add a plant!".
    // After the first plant is planted it becomes "water your plant to
    // track your progress!" — and it stays there until the first
    // watering, no matter how much you move pots around. After the
    // first watering it becomes "drag to move!", and only a move made
    // after that prompt makes the hint and arrow go away for good
    // (for the session). A move before anything is planted doesn't
    // count either.
    // Finishing the intro is remembered PER ACCOUNT (at
    // his word — all the tutorials work this way, like
    // the bin tutorial always did): signed in, the flag
    // lives under the account's own key in this browser
    // and in the account's cloud row, so it follows the
    // account to any device and one account's finish
    // never counts for another account sharing the
    // browser. (The old single browser-wide flag did
    // leak that way: a new account signing in here was
    // counted as finished.) A guest has no account, so
    // a guest's flag is kept per tab session instead.
    // The cloud copies are loaded by the sign-in hook.
    // (lsGet/ssGet are defined with the accounts code;
    // they are hoisted and safe to call here. The
    // account's email is read from the tab's session
    // record — the signedInEmail variable is not
    // declared yet this early in the script.)
    const INTRO_TUTORIAL_KEY = 'hg.tutorialDone.v1';
    const INTRO_TUTORIAL_SESSION_KEY = 'hg.tutorialDone.session.v1';
    let cloudIntroTutorialDone = false;
    let introDoneMarked = false;

    function introTutorialDone() {
      if (cloudIntroTutorialDone) return true;
      const email = ssGet('hg.cloudEmail.v1');
      if (email) return !!lsGet(INTRO_TUTORIAL_KEY + '.' + email);
      return !!ssGet(INTRO_TUTORIAL_SESSION_KEY);
    }

    function markIntroTutorialDone() {
      if (introDoneMarked) return;
      introDoneMarked = true;
      const email = ssGet('hg.cloudEmail.v1');
      if (email) {
        lsSet(INTRO_TUTORIAL_KEY + '.' + email, '1');
        cloudIntroTutorialDone = true;
        if (window.hgCloud && window.hgCloud.saveIntroTutorialDone) {
          try { window.hgCloud.saveIntroTutorialDone(); } catch (e) { }
        }
      } else {
        ssSet(INTRO_TUTORIAL_SESSION_KEY, '1');
      }
    }

    // The shop button replaced the add-a-pot button (at
    // his word): it appears with the rest of the corner
    // stack when the intro finishes. (It used to wait for
    // the garden's second day — the day-2 unlock is gone.)
    // The shop's first-visit guide starts here (the
    // rest lives with the shop code): an arrow points
    // at the shop pill when it first appears, until the
    // shop is opened once. Its spent flag is per
    // account too, exactly like the intro's above. This
    // runs early — before the shop section exists — so
    // it looks its element up on each call.
    const SHOP_INTRO_KEY = 'hg.shopIntro.v1';
    const SHOP_INTRO_SESSION_KEY = 'hg.shopIntro.session.v1';
    let cloudShopIntroDone = false;

    function shopIntroSpent() {
      if (cloudShopIntroDone) return true;
      const email = ssGet('hg.cloudEmail.v1');
      if (email) return !!lsGet(SHOP_INTRO_KEY + '.' + email);
      return !!ssGet(SHOP_INTRO_SESSION_KEY);
    }

    function refreshShopPillArrow() {
      const el = document.getElementById('shop-pill-arrow');
      if (el) el.hidden = !(hasMovedFirstPot && !shopIntroSpent());
    }

    function refreshShopButton() {
      const shopBtn = document.getElementById('ui-shop');
      if (shopBtn) shopBtn.classList.toggle('is-visible', hasMovedFirstPot);
      refreshShopPillArrow();
    }

    const tutorialFinished = introTutorialDone();
    let hasPlantedFirstPlant = tutorialFinished;
    let hasWateredFirstPlant = tutorialFinished;
    let hasMovedFirstPot = tutorialFinished;

    function updateHint() {
      const hint = document.querySelector('.hint');
      const hintArrow = document.querySelector('.hint-arrow');
      if (hasMovedFirstPot) {
        // Remember the finished tutorial for this account.
        markIntroTutorialDone();
        if (hint) hint.remove();
        if (hintArrow) hintArrow.remove();
        // The intro is finished: reveal the corner stack — the
        // currency pill, the shop button and the sign-in text
        // all appear together.
        refreshShopButton();
        const currencyBtn = document.getElementById('ui-currency');
        if (currencyBtn) currencyBtn.classList.add('is-visible');
        const signInText = document.getElementById('ui-signin');
        if (signInText) signInText.classList.add('is-visible');
        // The accounts section has a second signed-out
        // message for this moment ("sign in to save your
        // plants"); it decides whether it applies.
        if (window.hgOnTutorialDone) window.hgOnTutorialDone();
        return;
      }
      if (hasWateredFirstPlant && hint) {
        hint.textContent = 'drag to move!';
      } else if (hasPlantedFirstPlant && hint) {
        hint.textContent = 'water your plant to track your progress!';
      }
      positionHint();
    }

    // A returning user who finished the tutorial on an earlier
    // visit: apply it right away — no hint, and the corner UI is
    // revealed from the start.
    if (hasMovedFirstPot) updateHint();

    // Keep the hint text centred on the arrow. The hint itself never
    // moves: it stays at its fixed spot (CSS top 23, arrow top 29,
    // pointing at the top-left pot) and no longer follows any pot.
    // This only re-centres the text when the wording changes, since
    // the prompts are different lengths.
    function positionHint() {
      const hint = document.querySelector('.hint');
      if (!hint) return;
      const centreX = 83.68; // centre of the arrow as placed by CSS
      // Centre the text on the arrow: measure its rendered width and
      // convert back to design units, so calc() keeps it right if the
      // stage rescales. (No translateX: the bob animation owns transform.)
      const stageWidth = stageEl.getBoundingClientRect().width;
      if (stageWidth > 0 && hint.offsetWidth > 0) {
        const textWidthDesign = hint.offsetWidth / (stageWidth / 256);
        hint.style.left = `calc(${centreX - textWidthDesign / 2}px * var(--scale))`;
      }
    }

    function noteFirstWatered() {
      if (hasWateredFirstPlant) return;
      hasWateredFirstPlant = true;
      updateHint();
    }

    function noteFirstPotMoved() {
      if (hasMovedFirstPot) return;
      // A move only dismisses the hint once the "drag to move!"
      // prompt is showing (after the first watering). The water tip
      // only goes away when you water, so moves before that leave it
      // alone; a move before anything is planted doesn't count either.
      if (!hasPlantedFirstPlant || !hasWateredFirstPlant) return;
      hasMovedFirstPot = true;
      updateHint();
    }

    // ---------- Add-a-pot button ----------
    // Revealed by updateHint once the intro flow is finished (above).
    // Each press adds one empty pot at the first free shelf slot —
    // the designed slots in order (top row left to right, then the
    // bottom row). If every slot happens to be blocked by dragged
    // pots, the nearest free spot to the first slot is used instead;
    // if a shelf is completely full, nothing happens. The new pot's
    // home is where it appears, so "reset position" returns it there.
    // ---------- Sound effects ----------
    // Hand-rolled Web Audio playback (the route Shusuke
    // chose, with files he makes himself): each effect is
    // one or more takes under sfx/, fetched and decoded once
    // and replayed from memory. A play picks a take at
    // random. A missing or unreadable file plays as silence,
    // so the game never breaks on a sound.
    const SFX = {
      potplace: ['sfx/potplace1.wav', 'sfx/potplace2.wav', 'sfx/potplace3.wav'],
      commit: ['sfx/commit.wav'],
      hover: ['sfx/hover.wav'],
      close: ['sfx/close.wav'],
    };
    let sfxCtx = null;
    const sfxLoads = {}; // src -> Promise<AudioBuffer|null>

    function sfxContext() {
      if (sfxCtx) return sfxCtx;
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      try { sfxCtx = new AC(); } catch (err) { return null; }
      return sfxCtx;
    }

    function loadSfx(src) {
      if (!sfxLoads[src]) {
        const ctx = sfxContext();
        const doFetch = typeof fetch === 'function' ? fetch : window.fetch;
        if (!ctx || !doFetch) {
          sfxLoads[src] = Promise.resolve(null);
        } else {
          sfxLoads[src] = doFetch(src)
            .then(r => r.arrayBuffer())
            .then(buf => ctx.decodeAudioData(buf))
            .catch(() => null);
        }
      }
      return sfxLoads[src];
    }

    function playSfx(name) {
      const takes = SFX[name];
      if (!takes) return;
      const ctx = sfxContext();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume();
      const src = takes[(Math.random() * takes.length) | 0];
      loadSfx(src).then(buffer => {
        if (!buffer) return;
        try {
          const node = ctx.createBufferSource();
          node.buffer = buffer;
          node.connect(ctx.destination);
          node.start();
        } catch (err) { /* a sound must never break the game */ }
      });
    }

    // Warm the sounds on the first press: the context may
    // only start inside a user gesture, and having the takes
    // decoded ahead of time keeps the first real play instant.
    document.addEventListener('pointerdown', () => {
      const ctx = sfxContext();
      if (ctx && ctx.state === 'suspended') ctx.resume();
      for (const name in SFX) SFX[name].forEach(loadSfx);
    });

    // Background music: his Beach Night track, compressed
    // to an mp3 for the web (the 48MB wav is too heavy for
    // a page). It does not start on its own (at his
    // word): a radio item is coming, and clicking the
    // radio will call startMusic. It fades in over about
    // two seconds and plays once, no loop (at his word).
    // A missing file is silence, like the sfx.
    const MUSIC_SRC = 'Music/beach-night-1.mp3';
    const MUSIC_VOLUME = 0.4;
    let musicEl = null;
    function startMusic() {
      if (musicEl) return;
      try {
        musicEl = new Audio(MUSIC_SRC);
      } catch (err) { return; }
      musicEl.volume = 0;
      const played = musicEl.play();
      if (played && played.catch) played.catch(() => { musicEl = null; });
      const fade = setInterval(() => {
        if (!musicEl) { clearInterval(fade); return; }
        musicEl.volume = Math.min(MUSIC_VOLUME, musicEl.volume + MUSIC_VOLUME / 20);
        if (musicEl.volume >= MUSIC_VOLUME) clearInterval(fade);
      }, 100);
    }

    // The UI sounds: the hover tick is for plants and bins
    // only — for a plant it plays as its details popup opens
    // (see handlePotClick); for a bin, see
    // noteSfxBinHover. Opening a panel makes no sound (the
    // recording that briefly served as the open sound moved
    // to commit duty — it is sfx/commit.wav now).
    // Set by a commit press (the commit sound covers the
    // panel close that follows it) and by a panel swap (a
    // swap is not a close: the incoming panel opens
    // silently, so the outgoing one's close stays silent
    // too): the close stays silent that once (consumed by
    // the close functions).
    let sfxSuppressNextClose = false;

    function addPot() {
      const pot = document.createElement('button');
      pot.classList.add('pot');
      pot.setAttribute('type', 'button');
      pot.setAttribute('aria-label', 'Add a plant');
      let spot = null;
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (posIsFree(left, row, pot)) { spot = { left, row }; break; }
        }
        if (spot) break;
      }
      if (!spot) {
        for (const row of ['top', 'bottom']) {
          spot = resolveDrop(SLOT_COL_LEFT[0], row, pot);
          if (spot) break;
        }
      }
      if (!spot) return null; // both shelves are full
      stageEl.appendChild(pot);
      pots.push(pot);
      setPotPos(pot, spot.left, spot.row);
      pot.dataset.homeLeft = String(spot.left);
      pot.dataset.homeRow = spot.row;
      updatePotZOrder(pot);
      wirePotDrag(pot);
      wirePotClick(pot);
      // A new pot lands on the shelf: the place sound.
      playSfx('potplace');
      return pot;
    }



    // ---------- Drag-and-drop pots (pointer + keyboard) ----------
    // Free-form like the space: horizontal position is continuous
    // (integer design units, clamped to the shelf), vertical position
    // snaps to the nearest shelf row. Overlap is prevented by the
    // per-type detection zone (the visible sprite shrunk by 1 unit
    // per side); a blocked drop slides to the nearest free spot, or
    // snaps back to the drag origin if the row is full.
    const DRAG_THRESHOLD = 3; // design units of pointer travel to start a drag
    let dragState = null; // { pot, startClientX, startClientY, moved, origPos, stageRect }
    // Marquee multi-move state (the tool itself lives
    // after the stacking code; the state is declared
    // here so save/undo/restore can touch it safely).
    const marqueeSelection = new Set();
    let marqueeOverlayEls = [];
    let marqueeState = null;
    let groupDragState = null;
    let shelfResizeState = null;

    // Ctrl+Z undoes a move (his word): every finished drag
    // that changed an item's spot is remembered, and each
    // press puts the last one back where it started.
    const moveUndoStack = [];
    function recordMove(kind, el, from, to) {
      if (from.left === to.left && from.row === to.row && from.top === to.top
        && from.w === to.w && from.h === to.h) return;
      moveUndoStack.push({ kind, el, from: { ...from } });
      if (moveUndoStack.length > 10) moveUndoStack.shift(); // keep the last 10 moves (his word)
    }
    function undoMove() {
      while (moveUndoStack.length) {
        const m = moveUndoStack.pop();
        const lists = { pot: pots, bin: bins, can: cans, clock: clocks, candle: candles, shortCandle: shortCandles, lamp: lamps, shelf: shelfs, driedFlowers, banner: banners, hanging: hangings };
        if (m.kind === 'group') {
          // A whole marquee group goes back at once;
          // clocks first so a carried rider rides back.
          const items = m.items.filter(it => lists[it.kind] && lists[it.kind].includes(it.el));
          if (!items.length) continue;
          const ordered = [...items].sort((a, b) =>
            ((a.kind === 'clock' || a.kind === 'shelf') ? 0 : 1)
            - ((b.kind === 'clock' || b.kind === 'shelf') ? 0 : 1));
          for (const it of ordered) {
            // A rider still stacked on a group clock
            // rides it back; setting it directly would
            // drop its raised paint order.
            if (it.el.dataset.stackedOn && items.some(c => (c.kind === 'clock' || c.kind === 'shelf')
              && (c.el.dataset.clockId === it.el.dataset.stackedOn
                || c.el.dataset.shelfId === it.el.dataset.stackedOn))) continue;
            marqueeSetPos(it.kind, it.el, it.from);
          }
          // Undone shelves were just moved: they come
          // to the front, relative order kept.
          for (const it of items.filter(it => it.kind === 'shelf')
            .sort((a, b) => shelfZ(a.el) - shelfZ(b.el))) {
            bringShelfToFront(it.el);
          }
          for (const it of items) bringGlowSourceFront(it.el);
          refreshMarqueeSelectionVisual();
          saveGarden();
          return;
        }
        if (!lists[m.kind] || !lists[m.kind].includes(m.el)) continue; // deleted since
        if (m.kind === 'pot') setPotPos(m.el, m.from.left, m.from.row);
        else if (m.kind === 'bin') setBinPos(m.el, m.from.left, m.from.row);
        else if (m.kind === 'can') setCanPos(m.el, m.from.left, m.from.row);
        else if (m.kind === 'clock') setClockPos(m.el, m.from.left, m.from.row);
        else if (m.kind === 'candle') setCandlePos(m.el, m.from.left, m.from.row);
        else if (m.kind === 'shortCandle') setShortCandlePos(m.el, m.from.left, m.from.row);
        else if (m.kind === 'lamp') setLampPos(m.el, m.from.left, m.from.row);
        else if (m.kind === 'shelf') {
          if (m.from.w) applyShelfSize(m.el, m.from.left, m.from.w, m.from.h);
          else setShelfPos(m.el, m.from.left, m.from.row);
        }
        else if (m.kind === 'driedFlowers') setDriedFlowersPos(m.el, m.from.left, m.from.top);
        else if (m.kind === 'banner') setBannerPos(m.el, m.from.left, m.from.top);
        else if (m.kind === 'hanging') setHangingPos(m.el, m.from.left, m.from.top);
        if (m.kind === 'shelf') bringShelfToFront(m.el); // just moved back
        bringGlowSourceFront(m.el);
        refreshMarqueeSelectionVisual();
        saveGarden();
        return;
      }
    }
    document.addEventListener('keydown', (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey) return;
      if (e.key !== 'z' && e.key !== 'Z') return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      e.preventDefault();
      undoMove();
    });
    let suppressNextPotClick = false;
    let suppressPotClickFor = null; // the pot whose drag tail must not open the menu
    // Arms the post-drag click suppression. Called the moment
    // a drag starts moving — not only when the drag ends —
    // so the click the release produces is swallowed whenever
    // it arrives: the flag does NOT expire on a timer (a
    // browser can deliver the click late — a drag that ends
    // where it started, out and back, outlived the old
    // 300 ms window and opened the edit page). It stays armed
    // until the click consumes it, or the next press on a pot
    // or bin supersedes it (see the begin*Drag functions).
    function armPotClickSuppression() {
      suppressNextPotClick = true;
    }

    // The last press point on a pot or bin, kept so a click
    // can be told apart from the tail of a drag gesture the
    // suppression flag never saw: a press on a PLANT starts
    // no drag at all (only the pot's sprite is a drag
    // handle), so dragging a plant and letting go while
    // still over it would otherwise read as a plain click.
    // A real click presses and releases at (nearly) the same
    // spot; a release a drag's distance from its press is a
    // drag, wherever the gesture started.
    let lastPressPoint = null;
    let pressMaxExcursion = 0; // furthest the pointer strayed since press
    document.addEventListener('pointerdown', (e) => {
      lastPressPoint = { x: e.clientX, y: e.clientY };
      pressMaxExcursion = 0;
    }, true);
    document.addEventListener('pointermove', (e) => {
      if (!lastPressPoint || !(e.buttons & 1)) return;
      const rect = stageEl.getBoundingClientRect();
      const dx = (e.clientX - lastPressPoint.x) * (256 / (rect.width || 1));
      const dy = (e.clientY - lastPressPoint.y) * (144 / (rect.height || 1));
      pressMaxExcursion = Math.max(pressMaxExcursion, Math.hypot(dx, dy));
    }, true);

    function clickWasDrag(e) {
      if (!lastPressPoint || !e || typeof e.clientX !== 'number') return false;
      const rect = stageEl.getBoundingClientRect();
      const dx = (e.clientX - lastPressPoint.x) * (256 / (rect.width || 1));
      const dy = (e.clientY - lastPressPoint.y) * (144 / (rect.height || 1));
      return Math.hypot(dx, dy) >= DRAG_THRESHOLD || pressMaxExcursion >= DRAG_THRESHOLD;
    }

    // Pointer travel since dragstart, converted to design units.
    function designDelta(e) {
      const w = dragState.stageRect.width || 1;
      const h = dragState.stageRect.height || 1;
      return {
        dx: (e.clientX - dragState.startClientX) * (256 / w),
        dy: (e.clientY - dragState.startClientY) * (144 / h),
      };
    }

    // Drag-to-delete: while a pot is dragged, an X marker floats
    // above the spot the drag started from; dropping the pot on it
    // deletes the pot. The marker box is 13.2x13.2 with the visible
    // X being the centred 6x6 of the sprite.
    const deleteXEl = document.getElementById('drag-delete-x');
    const DELETE_X_SIZE = 13.2;
    const DELETE_X_INK = 6;

    // The tallest visible pixel of a pot and its plant
    // together, as a top within the pot's own box: the pot
    // sprite's ink top, or the plant's, whichever is higher.
    function potTallestTop(pot) {
      const potBox = potInkBox(pot);
      let tallest = potBox ? potBox.top : POT_SIZE - 13;
      const plantBox = plantInkBox(pot);
      if (plantBox) tallest = Math.min(tallest, plantBox.top);
      return tallest;
    }

    // Where the delete marker sits for a drag that started at pos
    // (design units): centred on the item, with the visible X's
    // bottom edge floating 8 units above the item's tallest
    // visible pixel — his rule for every draggable item (pots
    // measure pot + flower, bins their jar/flower ink, cans
    // their sprite ink). tallestTop is that pixel's stage top.
    // The delete X's height offset for a drag: a
    // rider's stack dy. An item in front of a shelf
    // gets the X at shelf-top height (his word).
    function deleteXDy(state) {
      if (state.wasUnderShelf) {
        const sh = shelfs.find(s => s.dataset.shelfId === state.wasUnderShelf);
        return sh ? effectiveStackDy(sh) + carrierStackDy(sh) : SHELF_INK.y - 32;
      }
      return state.wasStackDy || 0;
    }

    function deleteXBox(pos, tallestTop, centerLeft) {
      const inkBottom = (DELETE_X_SIZE - DELETE_X_INK) / 2 + DELETE_X_INK;
      return {
        left: (centerLeft !== undefined ? centerLeft : pos.left + POT_SIZE / 2)
          - DELETE_X_SIZE / 2,
        top: tallestTop - 8 - inkBottom,
      };
    }

    function beginPotDrag(pot, e) {
      if (dragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      lastPressPoint = { x: e.clientX, y: e.clientY };
      // A fresh press supersedes any stale click suppression
      // (a drag whose click never arrived must not eat the
      // click this press is about to produce).
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      // Start the drag on the pot whose sprite contains the pointer,
      // not necessarily the pot whose (larger, overlapping) button box
      // was on top — otherwise a drag starting on a neighbour's sprite
      // would move the wrong pot. The drag zone is the pot's full
      // sprite only: a press on the plant above it does not drag.
      const target = potAtPoint(e.clientX, e.clientY, isInDragZone);
      if (!target) return;
      if (marqueeBeginGuard(target, e)) return; // group drag, or selection cleared
      const stageRect = stageEl.getBoundingClientRect();
      dragState = {
        pot: target,
        startClientX: e.clientX,
        startClientY: e.clientY,
        // The pointer's drag-start position in design units, so the
        // delete marker can hit-test the pointer during the drag.
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getPotPos(target),
        wasStackedOn: target.dataset.stackedOn || null,
        wasUnderShelf: target.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(target),
        stageRect,
      };
      try { target.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function movePotDrag(e) {
      if (!dragState) return;
      const { dx, dy } = designDelta(e);
      if (!dragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (!dragState.moved) {
        dragState.moved = true;
        armPotClickSuppression();
        // Dragging hides the details popup.
        closePlantDetailsModal();
        dragState.pot.classList.add('is-dragging');
        // A drag counts even if the pot ends up back where it started:
        // this pot is now the front of its size tier (the previous
        // front of that tier drops back to its base).
        notePotDragged(dragState.pot);
        // Lift above every tier while dragging: the .is-dragging rule
        // (z-index 50) is overridden by an inline tier z-index, so a
        // small pot would otherwise drag underneath its neighbours.
        dragState.pot.style.zIndex = 50;
        // Show the delete marker above the drag's starting spot.
        // Every pot can be deleted, even the last one — the
        // shelf is allowed to stand empty. But not during the
        // intro tutorial: while it runs, the X never appears
        // (and never arms — arming keys off deleteShown).
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(dragState.origPos, SLOT_ROW_TOP[dragState.origPos.row] + deleteXDy(dragState) + potTallestTop(dragState.pot));
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          dragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const pot = dragState.pot;
      const orig = dragState.origPos;
      const left = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(orig.left + dx)));
      // Row from the drag (see dragRow): the cursor's two
      // shelf lines decide, against the row the pot is on.
      const row = dragRow(getPotPos(pot).row, dragState.startDesignY + dy);
      // Over a clock's face the pot snaps onto its top,
      // like it snaps to a shelf (see applyDragStackSnap).
      applyDragStackSnap(pot, left, row, setPotPos, posIsFree, dragState.startDesignY + dy);
      // Delete arming: the pointer inside the marker's visible X
      // (grown by 4 units so it is easy to hit) arms the delete;
      // releasing the drag then deletes the pot instead of dropping.
      if (dragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(dragState) + potTallestTop(dragState.pot));
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = dragState.startDesignX + dx;
        const py = dragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        dragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endPotDrag(e, cancelled) {
      if (!dragState) return;
      const state = dragState;
      dragState = null;
      const pot = state.pot;
      // A fast flick can deliver no pointermove events at
      // all, so the drag never "started" — but if the release
      // lands far from the press, it was a drag, not a click.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) {
          closePlantDetailsModal();
        }
      }
      pot.classList.remove('is-dragging', 'is-blocked');
      // The delete marker only lives for the length of a drag.
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      // Restore the size-tier z-index after the drag lift (above).
      if (state.moved) updatePotZOrder(pot);
      if (cancelled || !state.moved) {
        // Plain click, or a cancelled drag: back to the drag origin.
        if (state.moved) restoreDragOrigin(pot, state, setPotPos);
        return; // plain click — let the click handler open the modal
      }
      armPotClickSuppression();
      suppressPotClickFor = pot;
      // A click is suppressed for 300 ms after a real drag so dragging
      // does not also open a popup.
      if (state.deleteArmed) {
        // Dropped on the delete marker: the pot (and any plant in
        // it) is removed instead of landing anywhere.
        deletePot(pot);
        return;
      }
      const pos = getPotPos(pot);
      const target = pot.dataset.stackedOn ? pos
        : tryStackOnCarrier(pot, pos.left, pos.row) || resolveDrop(pos.left, pos.row, pot);
      if (!target) {
        restoreDragOrigin(pot, state, setPotPos); // row full — snap back
        playSfx('potplace'); // it still lands, back where it started
        return;
      }
      setPotPos(pot, target.left, target.row);
      if (pot.dataset.stackedOn) pot.style.zIndex = stackedZ(pot, target.row);
      recordMove('pot', pot, state.origPos, target);
      if (target.left !== state.origPos.left || target.row !== state.origPos.row) {
        noteFirstPotMoved();
      }
      // Let go after a drag: the pot lands with the place sound.
      playSfx('potplace');
    }


    // Deleting a plant takes its collected dew out of
    // today's tally (his word): a burst of drop1 sprites
    // from the delete X marks the loss, styled like the
    // dew scatter's mist send-off when dew is collected
    // (animateDewScatterOut, at his word): eight small
    // drops scattered around the X, each pulsing at its
    // own pace, all drifting outwards from the X at once
    // over 889ms with the mist's easing while a separate
    // linear fade, starting immediately, finishes 0.4s
    // before the drift does. Fires on a plant deletion
    // — the drag-to-delete X (deletePot) and the remove
    // buttons (where the burst comes from the spot the
    // X floats at for that pot) — only when collected
    // dew actually leaves today's tally with the plant:
    // uncollected dew was never in the total, and a dead
    // plant's -2 leaving raises it, so neither bursts.
    // An empty pot deleting bursts nothing.
    function burstDeleteDrops(pot) {
      if (!pot || !pot.classList.contains('has-plant')) return 0;
      if (pot.dataset.dewCollected !== 'true'
        || !(parseInt(pot.dataset.dewToday || '0', 10) > 0)) return 0;
      const pos = getPotPos(pot);
      const box = deleteXBox(pos,
        SLOT_ROW_TOP[pos.row] + effectiveStackDy(pot) + potTallestTop(pot));
      const rect = stageEl.getBoundingClientRect();
      const scale = rect.width ? rect.width / 256 : 1; // px per design unit
      const cx = rect.left + (box.left + DELETE_X_SIZE / 2) * scale;
      const cy = rect.top + (box.top + DELETE_X_SIZE / 2) * scale;
      const host = document.body || stageEl;
      const count = 8; // the dew mist's eight drops
      const DURATION = 889; // the mist drift, same speed
      const FADE = DURATION - 400; // fade finishes 0.4s before the drift
      for (let i = 0; i < count; i++) {
        const drop = document.createElement('img');
        drop.src = 'assets/drop1.png';
        drop.className = 'dew-flyer delete-drop-burst';
        drop.alt = '';
        // Small and varied like the mist specks: drop1's
        // visible drop is ~1/4 of its box, so boxes of
        // 4-8 units give ~1-2 unit drops.
        const dropSize = (4 + Math.random() * 4) * scale;
        // Scattered around the X to start, as the mist is
        // scattered on and around the plant.
        const angle = Math.random() * Math.PI * 2;
        const radius = Math.random() * 6; // design units from the X
        const ox = Math.cos(angle) * radius;
        const oy = Math.sin(angle) * radius;
        drop.style.left = `${(cx + ox * scale - dropSize / 2).toFixed(1)}px`;
        drop.style.top = `${(cy + oy * scale - dropSize / 2).toFixed(1)}px`;
        drop.style.width = `${dropSize.toFixed(1)}px`;
        drop.style.height = `${dropSize.toFixed(1)}px`;
        // The mist pulse, each drop at its own pace.
        drop.style.animationDuration = `${(1.4 + Math.random() * 1.8).toFixed(2)}s`;
        drop.style.animationDelay = `${(-Math.random() * 2).toFixed(2)}s`;
        host.appendChild(drop);
        // Drift outwards from the X, the mist's recipe:
        // 3.5-6.5 design units further out, quick at first
        // and landing at rest (cubic-bezier(0.333, 0.5,
        // 0.667, 1)), added on top of the pulse.
        let dx = ox;
        let dy = oy;
        const len = Math.hypot(dx, dy);
        if (len < 0.01) { dx = i % 2 ? 1 : -1; dy = -1; } else { dx /= len; dy /= len; }
        const dist = 3.5 + Math.random() * 3;
        const done = () => drop.remove();
        setTimeout(done, DURATION + 400); // sweep if a finish never reports
        if (typeof drop.animate === 'function') {
          try {
            const drift = drop.animate([
              { transform: 'translate(0px, 0px)' },
              { transform: `translate(${(dx * dist * scale).toFixed(1)}px, ${(dy * dist * scale).toFixed(1)}px)` },
            ], { duration: DURATION, easing: 'cubic-bezier(0.333, 0.5, 0.667, 1)', fill: 'forwards', composite: 'add' });
            if (drift && drift.finished && typeof drift.finished.then === 'function') {
              drift.finished.then(done).catch(done);
            }
          } catch (e) { /* sweep above removes it */ }
          try {
            drop.animate([
              { opacity: 1 },
              { opacity: 0 },
            ], { duration: FADE, easing: 'linear', fill: 'forwards' });
          } catch (e) { /* sweep above removes it */ }
        }
      }
      return count;
    }

    // Removes a pot from the shelf for good, plant and all (the
    // plant's state lives in the pot's dataset, so it goes with the
    // element). Only called from a drop on the delete marker. The
    // last pot can go too: the shelf just stands empty.
    function deletePot(pot) {
      burstDeleteDrops(pot);
      // A decor pot was paid for: deleting it refunds its
      // price into today's tally (at his word). A plain
      // pot is free, so nothing comes back.
      if (pot.dataset.decor === 'true') refundShopPrice('decor', pot);
      const i = pots.indexOf(pot);
      if (i !== -1) pots.splice(i, 1);
      if (activePot === pot) activePot = null;
      pot.remove();
      if (pots.length === 0 && !hasMovedFirstPot) {
        // The shelf is empty and the intro never finished:
        // nothing is left to plant, water or move, so the intro
        // ends here — the corner stack appears, and a pot can
        // be added back.
        hasPlantedFirstPlant = true;
        hasWateredFirstPlant = true;
        hasMovedFirstPot = true;
        updateHint();
      }
      updateDewDrops();
      saveGarden();
    }

    // Wires one pot's drag + arrow-key handlers. Called for the
    // starting pot at load and for each pot the button adds.
    function wirePotDrag(pot) {
      pot.addEventListener('pointerdown', (e) => {
        // Collecting dew has first precedence: a press anywhere
        // on a plant (or its pot) with drops waiting collects
        // them instead of starting a drag. The click the press
        // goes on to produce is swallowed in wirePotClick, so the
        // popup doesn't open on top of the collection.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        dewSwallowPot = null; // a fresh press supersedes a pending swallow
        // A press on this pot's clear canvas that lands on a
        // bin's jar belongs to the bin — the jar stays grabbable
        // even where a pot's box overlaps it.
        if (!isInDragZone(pot, e.clientX, e.clientY)) {
          const binTarget = binAtPoint(e.clientX, e.clientY);
          if (binTarget) { beginBinDrag(binTarget, e); return; }
          const canTarget = canAtPoint(e.clientX, e.clientY);
          if (canTarget) { beginCanDrag(canTarget, e); return; }
          const clockTarget = clockAtPoint(e.clientX, e.clientY);
          if (clockTarget) { beginClockDrag(clockTarget, e); return; }
          const candleTarget = candleAtPoint(e.clientX, e.clientY);
          if (candleTarget) { beginCandleDrag(candleTarget, e); return; }
          const shortCandleTarget = shortCandleAtPoint(e.clientX, e.clientY);
          if (shortCandleTarget) { beginShortCandleDrag(shortCandleTarget, e); return; }
          const lampTarget = lampAtPoint(e.clientX, e.clientY);
          if (lampTarget) { beginLampDrag(lampTarget, e); return; }
          const shelfTarget = shelfAtPoint(e.clientX, e.clientY);
          if (shelfTarget) { beginShelfDrag(shelfTarget, e); return; }
          const driedFlowersTarget = driedFlowersAtPoint(e.clientX, e.clientY);
          if (driedFlowersTarget) { beginDriedFlowersDrag(driedFlowersTarget, e); return; }
          const bannerTarget = bannerAtPoint(e.clientX, e.clientY);
          if (bannerTarget) { beginBannerDrag(bannerTarget, e); return; }
          const hangingTarget = hangingAtPoint(e.clientX, e.clientY);
          if (hangingTarget) { beginHangingDrag(hangingTarget, e); return; }
        }
        beginPotDrag(pot, e);
      });
      pot.addEventListener('pointermove', (e) => {
        if (dragState && dragState.pot === pot) movePotDrag(e);
      });
      pot.addEventListener('pointerup', (e) => {
        if (dragState && dragState.pot === pot) endPotDrag(e, false);
      });
      pot.addEventListener('pointercancel', (e) => {
        if (dragState && dragState.pot === pot) endPotDrag(e, true);
      });
      pot.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getPotPos(pot);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(POT_MAX_LEFT, pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        if (row !== pos.row) {
          // Row change uses the same nearest-free-spot resolution as a drop.
          const target = resolveDrop(left, row, pot);
          if (!target) return;
          setPotPos(pot, target.left, target.row);
        } else {
          // Same-row move into a blocked spot does nothing.
          if (!posIsFree(left, row, pot)) return;
          setPotPos(pot, left, row);
        }
        noteFirstPotMoved();
      });
    }

    pots.forEach(wirePotDrag);

    const repeatOptions = ['daily', 'weekly', 'monthly', 'yearly'];
    let repeatIndex = 0;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthDays = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    let yearMonthIndex = 0;
    let activePot = null;
    let currentDetailsPot = null;
    // The open popup's visible-ink box, as fractions of
    // the dialog box (set by openPlantDetailsModal).
    let pdInkBox = null;

    // Plant details popup artwork + position, computed from the pot's
    // live position so the popup follows the pot after dragging.
    // The dialog is 236 units wide. Spike offsets measured from the PNG
    // artwork: left art 73, mid art 119, flipped left art 163 (= 236 - 73).
    // Dialog left = pot centre - spike, rounded, which reproduces the
    // original mid configs exactly (c2: -6, c3: 24). Zones follow the
    // pot centre: <98 left art, 98-158 mid art, >158 flipped left art.
    function getPopupConfig(pot) {
      const pos = getPotPos(pot);
      const potCentre = pos.left + POT_SIZE / 2;
      let bg;
      let spike;
      if (potCentre < 98) {
        bg = 'assets/ui-popup-left.png';
        spike = 73;
      } else if (potCentre > 158) {
        bg = 'assets/ui-popup-left.png';
        spike = 163;
      } else {
        bg = 'assets/ui-popup-mid.png';
        spike = 119;
      }
      return {
        bg,
        left: Math.round(potCentre - spike),
        // On the bottom shelf the popup is upside down,
        // and its height follows the plant (at his word):
        // the spike tip sits 5 units above the plant's
        // highest visible pixel. The bg sprite flips
        // around its own centre, so the rendered tip is
        // at top + (124 - 31) = top + 93 — the -20
        // translate on .pd-content moves only the text
        // layer, NOT the sprite (an earlier formula
        // wrongly subtracted it and put the tip 20
        // units too low, down by the pot's bottom).
        // So top = the pixel's stage height - 5 - 93.
        // A pot with no plant anchors on the pot's own
        // top.
        top: pos.row === 'bottom'
          ? SLOT_ROW_TOP.bottom + effectiveStackDy(pot) + ((plantInkBox(pot) || potInkBox(pot)).top) - 98
          : 28,
        flipX: potCentre > 158,
        flipY: pos.row === 'bottom',
      };
    }

    // Ordinal suffix calculation (1st, 2nd, 3rd, 4th... 11th, 21st, 22nd...)
    function getOrdinalSuffix(val) {
      const num = parseInt(val, 10);
      if (isNaN(num) || num <= 0) return 'th';
      const j = num % 10;
      const k = num % 100;
      if (j === 1 && k !== 11) return 'st';
      if (j === 2 && k !== 12) return 'nd';
      if (j === 3 && k !== 13) return 'rd';
      return 'th';
    }

    function updateOrdinal() {
      if (!dayNumInput || !ordinalSuffix) return;
      let raw = dayNumInput.value.replace(/\D/g, '');
      if (raw !== '') {
        let num = parseInt(raw, 10);
        if (num > 31) num = 31;
        if (num < 1) num = 1;
        dayNumInput.value = num;
        ordinalSuffix.textContent = getOrdinalSuffix(num);
      } else {
        ordinalSuffix.textContent = 'th';
      }
      checkCommitReady();
    }

    function updateYearMonth() {
      if (yearMonthVal) yearMonthVal.textContent = monthNames[yearMonthIndex];
      if (yearDayNumInput && yearDayNumInput.value !== '') {
        updateYearOrdinal();
      } else {
        checkCommitReady();
      }
    }

    function updateYearOrdinal() {
      if (!yearDayNumInput || !yearOrdinalSuffix) return;
      let raw = yearDayNumInput.value.replace(/\D/g, '');
      if (raw !== '') {
        let num = parseInt(raw, 10);
        const maxDays = monthDays[yearMonthIndex] || 31;
        if (num > maxDays) num = maxDays;
        if (num < 1) num = 1;
        yearDayNumInput.value = num;
        yearOrdinalSuffix.textContent = getOrdinalSuffix(num);
      } else {
        yearOrdinalSuffix.textContent = 'th';
      }
      checkCommitReady();
    }

    function updateRepeat() {
      const current = repeatOptions[repeatIndex];
      if (repeatVal) repeatVal.textContent = current;
      if (daysPicker) {
        daysPicker.hidden = (current !== 'weekly');
      }
      if (monthlyPicker) {
        monthlyPicker.hidden = (current !== 'monthly');
      }
      if (yearlyPicker) {
        yearlyPicker.hidden = (current !== 'yearly');
      }
      checkCommitReady();
    }

    function checkCommitReady() {
      const hasName = plantInput && plantInput.value.trim().length > 0;
      const hasPlant = document.querySelector('.ap-plant.is-selected') !== null;

      let repeatValid = true;
      const currentRepeat = repeatOptions[repeatIndex];
      if (currentRepeat === 'weekly') {
        repeatValid = document.querySelectorAll('.ap-day-btn.is-active').length > 0;
      } else if (currentRepeat === 'monthly') {
        const val = parseInt(dayNumInput?.value, 10);
        repeatValid = !isNaN(val) && val >= 1 && val <= 31;
      } else if (currentRepeat === 'yearly') {
        const val = parseInt(yearDayNumInput?.value, 10);
        const maxDays = monthDays[yearMonthIndex] || 31;
        repeatValid = !isNaN(val) && val >= 1 && val <= maxDays;
      }

      const isReady = Boolean(hasName && hasPlant && repeatValid);
      if (commitBtn) {
        if (isReady) {
          commitBtn.classList.add('is-ready');
          commitBtn.removeAttribute('disabled');
        } else {
          commitBtn.classList.remove('is-ready');
          commitBtn.setAttribute('disabled', 'true');
        }
      }
      return isReady;
    }

    function resetModal() {
      if (plantInput) plantInput.value = '';
      repeatIndex = 0;
      updateRepeat();

      if (dayNumInput) dayNumInput.value = '';
      if (ordinalSuffix) ordinalSuffix.textContent = 'th';

      yearMonthIndex = getGameDate().getMonth();
      updateYearMonth();
      if (yearDayNumInput) yearDayNumInput.value = '';
      if (yearOrdinalSuffix) yearOrdinalSuffix.textContent = 'th';

      dayBtns.forEach((btn, idx) => {
        const isActive = idx < 2; // Sunday and Monday active by default
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      plantBtns.forEach(btn => btn.classList.remove('is-selected'));
      plantCarouselOffset = 0;
      updatePlantCarousel();
      // The clicked pot's own design starts picked in the
      // picker, so planting into an existing empty pot keeps
      // its design unless another is chosen. A pot with no
      // recorded design (a brand new one) starts on clay.
      const clickedPotIdx = activePot ? potOptions.findIndex(p => p.id === (activePot.dataset.potType || 'clay')) : -1;
      setSelectedPot(clickedPotIdx !== -1 ? clickedPotIdx : 0);
      checkCommitReady();
    }

    // SELECT in the decor picker: the pending picks land
    // on the pot — the stepped-to pot design, and the
    // selected plant (grown at once, no name, no schedule,
    // no watering — pure decoration), or no plant when
    // nothing is selected. The X cancels instead: picks
    // never touch the pot until this runs (at his word).
    function applyDecorSelection(selectedBtn) {
      if (!activePot) return;
      applyPotType(activePot, potOptions[selectedPotIndex].id);
      if (selectedBtn) {
        const type = selectedBtn.dataset.plant;
        const sprite = selectedBtn.querySelector('.ap-plant-sprite');
        if (type && sprite) {
          activePot.classList.add('has-plant');
          let potPlant = activePot.querySelector('.pot-plant');
          if (!potPlant) {
            potPlant = document.createElement('img');
            potPlant.className = 'pot-plant';
            activePot.appendChild(potPlant);
          }
          activePot.dataset.plantType = type;
          activePot.dataset.grownPlantImg = sprite.getAttribute('src') || sprite.src;
          activePot.dataset.stage = 'grown';
          potPlant.src = activePot.dataset.grownPlantImg;
          potPlant.classList.remove('plant-stage-smallest', 'plant-stage-smaller');
        }
      } else if (activePot.classList.contains('has-plant')) {
        removePlant(activePot);
      }
      updatePotVisuals(activePot);
      saveGarden();
    }

    // The Edit Plant page's one-line schedule summary
    // ("Repeats daily", "Repeats every Sun Mon", ...):
    // editing can't change a plant's due dates, so the
    // locked repeat row just says what the plant does.
    // Reads the same dataset fields (with the same
    // legacy-string fallbacks) as the edit preselection.
    function repeatSummaryText(pot) {
      let rType = pot.dataset.repeatType;
      if (!rType) {
        const rep = pot.dataset.repeat || '';
        if (rep === 'daily' || rep === 'weekly' || rep === 'monthly' || rep === 'yearly') rType = rep;
        else if (rep.startsWith('on the ')) rType = 'monthly';
        else if (rep.startsWith('on ')) rType = 'yearly';
        else if (rep.length > 0) rType = 'weekly';
        else rType = 'daily';
      }
      if (rType === 'weekly') {
        let days = [];
        try { if (pot.dataset.repeatDays) days = JSON.parse(pot.dataset.repeatDays); } catch (e) { }
        if (!days.length && pot.dataset.repeat) days = pot.dataset.repeat.split(/\s+/).filter(Boolean);
        const order = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        const names = order
          .filter(d => days.some(x => String(x).toLowerCase() === d))
          .map(d => d[0].toUpperCase() + d.slice(1));
        return names.length ? 'Repeats every ' + names.join(' ') : 'Repeats weekly';
      }
      if (rType === 'monthly' || rType === 'yearly') {
        let num = pot.dataset.repeatDayNum;
        if (!num && pot.dataset.repeat) {
          const match = pot.dataset.repeat.match(/\d+/);
          if (match) num = match[0];
        }
        const day = parseInt(num, 10) || 1;
        if (rType === 'monthly') return 'Repeats monthly on the ' + day + getOrdinalSuffix(day);
        let mi = parseInt(pot.dataset.repeatMonth, 10);
        if (isNaN(mi) || mi < 0 || mi > 11) {
          mi = 0;
          if (pot.dataset.repeat) {
            const mm = pot.dataset.repeat.match(/on\s+([A-Za-z]+)/);
            if (mm) {
              const idx = monthNames.findIndex(m => m.toLowerCase() === mm[1].toLowerCase());
              if (idx !== -1) mi = idx;
            }
          }
        }
        return 'Repeats yearly on ' + monthNames[mi] + ' ' + day + getOrdinalSuffix(day);
      }
      return 'Repeats daily';
    }

    // Only one popup shows at a time (at his word): every
    // panel's open closes all the others first. Swapping
    // panels is silent, like the bin page's edit swap —
    // no close sound for the outgoing panel. The details
    // popup and the hover name tag count as popups too.
    function closeOtherPanels(except) {
      const panels = [
        ['plant', closeModal],
        ['dew', closeDewModal],
        ['shop', closeShopModal],
        ['flower', closeFlowerModal],
        ['bin', closeBinPage],
        ['signin', closeSignInModal],
        ['details', closePlantDetailsModal],
        ['clock', closeClockMenu],
      ];
      for (const [name, close] of panels) {
        if (name === except) continue;
        sfxSuppressNextClose = true;
        close();
      }
      // A close that found its panel already shut never
      // consumed the silence; don't leak it to a later one.
      sfxSuppressNextClose = false;
      hideNamePopup();
    }

    function openModal(pot, isEdit = false) {
      closeOtherPanels('plant');
      activePot = pot || null;
      // Editing a plant locks its schedule (at his word):
      // the is-edit CSS greys the "Repeat" label and the
      // row stops taking pointer input, and the row's
      // buttons and inputs are disabled outright so the
      // due dates can't be changed by keyboard either.
      // The settings still show — they just can't move.
      modal.classList.toggle('is-edit', !!isEdit && !!activePot);
      modal.querySelectorAll('.ap-repeat-row button, .ap-repeat-row input')
        .forEach(el => { el.disabled = !!isEdit; });
      if (apRepeatSummary) apRepeatSummary.hidden = !(isEdit && activePot);
      if (activePot && activePot.dataset.decor === 'true') {
        // The decor picker: only the two carousels (the
        // is-decor CSS hides everything else), a
        // "Choose your plant" title, and SELECT where
        // COMMIT sits. Preselect the design and plant
        // the pot already wears; picks stay pending
        // until SELECT — the X cancels them.
        modal.classList.add('is-decor');
        if (apTitle) apTitle.textContent = 'Choose your plant';
        if (apRemove) apRemove.hidden = true;
        if (apUnwater) apUnwater.hidden = true;
        const savedPotType = activePot.dataset.potType || 'clay';
        const potIdx = potOptions.findIndex(p => p.id === savedPotType);
        setSelectedPot(potIdx !== -1 ? potIdx : 0);
        plantBtns.forEach(b => b.classList.toggle('is-selected',
          !!activePot.dataset.plantType && b.dataset.plant === activePot.dataset.plantType));
        modal.classList.remove('is-closing');
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        return;
      }
      modal.classList.remove('is-decor');
      if (isEdit && activePot) {
        if (apTitle) apTitle.textContent = 'Edit Plant';
        if (apRemove) apRemove.hidden = false;
        if (apUnwater) apUnwater.hidden = false;

        if (plantInput) plantInput.value = activePot.dataset.plantName || '';

        // Match pot
        const savedPotType = activePot.dataset.potType || 'clay';
        const potIdx = potOptions.findIndex(p => p.id === savedPotType);
        setSelectedPot(potIdx !== -1 ? potIdx : 0);

        let rType = activePot.dataset.repeatType;
        if (!rType) {
          const rep = activePot.dataset.repeat || '';
          if (rep === 'daily' || rep === 'weekly' || rep === 'monthly' || rep === 'yearly') {
            rType = rep;
          } else if (rep.startsWith('on the ')) {
            rType = 'monthly';
          } else if (rep.startsWith('on ')) {
            rType = 'yearly';
          } else if (rep.length > 0) {
            rType = 'weekly';
          } else {
            rType = 'daily';
          }
        }
        repeatIndex = repeatOptions.indexOf(rType);
        if (repeatIndex === -1) repeatIndex = 0;
        updateRepeat();

        if (rType === 'weekly') {
          let savedDays = [];
          try {
            if (activePot.dataset.repeatDays) savedDays = JSON.parse(activePot.dataset.repeatDays);
          } catch (e) { }
          if (!savedDays.length && activePot.dataset.repeat) {
            savedDays = activePot.dataset.repeat.split(/\s+/).filter(Boolean);
          }
          dayBtns.forEach(btn => {
            const active = savedDays.includes(btn.textContent.trim().toLowerCase());
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
          });
        } else if (rType === 'monthly') {
          if (dayNumInput) {
            let num = activePot.dataset.repeatDayNum;
            if (!num && activePot.dataset.repeat) {
              const match = activePot.dataset.repeat.match(/\d+/);
              if (match) num = match[0];
            }
            dayNumInput.value = num || '';
            updateOrdinal();
          }
        } else if (rType === 'yearly') {
          if (activePot.dataset.repeatMonth !== undefined) {
            yearMonthIndex = parseInt(activePot.dataset.repeatMonth, 10);
            if (isNaN(yearMonthIndex) || yearMonthIndex < 0 || yearMonthIndex > 11) {
              yearMonthIndex = 0;
            }
          } else if (activePot.dataset.repeat) {
            const matchMonth = activePot.dataset.repeat.match(/on\s+([A-Za-z]+)/);
            if (matchMonth) {
              const idx = monthNames.findIndex(m => m.toLowerCase() === matchMonth[1].toLowerCase());
              if (idx !== -1) yearMonthIndex = idx;
            }
          }
          if (yearDayNumInput) {
            let num = activePot.dataset.repeatDayNum;
            if (!num && activePot.dataset.repeat) {
              const match = activePot.dataset.repeat.match(/\d+/);
              if (match) num = match[0];
            }
            yearDayNumInput.value = num || '';
            updateYearOrdinal();
          }
          updateYearMonth();
        }

        // The locked repeat row just says the schedule.
        if (apRepeatSummary) apRepeatSummary.textContent = repeatSummaryText(activePot);

        // Match plant
        plantBtns.forEach(b => b.classList.remove('is-selected'));
        let plantType = activePot.dataset.plantType;
        if (!plantType) {
          const img = activePot.querySelector('.pot-plant');
          if (img) {
            const src = img.getAttribute('src') || '';
            if (src.includes('cactus')) plantType = 'cactus';
            else if (src.includes('lavender')) plantType = 'lavender';
            else if (src.includes('white-flowered-tree')) plantType = 'tree';
            else if (src.includes('peace-lily')) plantType = 'lily';
            else if (src.includes('daisy')) plantType = 'daisy';
            else if (src.includes('droopy')) plantType = 'droopy';
            else if (src.includes('dorado')) plantType = 'dorado';
            else if (src.includes('dracaena')) plantType = 'dracaena';
          }
        }
        if (plantType) {
          const targetBtn = document.querySelector(`.ap-plant[data-plant="${plantType}"]`);
          if (targetBtn) {
            plantBtns.forEach(b => {
              if (b.dataset.plant === plantType) b.classList.add('is-selected');
            });
            const allPlants = Array.from(document.querySelectorAll('.ap-plant'));
            const idx = allPlants.indexOf(targetBtn);
            plantCarouselOffset = Math.max(0, Math.min(idx - 4, allPlants.length - 5));
            updatePlantCarousel();
          }
        }

        checkCommitReady();
      } else {
        if (apTitle) apTitle.textContent = 'Grow your good habits';
        if (apRemove) apRemove.hidden = true;
        if (apUnwater) apUnwater.hidden = true;
        resetModal();
      }

      modal.classList.remove('is-closing');
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      setTimeout(() => plantInput && plantInput.focus(), 300);
    }

    function closeModal() {
      if (!modal.classList.contains('is-open') || modal.classList.contains('is-closing')) return;
      if (sfxSuppressNextClose) sfxSuppressNextClose = false;
      else playSfx('close');
      modal.classList.remove('is-open');
      modal.classList.remove('is-decor');
      modal.classList.add('is-closing');
      modal.setAttribute('aria-hidden', 'true');

      // Reset remove button confirm state
      if (apRemove) {
        apRemove.classList.remove('is-confirming');
        apRemove.textContent = 'remove';
      }

      function onAnimationEnd(e) {
        if (e.animationName === 'ap-fall-fade-out') {
          modal.classList.remove('is-closing');
          modal.removeEventListener('animationend', onAnimationEnd);
        }
      }
      modal.addEventListener('animationend', onAnimationEnd);
    }

    function getLocalDateStr(date = getCurrentDate()) {
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function calculateStreak(pot) {
      if (!pot) return ['-', '-', '-', '-', '-', '-', '-', '-'];
      // "Today" is the game day (starts 4am), so the last 8
      // opportunities — and with them missed days and death — are
      // counted against the 4am boundary, not midnight.
      const today = getGameDate();
      const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      const todayStr = getLocalDateStr(todayStart);

      let createdDateStr = pot.dataset.createdDate;
      if (!createdDateStr) {
        if (pot.dataset.lastWateredDate) {
          createdDateStr = getLocalDateStr(new Date(pot.dataset.lastWateredDate));
        } else {
          createdDateStr = todayStr;
        }
      }

      let history = [];
      try {
        if (pot.dataset.waterHistory) history = JSON.parse(pot.dataset.waterHistory);
      } catch (e) { }

      if (pot.dataset.wateredToday === 'true' && !history.includes(todayStr)) {
        history.push(todayStr);
      }
      if (pot.dataset.lastWateredDate) {
        const lastIso = getLocalDateStr(new Date(pot.dataset.lastWateredDate));
        if (lastIso && !history.includes(lastIso)) {
          history.push(lastIso);
        }
      }

      const repeatType = pot.dataset.repeatType || 'daily';
      let oppDates = [];

      if (repeatType === 'daily') {
        for (let i = 7; i >= 0; i--) {
          const d = new Date(todayStart);
          d.setDate(todayStart.getDate() - i);
          oppDates.push(d);
        }
        pot.dataset.streakLastOppLabel = 'today';
      } else if (repeatType === 'weekly') {
        let repeatDays = [];
        try {
          if (pot.dataset.repeatDays) repeatDays = JSON.parse(pot.dataset.repeatDays);
        } catch (e) { }
        if (!repeatDays.length && pot.dataset.repeat) {
          repeatDays = pot.dataset.repeat.split(/\s+/).filter(Boolean);
        }
        const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        let activeIndices = repeatDays.map(d => dayNames.indexOf(d.toLowerCase())).filter(idx => idx !== -1);
        if (!activeIndices.length) {
          activeIndices = [0, 1, 2, 3, 4, 5, 6];
        }

        let cur = new Date(todayStart);
        let found = [];
        while (found.length < 8) {
          if (activeIndices.includes(cur.getDay())) {
            found.push(new Date(cur));
          }
          cur.setDate(cur.getDate() - 1);
        }
        oppDates = found.reverse();

        const lastOpp = oppDates[7];
        const lastOppStr = getLocalDateStr(lastOpp);
        if (lastOppStr === todayStr) {
          pot.dataset.streakLastOppLabel = 'today';
        } else {
          const diffDays = Math.round((todayStart - lastOpp) / (1000 * 60 * 60 * 24));
          if (diffDays === 1) {
            pot.dataset.streakLastOppLabel = 'yesterday';
          } else {
            pot.dataset.streakLastOppLabel = dayNames[lastOpp.getDay()];
          }
        }
      } else if (repeatType === 'monthly') {
        let dayNum = parseInt(pot.dataset.repeatDayNum, 10);
        if (isNaN(dayNum) || dayNum < 1) dayNum = 1;
        if (dayNum > 31) dayNum = 31;

        let curYear = todayStart.getFullYear();
        let curMonth = todayStart.getMonth();
        let mOffset = (todayStart.getDate() >= dayNum) ? 0 : 1;
        for (let i = 7; i >= 0; i--) {
          const targetM = curMonth - (i + mOffset);
          const tempDate = new Date(curYear, targetM + 1, 0);
          const maxD = tempDate.getDate();
          const d = new Date(curYear, targetM, Math.min(dayNum, maxD));
          oppDates.push(d);
        }

        const lastOpp = oppDates[7];
        const lastOppStr = getLocalDateStr(lastOpp);
        if (lastOppStr === todayStr) {
          pot.dataset.streakLastOppLabel = 'today';
        } else {
          pot.dataset.streakLastOppLabel = `${lastOpp.getDate()}${getOrdinalSuffix(lastOpp.getDate())}`;
        }
      } else if (repeatType === 'yearly') {
        let monthIdx = parseInt(pot.dataset.repeatMonth, 10);
        if (isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) monthIdx = 0;
        let dayNum = parseInt(pot.dataset.repeatDayNum, 10);
        if (isNaN(dayNum) || dayNum < 1) dayNum = 1;
        if (dayNum > 31) dayNum = 31;

        let curYear = todayStart.getFullYear();
        const thisYearOpp = new Date(curYear, monthIdx, dayNum);
        let yOffset = (todayStart >= thisYearOpp) ? 0 : 1;
        for (let i = 7; i >= 0; i--) {
          const d = new Date(curYear - (i + yOffset), monthIdx, dayNum);
          oppDates.push(d);
        }

        const lastOpp = oppDates[7];
        const lastOppStr = getLocalDateStr(lastOpp);
        if (lastOppStr === todayStr) {
          pot.dataset.streakLastOppLabel = 'today';
        } else {
          pot.dataset.streakLastOppLabel = `${monthNames[lastOpp.getMonth()]} ${lastOpp.getDate()}`;
        }
      }

      // The dates behind the marks, kept for the details
      // popup, which labels each streak box with its date.
      pot.dataset.streakOppDates = JSON.stringify(oppDates.map(d => getLocalDateStr(d)));

      const streak = [];
      for (let i = 0; i < 8; i++) {
        const oppD = oppDates[i];
        if (!oppD) {
          streak.push('-');
          continue;
        }
        const oppStr = getLocalDateStr(oppD);

        if (oppStr < createdDateStr) {
          streak.push('-');
          continue;
        }

        let isWatered = false;
        if (repeatType === 'daily') {
          isWatered = history.includes(oppStr);
        } else if (repeatType === 'weekly') {
          const prevD = i > 0 ? oppDates[i - 1] : null;
          const prevStr = prevD ? getLocalDateStr(prevD) : null;
          isWatered = history.some(h => {
            if (prevStr && h <= prevStr) return false;
            if (i === 7 && oppStr < todayStr) {
              return h >= oppStr && h <= todayStr;
            }
            return h >= (prevStr ? prevStr : oppStr) && h <= oppStr;
          });
          if (!isWatered) isWatered = history.includes(oppStr);
        } else if (repeatType === 'monthly') {
          const y = oppD.getFullYear();
          const m = oppD.getMonth();
          isWatered = history.some(h => {
            const [hy, hm] = h.split('-').map(Number);
            return hy === y && (hm - 1) === m;
          });
        } else if (repeatType === 'yearly') {
          const y = oppD.getFullYear();
          isWatered = history.some(h => {
            const [hy] = h.split('-').map(Number);
            return hy === y;
          });
        }

        if (isWatered) {
          streak.push('check');
        } else {
          streak.push('x');
        }
      }

      return streak;
    }

    function getMissedOpportunitiesCount(pot) {
      if (!pot || !pot.classList.contains('has-plant')) return 0;
      const todayStr = getGameDayStr();
      if (pot.dataset.wateredToday === 'true' && pot.dataset.lastWateredDate === todayStr) {
        return 0;
      }

      const streak = calculateStreak(pot);
      let startIndex = 6;
      if (pot.dataset.streakLastOppLabel && pot.dataset.streakLastOppLabel !== 'today') {
        startIndex = 7;
      }

      let missed = 0;
      for (let i = startIndex; i >= 0; i--) {
        if (streak[i] === 'x') {
          missed++;
        } else {
          break;
        }
      }
      return missed;
    }

    // The dead-plant sprites a grown plant can end up as.
    // Each plant rolls ONE of these when it is planted and
    // keeps it for life (dataset.deadPlantImg, saved with
    // the garden), so a plant always dies into the same
    // sprite. (There is no dead-plant-2; the numbers are
    // the file names as uploaded.)
    const DEAD_PLANT_IMGS = [
      'assets/dead-plant-1.png',
      'assets/dead-plant-3.png',
      'assets/dead-plant-4.png',
      'assets/dead-plant-5.png',
    ];

    function rollDeadPlantImg() {
      return DEAD_PLANT_IMGS[Math.floor(Math.random() * DEAD_PLANT_IMGS.length)];
    }


    // ---------- Growth stages ----------
    // Four stages (at his word): bud -> smallest -> smaller ->
    // grown. The semi-grown stages wear the grown sprite shrunk
    // (smallest 0.25, smaller 0.65 — see the .plant-stage-* CSS).
    // waterCount is the TOTAL counting waterings the plant has
    // had, and dataset.stageThresholds is the three cumulative
    // counts at which it leaves bud / smallest / smaller, rolled
    // per stage at planting (see rollStageThresholds):
    //   daily   3-4 waterings per stage (9-12 to fully grow)
    //   weekly  half the due days per week, give or take 1,
    //           at least 1, per stage
    //   monthly 1 watering per stage
    //   yearly  1 watering straight to grown (no semi stages)
    // dataset.growThreshold stays as the final boundary, for
    // the places that only ask "fully grown at how many".
    const GROWTH_STAGES = ['bud', 'smallest', 'smaller', 'grown'];

    function growthStageIndex(stage) {
      const i = GROWTH_STAGES.indexOf(stage);
      return i === -1 ? 0 : i;
    }

    function parseStageThresholds(pot) {
      try {
        const t = JSON.parse(pot.dataset.stageThresholds || 'null');
        if (Array.isArray(t) && t.length === 3
          && t.every(v => Number.isFinite(v) && v >= 1)
          && t[0] <= t[1] && t[1] <= t[2]) return t;
      } catch (e) { }
      return null;
    }

    function stageForCount(waterCount, thresholds) {
      if (waterCount >= thresholds[2]) return 'grown';
      if (waterCount >= thresholds[1]) return 'smaller';
      if (waterCount >= thresholds[0]) return 'smallest';
      return 'bud';
    }

    // The due days per week a weekly plant has, from its saved
    // fields (with the legacy repeat-string fallback).
    function weeklyDueDayCount(pot) {
      let days = [];
      try { if (pot.dataset.repeatDays) days = JSON.parse(pot.dataset.repeatDays); } catch (e) { }
      if (!Array.isArray(days) || !days.length) {
        const names = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        days = (pot.dataset.repeat || '').split(/\s+/)
          .filter(tok => names.includes(tok.toLowerCase()));
      }
      return Math.min(7, Math.max(1, days.length || 1));
    }

    // One stage's watering target, rolled fresh for each stage
    // a new plant will pass through.
    function calculateGrowThreshold(repeatType, repeatDays) {
      if (repeatType === 'daily') {
        return Math.floor(Math.random() * 2) + 3; // 3 or 4
      }
      if (repeatType === 'weekly') {
        let count = 2;
        if (Array.isArray(repeatDays)) count = repeatDays.length;
        else if (typeof repeatDays === 'number') count = repeatDays;
        count = Math.min(7, Math.max(1, count || 1));
        // Half the due days per week, give or take 1, min 1.
        const giveOrTake = Math.floor(Math.random() * 3) - 1;
        return Math.max(1, Math.round(count / 2) + giveOrTake);
      }
      return 1; // monthly and yearly: one watering per stage
    }

    // The three cumulative stage boundaries for a new plant.
    function rollStageThresholds(repeatType, repeatDays) {
      if (repeatType === 'yearly') return [1, 1, 1]; // straight to grown
      const thresholds = [];
      let total = 0;
      for (let i = 0; i < 3; i++) {
        total += calculateGrowThreshold(repeatType, repeatDays);
        thresholds.push(total);
      }
      return thresholds;
    }

    function setStageThresholds(pot, thresholds) {
      pot.dataset.stageThresholds = JSON.stringify(thresholds);
      pot.dataset.growThreshold = String(thresholds[2]);
      pot.dataset.growthV2 = 'true';
    }

    // Make sure a plant carries stage boundaries, migrating a
    // pre-stages plant the first time it is seen: its old single
    // growThreshold (the total it was promised to fully grow)
    // is split into thirds, its counter is kept as-is, and its
    // stage is read off where that counter now sits — so an
    // existing bud part-way there wakes up smallest or smaller,
    // and an existing grown plant stays grown. A plant with no
    // old threshold at all rolls fresh boundaries for its
    // schedule. The stage only ever moves up here; stepping
    // back down is unwater's job, and death's record
    // (deathStage) is filled in for a plant found already dead.
    function ensureGrowthStages(pot) {
      if (!pot || !pot.classList.contains('has-plant')) return null;
      if (pot.dataset.decor === 'true') return null;
      let thresholds = parseStageThresholds(pot);
      if (!thresholds) {
        const oldThreshold = parseInt(pot.dataset.growThreshold || '0', 10) || 0;
        if (oldThreshold >= 1) {
          thresholds = [
            Math.ceil(oldThreshold / 3),
            Math.ceil(2 * oldThreshold / 3),
            oldThreshold,
          ];
        } else {
          const repeatType = pot.dataset.repeatType || 'daily';
          const repeatDays = repeatType === 'weekly' ? weeklyDueDayCount(pot) : undefined;
          thresholds = rollStageThresholds(repeatType, repeatDays);
        }
        setStageThresholds(pot, thresholds);
      } else if (pot.dataset.growthV2 !== 'true') {
        setStageThresholds(pot, thresholds);
      }
      const waterCount = parseInt(pot.dataset.waterCount || '0', 10) || 0;
      const derived = stageForCount(waterCount, thresholds);
      if (growthStageIndex(derived) > growthStageIndex(pot.dataset.stage)) {
        pot.dataset.stage = derived;
      }
      if (!GROWTH_STAGES.includes(pot.dataset.stage)) pot.dataset.stage = derived;
      if (pot.dataset.deathStage === undefined
        && (pot.dataset.diedGrown === 'true' || pot.dataset.deathWaterCount !== undefined)) {
        if (pot.dataset.diedGrown === 'true') {
          pot.dataset.deathStage = 'grown';
        } else {
          const deathCount = parseInt(pot.dataset.deathWaterCount || '0', 10) || 0;
          const deathDerived = stageForCount(deathCount, thresholds);
          pot.dataset.deathStage = deathDerived === 'grown' ? 'smaller' : deathDerived;
        }
      }
      return thresholds;
    }

    // The cumulative count at which the plant leaves its
    // current stage, or null when it is already grown.
    function nextStageBoundary(pot) {
      const thresholds = ensureGrowthStages(pot);
      if (!thresholds) return null;
      const idx = growthStageIndex(pot.dataset.stage);
      return idx >= 3 ? null : thresholds[idx];
    }

    // After the counter rises: if it has crossed into a later
    // stage, move the plant there. Returns true when the stage
    // advanced (the watering that grows it a stage).
    function advanceGrowthStage(pot) {
      // Read the stage before ensureGrowthStages, which itself
      // syncs the stage up to the counter: the advance is the
      // crossing, whoever writes it down first.
      const before = pot.dataset.stage;
      const thresholds = ensureGrowthStages(pot);
      if (!thresholds) return false;
      const waterCount = parseInt(pot.dataset.waterCount || '0', 10) || 0;
      const derived = stageForCount(waterCount, thresholds);
      if (growthStageIndex(derived) <= growthStageIndex(before)) return false;
      pot.dataset.stage = derived;
      if (derived === 'grown') delete pot.dataset.wormBoost; // fully grown spends the worm's mark
      return true;
    }

    // Wear the stage's shrink class (or none for bud/grown).
    function applyStageClass(potPlant, pot) {
      if (!potPlant) return;
      potPlant.classList.toggle('plant-stage-smallest', pot.dataset.stage === 'smallest');
      potPlant.classList.toggle('plant-stage-smaller', pot.dataset.stage === 'smaller');
    }

    function updatePotVisuals(pot, holdRevive) {
      if (!pot || !pot.classList.contains('has-plant')) return;
      const potPlant = pot.querySelector('.pot-plant');
      if (!potPlant) return;
      if (pot.dataset.decor === 'true') {
        // A decor plant is pure decoration: always its
        // grown sprite, never dead, never thirsty.
        if (pot.dataset.grownPlantImg) {
          potPlant.src = pot.dataset.grownPlantImg;
          potPlant.classList.remove('is-dead');
        }
        potPlant.classList.remove('plant-stage-smallest', 'plant-stage-smaller');
        pot.dataset.plantState = 'healthy';
        return;
      }

      ensureGrowthStages(pot);

      const todayStr = getGameDayStr();
      const isWateredToday = (pot.dataset.wateredToday === 'true') && (pot.dataset.lastWateredDate === todayStr);

      const missedCount = isWateredToday ? 0 : getMissedOpportunitiesCount(pot);

      if (missedCount >= 2) {
        // Two consecutive misses kill the plant. (One miss
        // does not kill or reset anything — it only costs
        // the plant its dew for the day; see dewDropRate.)
        // Death remembers the growth it died with — the
        // stage and the counter (at his word) — so a revive
        // brings that stage back, plus the reviving watering
        // (see the water handler and canWaterPlant). The
        // record is written on the way into death only: a
        // plant already lying dead (or restored dead, its
        // record riding the bundle) keeps the record it died
        // with, however often this runs. While dead, the
        // shown stage drops to 'bud' and the shown counter
        // to 0; the remembered pair is what a revive reads.
        if (pot.dataset.plantState !== 'dead'
          && pot.dataset.deathStage === undefined
          && pot.dataset.deathWaterCount === undefined
          && pot.dataset.diedGrown === undefined) {
          pot.dataset.deathStage = GROWTH_STAGES.includes(pot.dataset.stage)
            ? pot.dataset.stage : 'bud';
          pot.dataset.deathWaterCount = String(parseInt(pot.dataset.waterCount || '0', 10) || 0);
          if (pot.dataset.deathStage === 'grown') pot.dataset.diedGrown = 'true';
          else delete pot.dataset.diedGrown;
        }
        pot.dataset.waterCount = '0';
        pot.dataset.stage = 'bud';
      }

      const stage = pot.dataset.stage || 'bud';
      const normalImg = stage === 'bud'
        ? 'assets/bud-4.png'
        : (pot.dataset.grownPlantImg || 'assets/bud-4.png');

      if (missedCount >= 2) {
        // Dead. A plant that dies grown still wears the dead
        // sprite rolled for it when it was planted while it
        // lies dead — diedGrown remembers that it died grown
        // (the same sprite every time it dies grown). A plant
        // planted before that was stored rolls its own here,
        // once, and keeps it from then on. A bud or semi-grown
        // plant that dies shows the dead bud.
        if (pot.dataset.diedGrown === 'true') {
          if (!pot.dataset.deadPlantImg || pot.dataset.deadPlantImg === 'assets/dead-bud.png') {
            pot.dataset.deadPlantImg = rollDeadPlantImg();
          }
          potPlant.src = pot.dataset.deadPlantImg;
        } else {
          potPlant.src = 'assets/dead-bud.png';
        }
        potPlant.alt = `${pot.dataset.plantName || 'Plant'} (dead)`;
        potPlant.classList.add('is-dead');
        potPlant.classList.remove('plant-stage-smallest', 'plant-stage-smaller');
        pot.dataset.plantState = 'dead';
      } else if (holdRevive && pot.dataset.plantState === 'dead') {
        // Revived by this watering, but the reveal is held:
        // the plant keeps its dead look until the caller runs
        // this again a moment later (once the water has hit).
      } else {
        // Healthy, one miss, or revived. A plant coming back
        // from dead without a watering handler having already
        // restored it (the misses stopped counting some other
        // way) gets its remembered stage and counter back, no
        // watering added. The plant's rolled dead sprite is
        // NOT cleared — it stays the plant's own for whenever
        // it dies grown again — but the death record is spent.
        if (pot.dataset.plantState === 'dead' && pot.dataset.deathStage
          && pot.dataset.stage === 'bud'
          && (parseInt(pot.dataset.waterCount || '0', 10) || 0) === 0) {
          pot.dataset.stage = pot.dataset.deathStage;
          pot.dataset.waterCount = pot.dataset.deathWaterCount || '0';
        }
        delete pot.dataset.diedGrown;
        delete pot.dataset.deathWaterCount;
        delete pot.dataset.deathStage;
        const shownStage = pot.dataset.stage || 'bud';
        potPlant.src = shownStage === 'bud'
          ? 'assets/bud-4.png'
          : (pot.dataset.grownPlantImg || 'assets/bud-4.png');
        potPlant.alt = shownStage === 'grown'
          ? (pot.dataset.plantName || '')
          : `${pot.dataset.plantName || ''} (${shownStage})`;
        potPlant.classList.remove('is-dead');
        applyStageClass(potPlant, pot);
        pot.dataset.plantState = 'healthy';
      }

      // The day's dew drops depend on every plant's state.
      updateDewDrops();
    }

    function updateAllPotVisuals() {
      pots.forEach(pot => {
        if (pot.classList.contains('has-plant')) {
          updatePotVisuals(pot);
        }
      });
    }

    // ---- Dew drops ----
    // The currency is rewarded ONLY at the start of each game day
    // (4am): at that moment the day's amount is worked out from the
    // plants on the shelf as they stand, and it then stays fixed
    // for the whole day — planting, watering, reviving or removing
    // a plant during the day changes nothing until the next 4am,
    // when the next day's reward is granted. Dead plants are the
    // one exception to hand collection: their −5 is taken
    // automatically at day start, and the total can go below 0:
    //   bud/semi .. 1 drop a day
    //   dead ...... -2 drops a day
    //   flower .... 5 (daily/weekly), 10 (monthly) or 20 (yearly)
    //               on the day after it was watered, 2 a day after
    const dewModal = document.getElementById('dew-modal');
    // The game day the current dew assignment was decided for (an
    // ISO date string). null = not decided yet this session, so
    // the first updateDewDrops() of a day decides that day.
    let dewRewardDayStr = null;
    // Drops whose flight to the pill is still in the air.
    // A plant's drops count as collected the moment it is
    // clicked (that is what gets saved), but the pill's
    // DISPLAY only gains each drop when its flight lands:
    // updateDewDrops shows the collected total minus what
    // is still flying, and each landing releases one — so
    // no re-render mid-flight can jump the count early
    // (at his word).
    let dewInFlight = 0;
    // The starter dew (his word): a new account starts
    // with 1 dew on its first day — enough for the
    // 1-drop watering can — and every day after that
    // starts at 0. starterDewDay is the game day the
    // starter dew belongs to, '' once it is used up /
    // never owed. It rides in the garden bundle (see
    // serializeGarden/restoreGarden) so it follows the
    // account across devices. A fresh shelf starts as
    // a new account today; restoring a garden with
    // anything in it settles the question the other
    // way (see restoreGarden).
    let starterDewDay = getLocalDateStr(getGameDate());
    // Dew accumulates (his word): it no longer resets
    // each morning. dewCarried is the balance at the
    // start of dewCarriedDay — everything collected,
    // gifted, refunded and spent before that day, folded
    // in by foldDewCarried — and today's activity rides
    // on top of it in collectedDewTotal. The pair rides
    // in the garden bundle so the balance follows the
    // account. A fresh shelf starts as a new account:
    // the 1 starter dew is its opening balance.
    // dewCarriedSet tells a restored balance from that
    // fresh-shelf default.
    let dewCarried = 1;
    let dewCarriedDay = getLocalDateStr(getGameDate());
    let dewCarriedSet = false;
    // Fold every finished day's dew activity into the
    // carried balance: collected drops (a dead plant's
    // automatic −5 included), the butterfly's gift and
    // deletion refunds, minus shop spending. Uncollected
    // drops still expire with their day — only dew in
    // hand accumulates. Runs before anything reassigns
    // the old day's stamps (updateDewDrops, restore,
    // the tally itself); idempotent within a day.
    function foldDewCarried() {
      const today = getLocalDateStr(getGameDate());
      if (dewCarriedDay === today) return;
      const inRange = (day) => day && day < today && (!dewCarriedDay || day >= dewCarriedDay);
      let delta = 0;
      pots.forEach(pot => {
        if (pot.dataset.dewCollected === 'true' && inRange(pot.dataset.dewDay)) {
          delta += parseInt(pot.dataset.dewToday || '0', 10) || 0;
        }
      });
      if (butterflyDewState && inRange(butterflyDewState.day)) delta += butterflyDewState.amount || 0;
      if (dewSpentState && inRange(dewSpentState.day)) delta -= dewSpentState.amount || 0;
      if (dewRefundState && inRange(dewRefundState.day)) delta += dewRefundState.amount || 0;
      dewCarried += delta;
      dewCarriedDay = today;
      dewCarriedSet = true;
    }

    function dewDropRate(pot) {
      if (!pot.classList.contains('has-plant')) return 0;
      if (getMissedOpportunitiesCount(pot) >= 2) return -5; // dead (his word: −5 a day)
      if (getMissedOpportunitiesCount(pot) === 1) return 0; // one miss: no dew today
      if (pot.dataset.stage !== 'grown') return 1; // bud and semi-grown (at his word)
      // A flower pays its big rate on the day after a watering.
      let history = [];
      try {
        if (pot.dataset.waterHistory) history = JSON.parse(pot.dataset.waterHistory);
      } catch (e) { }
      const yesterday = getGameDate();
      yesterday.setDate(yesterday.getDate() - 1);
      if (!history.includes(getLocalDateStr(yesterday))) return 2;
      const repeatType = pot.dataset.repeatType || 'daily';
      if (repeatType === 'monthly') return 10;
      if (repeatType === 'yearly') return 20;
      return 5; // daily and weekly
    }

    // ---- Dew collection ----
    // Drops are not handed out automatically any more — except a
    // dead plant's −5, which is taken automatically at the start
    // of a game day (see updateDewDrops): at the start of a game
    // day each plant is assigned the drops it can pay that day
    // (dewDropRate, from the plant as it stands then). The
    // assignment is kept on the plant itself and saved
    // with the garden: dataset.dewToday is the amount waiting,
    // dataset.dewCollected marks it taken, and dataset.dewDay is
    // the game day the assignment was decided for. A plant whose
    // dewDay is today is NEVER reassigned that day — so collected
    // drops stay collected across refreshes, sign-ins and
    // devices, and only a new game day (a different dewDay)
    // decides afresh. A plant with drops waiting wears the drop
    // icon above it (see renderDew); clicking the icon flies a
    // drop to the currency pill, and only when it lands does the
    // count go up. Uncollected drops are gone when the next day
    // starts, and a plant added today is assigned nothing until
    // tomorrow (planting stamps it decided-for-today with no
    // amount — see the commit handler).

    function collectedDewTotal() {
      // The total can go below 0: a dead plant's −5 is collected
      // automatically (see updateDewDrops), so it counts here
      // alongside the drops collected by hand. The butterfly's
      // gift counts too. Dew accumulates (his word): the
      // tally's base is the carried balance from before
      // today (foldDewCarried), and only today's activity
      // rides on top — yesterday's collected drops are
      // already in the balance, never counted twice.
      foldDewCarried();
      const today = getLocalDateStr(getGameDate());
      let total = dewCarried;
      pots.forEach(pot => {
        if (pot.dataset.dewCollected === 'true' && pot.dataset.dewDay === today) {
          total += parseInt(pot.dataset.dewToday || '0', 10) || 0;
        }
      });
      total += butterflyDewToday();
      // Dew spent in the shop today comes back out of the
      // tally (see the dew-spend code by the butterfly's gift).
      total -= dewSpentToday();
      // And drops refunded by deleting a paid item today
      // go back in (see the dew-refund code beside it).
      total += dewRefundToday();
      return total;
    }

    function updateDewDrops() {
      foldDewCarried();
      const todayStr = getLocalDateStr(getGameDate());
      dewRewardDayStr = todayStr;
      let assigned = false;
      pots.forEach(pot => {
        if (!pot.classList.contains('has-plant')) return;
        if (pot.dataset.decor === 'true') return; // decor plants never earn or owe dew
        if (pot.dataset.dewDay === todayStr) return; // decided for today — collected stays collected
        // This plant's day has not been decided yet: a new game
        // day, a freshly restored garden from an earlier day, or
        // a plant that was not there at day start (those are
        // stamped too, with nothing to collect, so they cannot
        // be assigned again until tomorrow). Plants that pay get
        // an amount to collect; a dead plant's −5 is taken at
        // once instead — no icon, no click — and wears no icon.
        let rate = dewDropRate(pot);
        // A flower the bee visited yesterday carries its
        // pollination bonus today: +3 drops on top of its
        // usual rate. The stamp is spent once its day has
        // come, bonus or not (a dead plant's −5 stands
        // alone — the bee cannot help it any more) — so the
        // popup's bee marker, which reads this stamp, goes
        // away at the start of the payout day (at his word).
        if (pot.dataset.beeBoost) {
          if (pot.dataset.beeBoost === todayStr && rate > 0) rate += 3;
          if (pot.dataset.beeBoost <= todayStr) delete pot.dataset.beeBoost;
        }
        if (rate > 0) {
          pot.dataset.dewToday = String(rate);
          delete pot.dataset.dewCollected;
        } else if (rate < 0) {
          pot.dataset.dewToday = String(rate);
          pot.dataset.dewCollected = 'true';
        } else {
          delete pot.dataset.dewToday;
          delete pot.dataset.dewCollected;
        }
        pot.dataset.dewDay = todayStr;
        assigned = true;
      });
      if (assigned) saveGarden();
      const el = document.getElementById('ui-currency-count');
      if (el) {
        // The collected total minus any drops still flying
        // to the pill: the count rises as the flights land.
        el.textContent = String(collectedDewTotal() - dewInFlight);
        // While a dead plant's −5 is part of today's total, the
        // count wears the penalty colour.
        if (pots.some(pot => (parseInt(pot.dataset.dewToday || '0', 10) || 0) < 0)) {
          el.classList.add('is-penalty');
        } else {
          el.classList.remove('is-penalty');
        }
      }
      pots.forEach(pot => { renderDew(pot); renderGrowHint(pot); });
    }

    // How far each plant's visible artwork reaches, in design
    // units at full size — [width, height, left edge] of the
    // sprite's ink, measured from the PNGs (not the canvas: the
    // bud's canvas is 48 tall but its ink is a 3x2 sprout at the
    // bottom). Used to sit the dew icon and the dew scatter on
    // the plant itself, and for the plant's click/collect zone
    // (plantInkBox). Keyed by a substring of the plant sprite's
    // file name. Each dead-plant variant has its own row
    // (measured from its file) so a dead plant's box hugs its
    // own sprite; the generic dead-plant row stays as a
    // fallback and must come after the specific ones.
    const PLANT_INK = [
      ['bud-4', 3, 2, 14],
      ['cactus', 16, 9, 8],
      ['daisy', 21, 14, 6],
      ['dorado', 25, 25, 3],
      ['dracaena', 19, 15, 6],
      ['lavender', 24, 28, 3],
      ['peace-lily', 28, 24, 3],
      ['droopy', 19, 18, 6],
      ['tree', 18, 14, 7],
      ['dead-bud', 3, 2, 14],
      ['dead-plant-1', 11, 8, 9],
      ['dead-plant-3', 9, 8, 12],
      ['dead-plant-4', 7, 8, 11],
      ['dead-plant-5', 8, 13, 14],
      ['dead-plant', 13, 13, 9],
    ];

    function plantSpriteSrc(pot) {
      const img = pot.querySelector('.pot-plant');
      return img ? (img.src || '') : '';
    }

    function plantInkSize(pot) {
      const src = plantSpriteSrc(pot);
      for (const [key, w, h, left] of PLANT_INK) {
        if (src.includes(key)) return { w, h, left };
      }
      return { w: 20, h: 16, left: 6 };
    }

    // Plants render smaller on the smaller pot sizes (the same
    // 0.75 / 0.5 the .pot-plant CSS rules use), and a plant in
    // a semi-grown stage renders its grown sprite shrunk by
    // the stage's own scale on top of that (smallest 0.25,
    // smaller 0.65 — the .plant-stage-* CSS rules). A bud or a
    // dead sprite is never stage-shrunk.
    function plantStageScale(pot) {
      const src = plantSpriteSrc(pot);
      if (src.includes('bud') || src.includes('dead')) return 1;
      if (pot.dataset.stage === 'smallest') return 0.25;
      if (pot.dataset.stage === 'smaller') return 0.65;
      return 1;
    }

    function plantRenderScale(pot) {
      const type = pot.dataset.potType || '';
      const potScale = type.endsWith('smallest') ? 0.5
        : type.endsWith('smaller') ? 0.75 : 1;
      return potScale * plantStageScale(pot);
    }

    // Show or hide a pot's dew icon and dew-drop scatter so they
    // match its collection state. Rebuilds only when the state
    // actually changes, so the scatter stays put while you look
    // at it (this runs on every pot-visuals refresh).
    function renderDew(pot) {
      if (!pot) return;
      const show = pot.classList.contains('has-plant')
        && !!pot.dataset.dewToday
        && pot.dataset.dewCollected !== 'true';
      const state = show
        ? `on:${pot.dataset.dewToday}:${pot.dataset.stage || ''}:${pot.dataset.plantType || ''}:${pot.dataset.potType || ''}`
        : 'off';
      if (pot._dewState === state) return;
      pot._dewState = state;
      if (pot._dewIconEl) { pot._dewIconEl.remove(); pot._dewIconEl = null; }
      if (pot._dewEffectEl) { pot._dewEffectEl.remove(); pot._dewEffectEl = null; }
      if (!show) return;

      const seat = getPotSprite(pot).h - plantSeatShift(pot);
      const ink = plantInkSize(pot);
      const pScale = plantRenderScale(pot);

      // The dew effect: little drops (the drop2/drop3 sprites —
      // a single light pixel in a 16px canvas, so each is drawn
      // 16x the size its dot should appear) scattered on and
      // around the plant, each pulsing bigger and smaller at its
      // own random pace.
      const effect = document.createElement('div');
      effect.className = 'dew-effect';
      for (let i = 0; i < 8; i++) {
        const d = document.createElement('img');
        d.src = i % 2 ? 'assets/drop3.png' : 'assets/drop2.png';
        d.className = 'dew-drop';
        d.alt = '';
        const box = (0.5 + Math.random() * 1) * 16;
        const x = 16 + (Math.random() * 2 - 1) * (ink.w * pScale / 2 + 3);
        const y = seat + 1 + Math.random() * (ink.h * pScale + 1);
        // Remember where this drop sits (its centre, in pot-box
        // units): when the dew is collected, the scatter drifts
        // outwards from the plant — see animateDewScatterOut.
        d.dataset.x = x.toFixed(1);
        d.dataset.y = y.toFixed(1);
        d.style.width = `calc(${box.toFixed(1)}px * var(--scale))`;
        d.style.height = `calc(${box.toFixed(1)}px * var(--scale))`;
        d.style.left = `calc(${(x - box / 2).toFixed(1)}px * var(--scale))`;
        d.style.bottom = `calc(${(y - box / 2).toFixed(1)}px * var(--scale))`;
        d.style.animationDuration = `${(1.4 + Math.random() * 1.8).toFixed(2)}s`;
        d.style.animationDelay = `${(-Math.random() * 2).toFixed(2)}s`;
        effect.appendChild(d);
      }
      pot.appendChild(effect);
      pot._dewEffectEl = effect;

      // The collect icon, hovering just above the plant.
      const icon = document.createElement('img');
      icon.src = 'assets/drop1.png';
      icon.className = 'dew-icon';
      icon.alt = 'collect dew drops';
      icon.style.bottom = `calc(${(seat + ink.h * pScale + 2).toFixed(1)}px * var(--scale))`;
      icon.addEventListener('pointerdown', (e) => { e.stopPropagation(); });
      icon.addEventListener('click', (e) => {
        e.stopPropagation();
        collectDew(pot);
      });
      pot.appendChild(icon);
      pot._dewIconEl = icon;
    }

    // Is the given game day one of this plant's due days?
    // Mirrors how calculateStreak builds its opportunities.
    function isDueOn(pot, t) {
      const type = pot.dataset.repeatType || 'daily';
      if (type === 'weekly') {
        let days = [];
        try { if (pot.dataset.repeatDays) days = JSON.parse(pot.dataset.repeatDays); } catch (e) { }
        if (!days.length && pot.dataset.repeat) days = pot.dataset.repeat.split(/\s+/).filter(Boolean);
        if (!days.length) return true; // no days recorded: every day is due
        const names = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
        return days.map(d => d.toLowerCase()).includes(names[t.getDay()]);
      }
      if (type === 'monthly') {
        let dayNum = parseInt(pot.dataset.repeatDayNum, 10);
        if (isNaN(dayNum) || dayNum < 1) dayNum = 1;
        const maxD = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate();
        return t.getDate() === Math.min(dayNum, maxD);
      }
      if (type === 'yearly') {
        let monthIdx = parseInt(pot.dataset.repeatMonth, 10);
        if (isNaN(monthIdx) || monthIdx < 0 || monthIdx > 11) monthIdx = 0;
        let dayNum = parseInt(pot.dataset.repeatDayNum, 10);
        if (isNaN(dayNum) || dayNum < 1) dayNum = 1;
        const maxD = new Date(t.getFullYear(), monthIdx + 1, 0).getDate();
        return t.getMonth() === monthIdx && t.getDate() === Math.min(dayNum, maxD);
      }
      return true; // daily: every day is a due day
    }

    function isDueTomorrow(pot) {
      const t = getGameDate();
      t.setDate(t.getDate() + 1);
      return isDueOn(pot, t);
    }

    // The "about to grow" sparkles: a living plant whose
    // growth counter sits one below its next stage boundary —
    // so the next counting watering grows it a stage.
    // The sparkles show up the day BEFORE that watering can
    // happen (at his word) and keep sparkling on the day of
    // the watering itself; they stop only when the plant
    // either grows or dies. Five sparkle1 dots on and around
    // the plant, each swelling from size 0 and shrinking
    // back at its own pace (the dew drops' scatter recipe,
    // with the pulse running 0 -> 1 -> 0 instead). Rebuilt
    // only when the state actually changes, like renderDew;
    // refreshed from updateDewDrops, which every watering,
    // unwatering, restore and day rollover runs through.
    // Whether the plant is one counting watering away from
    // growing AND that watering can happen tomorrow or can
    // happen today. This is the grow-hint sparkles'
    // condition, and the details popup's "(about to grow)"
    // label reads it too, so the two always agree.
    function isAboutToGrow(pot) {
      if (!pot || !pot.classList.contains('has-plant')) return false;
      if (pot.dataset.decor === 'true') return false;
      const boundary = nextStageBoundary(pot);
      if (boundary === null) return false; // already grown
      const wc = parseInt(pot.dataset.waterCount || '0', 10) || 0;
      return wc >= boundary - 1
        && getMissedOpportunitiesCount(pot) < 2
        && (isDueOn(pot, getGameDate()) || isDueTomorrow(pot));
    }

    function renderGrowHint(pot) {
      if (!pot) return;
      const wc = parseInt(pot.dataset.waterCount || '0', 10) || 0;
      const th = nextStageBoundary(pot) || 0;
      const show = isAboutToGrow(pot);
      // No date in the state: while the plant stays one
      // away, the same sparkles persist across days
      // instead of being re-scattered each morning.
      const state = show
        ? `on:${wc}:${th}:${pot.dataset.plantType || ''}:${pot.dataset.potType || ''}`
        : 'off';
      if (pot._growHintState === state) return;
      pot._growHintState = state;
      if (pot._growHintEl) { pot._growHintEl.remove(); pot._growHintEl = null; }
      if (!show) return;

      const seat = getPotSprite(pot).h;

      const effect = document.createElement('div');
      effect.className = 'grow-hint';
      // If the watering sparkle burst just played on this
      // pot (the watering that made it one-away), the hint
      // waits 3 seconds from the burst before its fade-in
      // starts (the burst itself is long over by then).
      const burstAge = Date.now() - (pot._sparkleBurstAt || 0);
      if (burstAge < 3000) {
        effect.style.animationDelay = `${((3000 - burstAge) / 1000).toFixed(2)}s`;
      }
      for (let i = 0; i < 5; i++) {
        const s = document.createElement('img');
        s.src = 'assets/sparkle1.png';
        s.className = 'grow-sparkle';
        s.alt = '';
        // sparkle1.png is a single yellow pixel in a 32px
        // canvas, so the dot's size is the box divided by 32:
        // boxes of 29-43 units give dots of about 0.9-1.35
        // (three quarters of the size they first shipped at,
        // at Shusuke's word).
        const box = (0.9 + Math.random() * 0.45) * 32;
        // Spread wide (Shusuke's ask): anywhere across the
        // pot and well above it — they do not have to hug
        // the plant.
        const x = 16 + (Math.random() * 2 - 1) * 12;
        const y = seat - 2 + Math.random() * 14;
        s.style.width = `calc(${box.toFixed(1)}px * var(--scale))`;
        s.style.height = `calc(${box.toFixed(1)}px * var(--scale))`;
        // The box is placed by the dot, not by the box's own
        // centre: the pixel's centre sits at 16.5/32 across
        // the canvas and, measured up from the bottom, also
        // 16.5/32 up — so the box is offset by that fraction
        // of its size and the dot itself lands exactly on
        // (x, y). Placing by the box's centre instead left
        // every dot shifted right and up by a sixty-fourth
        // of its box — more for the bigger sparkles — which
        // read as the whole effect sitting off-centre.
        s.style.left = `calc(${(x - box * 0.515625).toFixed(1)}px * var(--scale))`;
        s.style.bottom = `calc(${(y - box * 0.515625).toFixed(1)}px * var(--scale))`;
        // One slow breath each: 6 seconds per grow-and-
        // shrink cycle, the five offset around the cycle so
        // they never pulse together. And they fall, slowly:
        // each drifts 5-8 units down over its cycle (the
        // loop back to the top happens at size 0, unseen),
        // swaying gently side to side as it falls — one
        // weak sine wave per cycle, 1-2.5 units each way.
        const fall = 5 + Math.random() * 3;
        s.style.setProperty('--fall', `calc(${fall.toFixed(1)}px * var(--scale))`);
        const sway = 1 + Math.random() * 1.5;
        s.style.setProperty('--sway', `calc(${sway.toFixed(1)}px * var(--scale))`);
        // Each sparkle also gets its own brightness, so the
        // five do not read as copies of one another.
        s.style.opacity = (0.45 + Math.random() * 0.55).toFixed(2);
        s.style.animationDuration = '6s';
        s.style.animationDelay = `${(-Math.random() * 6).toFixed(2)}s`;
        effect.appendChild(s);
      }
      pot.appendChild(effect);
      pot._growHintEl = effect;
    }

    // Collect one plant's drops: drop(s) fly from the floating
    // drop icon to the currency pill, and the count goes up
    // as they land.
    // The dew scatter's send-off when its plant is collected:
    // each little drop drifts away from the plant's centre
    // while a separate slow fade, starting immediately,
    // finishes 0.4s before the drift does; then the effect
    // element is removed. The drift is added on top of the drops' pulsing
    // (composite: 'add'), so they keep their gentle
    // grow-shrink while they leave. Movement and fade are two
    // animations so each keeps its own easing (one shared
    // easing would rush the fade's start).
    // The move's velocity follows 1 - t^2 — the right half of
    // y = -x^2, flipped up to start at full speed: quick at
    // first, slowing more and more, landing exactly at rest.
    // As a cubic-bezier that curve is exact, not approximate.
    // The movement plays at x0.9 speed (the 800ms timing
    // below, stretched by x0.75 then quickened by x1.2), and
    // every drop starts at once — no stagger.
    function animateDewScatterOut(pot, effect) {
      const drops = Array.from(effect.children || []);
      if (!drops.length || typeof drops[0].animate !== 'function') { effect.remove(); return; }
      const seat = getPotSprite(pot).h - plantSeatShift(pot);
      const ink = plantInkSize(pot);
      const pScale = plantRenderScale(pot);
      const centreX = 16;
      const centreY = seat + ink.h * pScale / 2; // bottom-based design units
      const rect = pot.getBoundingClientRect();
      const unit = rect && rect.width ? rect.width / POT_SIZE : 1; // px per design unit
      const DURATION = 889; // the 800ms drift at x0.9 speed (x0.75, then quickened x1.2)
      const FADE = DURATION - 400; // the fade finishes 0.4s before the drift does
      let remaining = drops.length * 2; // a move and a fade per drop
      const done = () => { remaining -= 1; if (remaining <= 0) effect.remove(); };
      const watch = (anim) => {
        if (anim && anim.finished && typeof anim.finished.then === 'function') anim.finished.then(done, done);
        else done();
      };
      drops.forEach((d, i) => {
        const x = parseFloat(d.dataset.x || '16');
        const y = parseFloat(d.dataset.y || String(centreY));
        let dx = x - centreX;
        let dy = y - centreY;
        const len = Math.hypot(dx, dy);
        if (len < 0.01) { dx = i % 2 ? 1 : -1; dy = 1; } else { dx /= len; dy /= len; }
        const dist = 3.5 + Math.random() * 3; // design units further out
        // CSS transforms are top-based, so an outward move in
        // bottom-based y is a negative translateY.
        try {
          watch(d.animate([
            { transform: 'translate(0px, 0px)' },
            { transform: `translate(${(dx * dist * unit).toFixed(1)}px, ${(-dy * dist * unit).toFixed(1)}px)` },
          ], { duration: DURATION, easing: 'cubic-bezier(0.333, 0.5, 0.667, 1)', fill: 'forwards', composite: 'add' }));
        } catch (e) { done(); }
        try {
          watch(d.animate([
            { opacity: 1 },
            { opacity: 0 },
          ], { duration: FADE, easing: 'linear', fill: 'forwards' }));
        } catch (e) { done(); }
      });
      // Sweep up in case a finish never reports back.
      setTimeout(() => { if (effect.parentNode) effect.remove(); }, DURATION + 400);
    }

    function collectDew(pot) {
      if (!pot || !pot.dataset.dewToday || pot.dataset.dewCollected === 'true') return;
      lastDewCollectPot = pot;
      lastDewCollectAt = Date.now();
      const amount = parseInt(pot.dataset.dewToday || '1', 10) || 1;
      // The drops are collected on paper from this moment
      // (and saved that way), but the pill only gains each
      // one when its flight lands: hold the amount back
      // from the display until then (see dewInFlight).
      dewInFlight += amount;
      let unlanded = amount;
      const releaseDrops = (n) => {
        const back = Math.min(n, unlanded);
        unlanded -= back;
        dewInFlight -= back;
      };
      // The drops shoot from the floating drop icon above the
      // plant (its rect, captured before collecting removes it).
      const iconEl = pot._dewIconEl;
      const iconRect = iconEl && typeof iconEl.getBoundingClientRect === 'function' ? iconEl.getBoundingClientRect() : null;
      const from = iconRect && iconRect.width ? iconRect : null;
      // Take the scatter out of renderDew's hands so it can
      // drift out and fade instead of vanishing on the spot.
      const effect = pot._dewEffectEl;
      if (effect) {
        pot._dewEffectEl = null;
        animateDewScatterOut(pot, effect);
      }
      pot.dataset.dewCollected = 'true';
      renderDew(pot);
      saveGarden();

      const finish = () => {
        releaseDrops(unlanded);
        updateDewDrops();
        const pill = document.getElementById('ui-currency');
        if (pill) {
          pill.classList.remove('is-pop');
          void pill.offsetWidth;
          pill.classList.add('is-pop');
        }
      };

      const pill = document.getElementById('ui-currency');
      const to = pill && pill.getBoundingClientRect ? pill.getBoundingClientRect() : null;
      if (!from || !to || !from.width || !to.width) { finish(); return; }
      const host = document.body || document.querySelector('.home-screen');
      if (!host) { finish(); return; }

      // A plant paying several drops: that many drops shoot
      // out of the icon, each on its own trajectory — its own
      // bow, lift and timing — all converging on the pill.
      // The count ticks up by one as each drop lands. (One
      // drop keeps the single flight below.)
      if (amount > 1) {
        const pillCx = to.left + to.width / 2;
        const pillCy = to.top + to.height / 2;
        const fromCx = from.left + from.width / 2;
        const fromCy = from.top + from.height / 2;
        let landed = 0;
        let settled = false;
        const settle = () => { if (settled) return; settled = true; releaseDrops(unlanded); updateDewDrops(); };
        const onLand = () => {
          landed += 1;
          releaseDrops(1);
          const el = document.getElementById('ui-currency-count');
          if (el) el.textContent = String(collectedDewTotal() - dewInFlight);
          const pillEl = document.getElementById('ui-currency');
          if (pillEl) {
            pillEl.classList.remove('is-pop');
            void pillEl.offsetWidth;
            pillEl.classList.add('is-pop');
          }
          if (landed >= amount) settle();
        };
        setTimeout(settle, 1800); // sweep: never leave the count mid-flight
        for (let i = 0; i < amount; i++) {
          const drop = document.createElement('img');
          drop.src = 'assets/drop1.png';
          drop.className = 'dew-flyer';
          drop.alt = '';
          const jx = (Math.random() - 0.5) * 6;
          const jy = (Math.random() - 0.5) * 6;
          drop.style.left = `${from.left + jx}px`;
          drop.style.top = `${from.top + jy}px`;
          drop.style.width = `${from.width}px`;
          drop.style.height = `${from.height}px`;
          host.appendChild(drop);
          setTimeout(() => { drop.remove(); }, 1700); // sweep, in case a finish never reports
          const dx = pillCx - (fromCx + jx);
          const dy = pillCy - (fromCy + jy);
          const len = Math.hypot(dx, dy) || 1;
          const bow = (Math.random() - 0.5) * 90; // sideways curve, either way
          const mx = dx * (0.4 + Math.random() * 0.2) + (-dy / len) * bow;
          const my = dy * (0.4 + Math.random() * 0.2) + (dx / len) * bow - (20 + Math.random() * 50);
          // Fly a smooth curve through the drop's mid point
          // instead of two straight legs with a hard corner
          // halfway: a quadratic curve whose control point is
          // doubled out, so the path passes through the
          // intended mid point, sampled into keyframes.
          const qx = 2 * mx - dx / 2;
          const qy = 2 * my - dy / 2;
          const quadAt = (p0, p1, p2, t) => {
            const u = 1 - t;
            return u * u * p0 + 2 * u * t * p1 + t * t * p2;
          };
          const frames = [];
          for (let s = 0; s <= 4; s++) {
            const t = s / 4;
            frames.push({
              transform: `translate(${quadAt(0, qx, dx, t).toFixed(1)}px, ${quadAt(0, qy, dy, t).toFixed(1)}px) scale(${(1 - 0.7 * Math.pow(t, 1.5)).toFixed(2)})`,
            });
          }
          const land = () => { drop.remove(); onLand(); };
          if (typeof drop.animate === 'function') {
            const anim = drop.animate(frames, { duration: Math.max(850 + Math.random() * 300, len * 0.7), easing: 'cubic-bezier(.45,.02,.65,.6)', fill: 'forwards' });
            if (anim && anim.finished && typeof anim.finished.then === 'function') {
              anim.finished.then(land).catch(land);
            } else {
              setTimeout(land, 1250);
            }
          } else {
            land();
          }
        }
        return;
      }

      const flyer = document.createElement('img');
      flyer.src = 'assets/drop1.png';
      flyer.className = 'dew-flyer';
      flyer.alt = '';
      flyer.style.left = `${from.left}px`;
      flyer.style.top = `${from.top}px`;
      flyer.style.width = `${from.width}px`;
      flyer.style.height = `${from.height}px`;
      host.appendChild(flyer);
      const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
      const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
      if (typeof flyer.animate === 'function') {
        const anim = flyer.animate([
          { transform: 'translate(0px, 0px) scale(1)' },
          { transform: `translate(${(dx * 0.5).toFixed(1)}px, ${(dy * 0.5 - 44).toFixed(1)}px) scale(0.8)`, offset: 0.55 },
          { transform: `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px) scale(0.3)` },
        ], { duration: 650, easing: 'cubic-bezier(.45,.02,.65,.6)', fill: 'forwards' });
        if (anim && anim.finished && typeof anim.finished.then === 'function') {
          anim.finished.then(() => { flyer.remove(); finish(); }).catch(() => { flyer.remove(); finish(); });
        } else {
          setTimeout(() => { flyer.remove(); finish(); }, 680);
        }
      } else {
        flyer.remove();
        finish();
      }
    }

    // Called when the signed-in identity changes. There is no
    // shared grant to forget any more: each garden's plants carry
    // their own dew day stamps, so a restored garden simply keeps
    // the assignment it was saved with (today's stamps stay
    // decided — collected stays collected — and older stamps are
    // re-decided per plant by updateDewDrops). Just make the next
    // updateDewDrops() re-check the day from scratch.
    function resetDewGrant() {
      dewRewardDayStr = null;
    }

    // Runs when the game day may have rolled over (the 4am timer
    // below, dev date changes): first re-judge every plant against
    // the new day — a plant whose watering was due yesterday and
    // was missed is dead from 4am — then assign the new day's
    // dew drops (updatePotVisuals/updateDewDrops do the assigning).
    function checkDayRollover() {
      if (dewRewardDayStr === getLocalDateStr(getGameDate())) return;
      updateAllPotVisuals();
      updateDewDrops();
      resetBinPetalsForNewDay();
    }

    // Watch for the 4am rollover while the page sits open.
    setInterval(checkDayRollover, 30000);

    function openDewModal() {
      if (!dewModal) return;
      closeOtherPanels('dew');
      updateDewDrops();
      dewModal.classList.remove('is-closing');
      dewModal.classList.add('is-open');
      dewModal.setAttribute('aria-hidden', 'false');
    }

    function closeDewModal() {
      if (!dewModal || !dewModal.classList.contains('is-open') || dewModal.classList.contains('is-closing')) return;
      if (sfxSuppressNextClose) sfxSuppressNextClose = false;
      else playSfx('close');
      dewModal.classList.remove('is-open');
      dewModal.classList.add('is-closing');
      dewModal.setAttribute('aria-hidden', 'true');
      function onAnimationEnd(e) {
        if (e.animationName === 'ap-fall-fade-out') {
          dewModal.classList.remove('is-closing');
          dewModal.removeEventListener('animationend', onAnimationEnd);
        }
      }
      dewModal.addEventListener('animationend', onAnimationEnd);
    }

    document.getElementById('ui-currency')?.addEventListener('click', openDewModal);
    document.getElementById('dd-close')?.addEventListener('click', closeDewModal);
    dewModal?.addEventListener('click', (e) => {
      if (e.target === dewModal) closeDewModal();
    });

    // ---- Accounts & saving ----
    // Signing in (with Google, through Firebase) ties the garden
    // to an account: while signed in, every change (planting,
    // watering, moving, adding or deleting a pot) is saved to the
    // account's row in the cloud database, and on any device the
    // saved garden is rebuilt exactly as it was — pots, positions,
    // plant kinds, schedules and watering history, which is
    // everything the game itself runs on.
    const GARDEN_KEY_PREFIX = 'hg.garden.v1.';
    // The email of the Google account signed in in THIS tab,
    // kept in the tab's session storage (the ss* helpers below)
    // so several tabs can be signed in as different accounts
    // at once. Firebase keeps the real session itself (also
    // per tab — see the bridge at the end of the page); this
    // flag only tells a fresh page load "a garden restore is
    // coming" (the cloud hook below does it when Firebase
    // reports in).
    const CLOUD_EMAIL_KEY = 'hg.cloudEmail.v1';
    // The last garden that was on this shelf, kept in the
    // browser (with the email of the account it belongs to,
    // or null for a signed-out garden) so a new visit opens
    // with it — see the restore near the end of the page.
    const LAST_GARDEN_KEY = 'hg.lastGarden.v1';
    // Whose garden is on the shelf right now, as far as this
    // page knows: an account email, or null for a garden that
    // grew here signed out. The sign-in hook reads it to keep
    // one account's garden from ever being adopted into
    // another account.
    let shelfGardenOwner = null;
    let signedInEmail = null;
    let restoringGarden = false;
    // devseeexample: while true, the shelf shows the
    // embedded example garden and nothing saves.
    let exampleGardenOn = false;

    function lsGet(key) {
      try {
        const v = window.localStorage.getItem(key);
        return v === null ? null : JSON.parse(v);
      } catch (e) { return null; }
    }
    function lsSet(key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (e) { }
    }
    function lsRemove(key) {
      try { window.localStorage.removeItem(key); } catch (e) { }
    }
    // The same three helpers over the tab's session storage —
    // per tab, gone when the tab closes.
    function ssGet(key) {
      try {
        const v = window.sessionStorage.getItem(key);
        return v === null ? null : JSON.parse(v);
      } catch (e) { return null; }
    }
    function ssSet(key, value) {
      try { window.sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) { }
    }
    function ssRemove(key) {
      try { window.sessionStorage.removeItem(key); } catch (e) { }
    }

    // Accounts live with Firebase now (Google sign-in + a cloud
    // database — the small bridge script at the end of the page).
    // Gardens are still mirrored into this browser's storage under
    // the keys above: the mirror is the adoption source the first
    // time an account signs in here (see hgCloudHook below) and a
    // handy local copy after that.

    // The dataset fields that carry a plant. Streak, dead/healthy
    // state and dew drops are all worked out from these, so they
    // do not need saving of their own.
    const PLANT_DATA_KEYS = ['plantName', 'plantType', 'grownPlantImg', 'repeatType', 'repeatDays', 'repeatDayNum', 'repeatMonth', 'repeat', 'stage', 'waterCount', 'growThreshold', 'wateredToday', 'lastWateredDate', 'createdDate', 'waterHistory', 'dewToday', 'dewCollected', 'dewDay', 'beeBoost', 'wormBoost', 'deadPlantImg', 'diedGrown', 'deathWaterCount', 'stageThresholds', 'growthV2', 'deathStage'];

    // ---------- The bee ----------
    // A rare visitor. Time runs in 22-minute cycles and the
    // first minute of each cycle is a "bee time": opening the
    // site during one (with at least one living grown flower
    // on the shelf) brings the bee in, at most once per bee
    // time. It comes in and floats at the side of the
    // screen until it is clicked; that click sends it to
    // its first flower, and each further click sends it to
    // another flower, until it has visited about a quarter
    // of the garden's flowers (give or take one) — the next
    // click then sends it off the screen, the visited
    // flowers sparkle, and each of them carries +3 drops
    // into tomorrow (see updateDewDrops' beeBoost stamp).
    const BEE_CYCLE_MS = 22 * 60 * 1000;
    const BEE_WINDOW_MS = 60 * 1000;
    let beeState = null; // { el, visits, target, currentPot, phase, flying, x, y }

    function beeWindowIndexAt(ms) {
      return Math.floor(ms / BEE_CYCLE_MS);
    }

    function isBeeTimeAt(ms) {
      return (ms % BEE_CYCLE_MS) < BEE_WINDOW_MS;
    }

    // A random count between a quarter and a half of the
    // flowers (at his word), and never fewer than one.
    function beeVisitCount(flowerCount) {
      const lo = Math.max(1, Math.round(flowerCount / 4));
      const hi = Math.max(lo, Math.round(flowerCount / 2));
      return lo + Math.floor(Math.random() * (hi - lo + 1));
    }

    // The flowers the bee can visit: grown and alive.
    // (Decor plants are grown too, but they are not
    // really plants — no encounters.)
    function beeFlowers() {
      return pots.filter(pot => pot.classList.contains('has-plant')
        && pot.dataset.decor !== 'true'
        && pot.dataset.stage === 'grown'
        && getMissedOpportunitiesCount(pot) < 2);
    }

    // Where the bee hovers for a pot, as a stage position for
    // the bee box's top-left corner: centred over the plant's
    // ink, a few units above its top.
    function beeHoverPoint(pot) {
      const box = plantInkBox(pot);
      const pos = getPotPos(pot);
      if (!box || !pos) return null;
      return {
        x: pos.left + box.left + box.w / 2 - 8,
        y: SLOT_ROW_TOP[pos.row] + effectiveStackDy(pot) + box.top - 6 - 8,
      };
    }

    function beeFlyTo(x, y, done, fixedMs) {
      const st = beeState;
      if (!st) return;
      const el = st.el;
      // A flight leaves from wherever the hover drift has
      // carried the bee, so the drift becomes the flight's
      // start point and the drift loop stops.
      if (st.hoverTimer) {
        st.x += st.hoverOx || 0;
        st.y += st.hoverOy || 0;
        stopBeeHover(st);
      }
      const dx = x - st.x;
      const dy = y - st.y;
      const scale = (stageEl.getBoundingClientRect().width / 256) || 1;
      // A straight line from flower to flower, no arc.
      const frames = [];
      const STEPS = 8;
      for (let s = 0; s <= STEPS; s++) {
        const t = s / STEPS;
        frames.push({
          transform: `translate(${(dx * t * scale).toFixed(1)}px, ${(dy * t * scale).toFixed(1)}px)`,
        });
      }
      // Face the way it is flying (the sprite is drawn
      // facing left, so flying right flips it). The flip
      // rides the standalone scale property, so it
      // composes with the img's bobbing transform instead
      // of fighting it.
      const img = el.querySelector('img');
      if (img && dx !== 0) {
        st.facing = dx < 0 ? '1 1' : '-1 1';
        img.style.scale = st.facing;
      }
      st.flying = true;
      let landed = false;
      const land = () => {
        if (landed) return;
        landed = true;
        el.style.left = `calc(${x}px * var(--scale))`;
        el.style.top = `calc(${y}px * var(--scale))`;
        st.x = x;
        st.y = y;
        st.flying = false;
        if (beeState === st && !st.leaving) startBeeHover(st);
        if (done) done();
      };
      if (typeof el.animate === 'function') {
        const dist = Math.hypot(dx, dy);
        // The base distance timing — except a flight
        // given a fixed time, which takes just that.
        const duration = fixedMs || Math.min(1400, 450 + dist * 9);
        const anim = el.animate(frames, { duration, easing: 'linear', fill: 'forwards' });
        if (anim && anim.finished && typeof anim.finished.then === 'function') {
          const once = () => { try { anim.cancel(); } catch (e) { } land(); };
          anim.finished.then(once).catch(once);
          setTimeout(once, duration + 200); // sweep, in case a finish never reports
        } else {
          land();
        }
      } else {
        land();
      }
    }

    // The stage sits centred on the page with page around
    // it, so the page's own edges land at different stage
    // positions with every window size: this is the stage x
    // just off a page edge (the bee's full width past it),
    // for the side asked for.
    function beePageEdgeX(fromLeft) {
      const rect = stageEl.getBoundingClientRect();
      const scale = (rect.width / 256) || 1;
      const vw = (window.visualViewport && window.visualViewport.width) || window.innerWidth || rect.width;
      if (fromLeft) return -rect.left / scale - 18;
      return (vw - rect.left) / scale + 2;
    }

    // While the bee floats — at the side of the screen or
    // around a flower — it drifts in a small slow loop,
    // turning at each end of the loop to face the way it
    // is drifting (at his word: it faces its movement
    // while it floats, not just while it flies).
    function beeHoverTick(st) {
      if (beeState !== st) { stopBeeHover(st); return; }
      if (st.flying) return;
      st.hoverPhase = (st.hoverPhase || 0) + Math.PI / 24;
      const scale = (stageEl.getBoundingClientRect().width / 256) || 1;
      st.hoverOx = Math.sin(st.hoverPhase) * 3;
      st.hoverOy = -Math.cos(st.hoverPhase) * 1.2;
      st.el.style.transform = `translate(${(st.hoverOx * scale).toFixed(1)}px, ${(st.hoverOy * scale).toFixed(1)}px)`;
      // The drift runs right while cos is positive and
      // left while it is negative; the sprite faces left
      // as drawn, so facing right is the flipped scale.
      const want = Math.cos(st.hoverPhase) >= 0 ? '-1 1' : '1 1';
      if (st.facing !== want) {
        st.facing = want;
        const img = st.el.querySelector('img');
        if (img) img.style.scale = want;
      }
    }

    function startBeeHover(st) {
      stopBeeHover(st);
      st.hoverTimer = setInterval(() => beeHoverTick(st), 50);
    }

    function stopBeeHover(st) {
      if (st.hoverTimer) {
        clearInterval(st.hoverTimer);
        st.hoverTimer = null;
      }
      st.hoverOx = 0;
      st.hoverOy = 0;
      if (st.el) st.el.style.transform = '';
    }

    function startBee(flowers) {
      // The bee comes in from a side of the screen and
      // floats there, waiting to be clicked.
      const fromLeft = Math.random() < 0.5;
      const entryX = beePageEdgeX(fromLeft);
      const waitX = fromLeft ? 4 : 236;
      const waitY = 56;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'bee';
      el.setAttribute('aria-label', 'A bee — click it');
      const img = document.createElement('img');
      img.src = 'assets/bee.png';
      img.alt = '';
      el.appendChild(img);
      el.style.left = `calc(${entryX}px * var(--scale))`;
      el.style.top = `calc(${waitY}px * var(--scale))`;
      stageEl.appendChild(el);
      beeState = {
        el,
        visits: [],
        target: beeVisitCount(flowers.length),
        currentPot: null,
        phase: 'waiting',
        flying: false,
        x: entryX,
        y: waitY,
      };
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!beeState || beeState.flying) return;
        advanceBee();
      });
      // When it first appears the bee drifts in at a fixed
      // slow pace, not the usual distance timing.
      beeFlyTo(waitX, waitY, null, 1800);
    }

    function advanceBee() {
      const st = beeState;
      if (!st) return;
      if (st.phase === 'waiting') {
        // The first click sends the bee in to a flower,
        // and counts as one of the day's two clicked
        // encounters.
        const flowers = beeFlowers();
        if (!flowers.length) {
          leaveBee();
          return;
        }
        noteEncounterClicked();
        const pot = flowers[Math.floor(Math.random() * flowers.length)];
        const pt = beeHoverPoint(pot);
        if (!pt) {
          leaveBee();
          return;
        }
        st.phase = 'visiting';
        st.visits.push(pot);
        st.currentPot = pot;
        beeFlyTo(pt.x, pt.y, null);
        return;
      }
      if (st.visits.length >= st.target) {
        leaveBee();
        return;
      }
      const next = beeFlowers().filter(pot => !st.visits.includes(pot));
      if (!next.length) {
        leaveBee();
        return;
      }
      const pot = next[Math.floor(Math.random() * next.length)];
      const pt = beeHoverPoint(pot);
      if (!pt) {
        leaveBee();
        return;
      }
      st.visits.push(pot);
      st.currentPot = pot;
      beeFlyTo(pt.x, pt.y, null);
    }

    function leaveBee() {
      const st = beeState;
      if (!st || st.flying) return;
      st.leaving = true; // no hover drift after this flight
      // Out through the nearer page edge, the same edges
      // it could have come in by.
      const exitLeft = st.x < 120;
      beeFlyTo(beePageEdgeX(exitLeft), st.y - 4, () => finishBee());
    }

    // The bee has left the screen: the flowers it visited
    // sparkle, and each is stamped to pay +3 extra drops
    // tomorrow.
    function finishBee() {
      const st = beeState;
      if (!st) return;
      beeState = null;
      stopBeeHover(st);
      st.el.remove();
      const tomorrow = getGameDate();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const boostDay = getLocalDateStr(tomorrow);
      st.visits.forEach((pot, i) => {
        if (!pot.classList.contains('has-plant')) return;
        pot.dataset.beeBoost = boostDay;
        setTimeout(() => playSparkleAnimation(pot), i * 150);
      });
      saveGarden();
    }

    // Dev command 'devbee': a bee visit on demand, ignoring
    // the bee-time window and its once-per-window stamp.
    function forceBeeVisit() {
      if (beeState) return;
      const flowers = beeFlowers();
      if (flowers.length) startBee(flowers);
    }

    // ---------- The butterfly ----------
    // A third rare visitor on the shared encounter schedule
    // (at his word): in a bee time it is one of the options
    // picked at random alongside the bee and the worm, and
    // it only comes when the garden has a grown flower.
    // Clicking it (at his word) sends it to a plant,
    // where it plays the charging animation; when the
    // charge finishes it automatically rewards 3 dew
    // drops — the drops fly to the currency pill like a
    // plant's own drops, the count ticking up as each one
    // lands — and then it sticks around, flying around
    // until clicked again (or 30 seconds pass and it
    // flies away): each click sends it to the next
    // flower, 3-4 charges in all (at his word), before
    // flying away after the last reward. Unclicked, it
    // only meanders and leaves unpaid. The gift is part
    // of today's dew tally (see
    // collectedDewTotal) and is kept in local storage by
    // game day, like the day's clicked-encounter count.
    //
    // How it flies (his spec): it flies in from the edge of
    // the screen and meanders around; a click makes it
    // lock onto the nearest grown flower, fly to it, and
    // charge there; after each reward it flies around
    // waiting for the next click, until its 3-4 charges
    // are done. Unclicked, it meanders for a few
    // stretches and then flies away. The movement is a steering tick (bfTick): the
    // butterfly carries a velocity that leans toward its
    // current target a little more each tick, so its paths
    // curve instead of running in straight lines. (The
    // first flight design was removed whole on 2026-11-26
    // at his word; this is the replacement he specified.)
    let butterflyState = null; // { el, phase, x, y, vx, vy, tx, ty, visits, visitTarget, currentPot, tickTimer, phaseMs, wanderMs, restMs, hoverPhase, shiftY, shiftTarget, shiftMs, lisCx, lisCy, lisAx, lisAy, lisA, lisB, lisP1, lisP2, lisW, lisT, facing, leaving, rewarded, charges, chargeTarget, awaitingClick }
    const BUTTERFLY_DEW_KEY = 'hg.butterflyDew.v1';
    const BF_TICK_MS = 16; // ~60 ticks a second, so the flight runs smooth
    // The butterfly's gift for the day rides the garden
    // bundle (see serializeGarden/restoreGarden), so it
    // follows the account to every device — it used to
    // live only in this device's local storage, so a
    // butterfly collected on one device never showed in
    // the dew count on another. The local stamp is still
    // kept in step as this device's own copy, and as the
    // seed for gardens saved before the count rode the
    // bundle.
    let butterflyDewState = null; // { day, amount }
    function butterflyDewToday() {
      const today = getLocalDateStr(getGameDate());
      if (butterflyDewState) return butterflyDewState.day === today ? (butterflyDewState.amount || 0) : 0;
      const raw = lsGet(BUTTERFLY_DEW_KEY);
      if (typeof raw !== 'string') return 0;
      const parts = raw.split(':');
      return parts[0] === today ? (parseInt(parts[1], 10) || 0) : 0;
    }
    function addButterflyDew(n) {
      const today = getLocalDateStr(getGameDate());
      if (!butterflyDewState || butterflyDewState.day !== today) butterflyDewState = { day: today, amount: 0 };
      butterflyDewState.amount += n;
      lsSet(BUTTERFLY_DEW_KEY, today + ':' + butterflyDewState.amount);
      // Saving carries the new count to the account, so
      // the other devices on it see the same dew total.
      saveGarden();
    }

    // Dew spent in the shop. The balance accumulates
    // (see dewCarried), but spending is still recorded
    // per day — how much of today was spent — and
    // collectedDewTotal subtracts today's record while
    // foldDewCarried folds finished days into the
    // balance. The record rides
    // the garden bundle exactly like the butterfly's gift
    // (same merge rule on restore), so every device on the
    // account agrees on the count, and the local stamp is
    // this device's seed for gardens saved before the record
    // rode the bundle.
    const DEW_SPENT_KEY = 'hg.dewSpent.v1';
    let dewSpentState = null; // { day, amount }
    function dewSpentToday() {
      const today = getLocalDateStr(getGameDate());
      if (dewSpentState) return dewSpentState.day === today ? (dewSpentState.amount || 0) : 0;
      const raw = lsGet(DEW_SPENT_KEY);
      if (typeof raw !== 'string') return 0;
      const parts = raw.split(':');
      return parts[0] === today ? (parseInt(parts[1], 10) || 0) : 0;
    }
    function spendDew(n) {
      const today = getLocalDateStr(getGameDate());
      if (!dewSpentState || dewSpentState.day !== today) dewSpentState = { day: today, amount: dewSpentToday() };
      dewSpentState.amount += n;
      lsSet(DEW_SPENT_KEY, today + ':' + dewSpentState.amount);
    }

    // Drops refunded by deleting a paid item (at his
    // word): the item's shop price comes back into
    // today's tally, whenever it was bought. A counter of
    // its own, mirroring the spend record — folding the
    // refund into the spend record would need it to go
    // negative, and the restore merge (higher wins, so a
    // stale bundle can't undo a purchase) would eat the
    // refund on the next reload. Rides the bundle and
    // merges exactly like the spend record.
    const DEW_REFUND_KEY = 'hg.dewRefund.v1';
    let dewRefundState = null; // { day, amount }
    function dewRefundToday() {
      const today = getLocalDateStr(getGameDate());
      if (dewRefundState) return dewRefundState.day === today ? (dewRefundState.amount || 0) : 0;
      const raw = lsGet(DEW_REFUND_KEY);
      if (typeof raw !== 'string') return 0;
      const parts = raw.split(':');
      return parts[0] === today ? (parseInt(parts[1], 10) || 0) : 0;
    }
    function addDewRefund(n) {
      const today = getLocalDateStr(getGameDate());
      if (!dewRefundState || dewRefundState.day !== today) dewRefundState = { day: today, amount: dewRefundToday() };
      dewRefundState.amount += n;
      lsSet(DEW_REFUND_KEY, today + ':' + dewRefundState.amount);
    }

    // Refunds a deleted item's shop price (the can, the
    // clock and decor pots are the paid stock; plain pots
    // and bins are free). The price is read from the shop
    // itself, so the refund can never drift from it.
    // Refunded drops shoot from the deleted item to the
    // currency pill, like collected dew (his word): the
    // refund is on paper at once, but the pill gains each
    // drop only as its flight lands.
    function flyRefundDrops(from, amount) {
      const pill = document.getElementById('ui-currency');
      const to = pill && pill.getBoundingClientRect ? pill.getBoundingClientRect() : null;
      const host = document.body || document.querySelector('.home-screen');
      if (!from || !to || !from.width || !to.width || !host) { updateDewDrops(); return; }
      dewInFlight += amount;
      let unlanded = amount;
      const release = (n) => {
        const back = Math.min(n, unlanded);
        unlanded -= back;
        dewInFlight -= back;
      };
      let settled = false;
      const settle = () => { if (settled) return; settled = true; release(unlanded); updateDewDrops(); };
      const onLand = () => {
        release(1);
        const el = document.getElementById('ui-currency-count');
        if (el) el.textContent = String(collectedDewTotal() - dewInFlight);
        const pillEl = document.getElementById('ui-currency');
        if (pillEl) {
          pillEl.classList.remove('is-pop');
          void pillEl.offsetWidth;
          pillEl.classList.add('is-pop');
        }
        if (unlanded <= 0) settle();
      };
      setTimeout(settle, 1800); // sweep: never leave the count mid-flight
      const pillCx = to.left + to.width / 2;
      const pillCy = to.top + to.height / 2;
      const fromCx = from.left + from.width / 2;
      const fromCy = from.top + from.height / 2;
      const dropSize = to.height * 0.75; // smaller drops (his word)
      for (let i = 0; i < amount; i++) {
        const drop = document.createElement('img');
        drop.src = 'assets/drop1.png';
        drop.className = 'dew-flyer';
        drop.alt = '';
        const jx = (Math.random() - 0.5) * from.width * 0.5;
        const jy = (Math.random() - 0.5) * from.height * 0.5;
        drop.style.left = `${fromCx + jx - dropSize / 2}px`;
        drop.style.top = `${fromCy + jy - dropSize / 2}px`;
        drop.style.width = `${dropSize}px`;
        drop.style.height = `${dropSize}px`;
        host.appendChild(drop);
        setTimeout(() => { drop.remove(); }, 1700);
        const dx = pillCx - (fromCx + jx);
        const dy = pillCy - (fromCy + jy);
        const len = Math.hypot(dx, dy) || 1;
        const bow = (Math.random() - 0.5) * 90;
        const mx = dx * (0.4 + Math.random() * 0.2) + (-dy / len) * bow;
        const my = dy * (0.4 + Math.random() * 0.2) + (dx / len) * bow - (20 + Math.random() * 50);
        const qx = 2 * mx - dx / 2;
        const qy = 2 * my - dy / 2;
        const quadAt = (p0, p1, p2, t) => {
          const u = 1 - t;
          return u * u * p0 + 2 * u * t * p1 + t * t * p2;
        };
        const frames = [];
        for (let s = 0; s <= 4; s++) {
          const t = s / 4;
          frames.push({
            transform: `translate(${quadAt(0, qx, dx, t).toFixed(1)}px, ${quadAt(0, qy, dy, t).toFixed(1)}px) scale(${(1 - 0.7 * Math.pow(t, 1.5)).toFixed(2)})`,
          });
        }
        const land = () => { drop.remove(); onLand(); };
        if (typeof drop.animate === 'function') {
          const anim = drop.animate(frames, { duration: Math.max(850 + Math.random() * 300, len * 0.7), easing: 'cubic-bezier(.45,.02,.65,.6)', fill: 'forwards' });
          if (anim && anim.finished && typeof anim.finished.then === 'function') {
            anim.finished.then(land).catch(land);
          } else {
            setTimeout(land, 1250);
          }
        } else {
          land();
        }
      }
    }

    function refundShopPrice(kind, el) {
      const item = [...shopItemsFor('misc'), ...shopItemsFor('pot')].find(i => i && i.kind === kind);
      if (!item || !(item.price > 0)) return;
      const from = el && typeof el.getBoundingClientRect === 'function' ? el.getBoundingClientRect() : null;
      addDewRefund(item.price);
      if (from && from.width) flyRefundDrops(from, item.price);
    }



    function startButterfly(flowers) {
      const fromLeft = Math.random() < 0.5;
      const entryX = beePageEdgeX(fromLeft);
      const entryY = 20 + Math.random() * 40;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'butterfly';
      el.setAttribute('aria-label', 'A butterfly — click it');
      const sprite = document.createElement('span');
      sprite.className = 'bf-sprite';
      sprite.setAttribute('aria-hidden', 'true');
      el.appendChild(sprite);
      el.style.left = `calc(${entryX}px * var(--scale))`;
      el.style.top = `calc(${entryY}px * var(--scale))`;
      stageEl.appendChild(el);
      // The progress bar (his butterfly-bar.png) is a
      // stage element of its own, centred on the pot and
      // held still above the butterfly while it floats
      // around a flower — see finishBfSettle.
      const bar = document.createElement('span');
      bar.className = 'bf-bar';
      bar.setAttribute('aria-hidden', 'true');
      stageEl.appendChild(bar);
      butterflyState = {
        el,
        barEl: bar,
        phase: 'enter',
        x: entryX,
        y: entryY,
        vx: 0,
        vy: 0,
        tx: 70 + Math.random() * 116,
        ty: 30 + Math.random() * 30,
        visits: 0,
        visitTarget: 3 + Math.floor(Math.random() * 2), // 3–4 flowers
        visitedPots: [],
        currentPot: null,
        tickTimer: null,
        phaseMs: 0,
        wanderMs: 0,
        restMs: 0,
        hoverPhase: 0,
        shiftY: 0,
        shiftTarget: 0,
        shiftMs: 500 + Math.random() * 1000,
        facing: '1 1',
        leaving: false,
        rewarded: false,
        charges: 0,
        chargeTarget: 0,
        awaitingClick: false,
        clickedMs: 0,
      };
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        clickButterfly();
      });
      butterflyState.tickTimer = setInterval(() => bfTick(), BF_TICK_MS);
    }

    // Steer toward the current target and move: the
    // velocity leans toward the target a little more each
    // tick, so turns are wide curves, not corners. Returns
    // the distance to the target before the move. Speeds
    // are units per tick at the ~60fps tick above.
    function bfMove(st, speed) {
      const dx = st.tx - st.x;
      const dy = st.ty - st.y;
      const d = Math.hypot(dx, dy) || 1;
      st.vx += ((dx / d) * speed - st.vx) * 0.07;
      st.vy += ((dy / d) * speed - st.vy) * 0.07;
      st.x += st.vx;
      st.y += st.vy;
      // The up-and-down shifts (at his word): every so
      // often — a random interval — the butterfly hops to
      // a new height, a random amount up or down, riding
      // on top of wherever the steering has it. The shift
      // moves fast but not instantly, so it reads as a
      // hop, not a jump cut. It is only a display offset:
      // the steering position is untouched, and the shift
      // is zeroed when it settles onto a flower.
      st.shiftMs -= BF_TICK_MS;
      if (st.shiftMs <= 0) {
        st.shiftTarget = (Math.random() * 2 - 1) * 10;
        st.shiftMs = 700 + Math.random() * 1800;
      }
      const sd = st.shiftTarget - st.shiftY;
      const step = Math.max(-0.3, Math.min(0.3, sd));
      st.shiftY += step;
      st.el.style.left = `calc(${st.x}px * var(--scale))`;
      st.el.style.top = `calc(${st.y + st.shiftY}px * var(--scale))`;
      // Face the way it is moving (the sprite is drawn
      // facing left, like the bee's, so moving right flips
      // it) — the flip rides the standalone scale property.
      const want = st.vx > 0.2 ? '-1 1' : (st.vx < -0.2 ? '1 1' : st.facing);
      if (want !== st.facing) {
        st.facing = want;
        const img = st.el.querySelector('.bf-sprite');
        if (img) img.style.scale = want;
      }
      return d;
    }

    function bfTick() {
      const st = butterflyState;
      if (!st) return;
      // Timers run on real elapsed time, not tick counts:
      // a backgrounded tab throttles setInterval, and
      // counting ticks froze the charge while the bar's
      // CSS animation kept filling (his report).
      const nowMs = performance.now();
      const dt = Math.min(60000, nowMs - (st.lastTickMs || nowMs));
      st.lastTickMs = nowMs;
      updateBfPoint(st);
      if (st.clickedMs > 0) {
        // The click pause: the butterfly hangs where it
        // was clicked, bouncing, until the pause runs out.
        st.clickedMs -= dt;
        if (st.clickedMs <= 0) {
          st.el.classList.remove('is-clicked');
          st.el.classList.remove('is-resting');
          startBfApproach(st);
        }
        return;
      }
      st.phaseMs += dt;
      if (st.phase === 'rest') {
        // On a flower it hovers: the old hover drift from
        // the first flight design, re-added at his word —
        // a small slow loop (about 2.4 seconds around),
        // turning at each end to face the way it drifts.
        st.hoverPhase = (st.hoverPhase || 0) + Math.PI / 72;
        const scale = (stageEl.getBoundingClientRect().width / 256) || 1;
        const ox = Math.sin(st.hoverPhase) * 3;
        const oy = -Math.cos(st.hoverPhase) * 1.2;
        st.el.style.transform = `translate(${(ox * scale).toFixed(1)}px, ${(oy * scale).toFixed(1)}px)`;
        const want = Math.cos(st.hoverPhase) >= 0 ? '-1 1' : '1 1';
        if (st.facing !== want) {
          st.facing = want;
          const img = st.el.querySelector('.bf-sprite');
          if (img) img.style.scale = want;
        }
        if (st.phaseMs >= st.restMs) {
          st.el.style.transform = '';
          // The charge is finished: the collecting
          // animation plays, then the 3 drops are
          // rewarded automatically (see the drop branch).
          if (st.barEl) st.barEl.classList.remove('is-on');
          // The collecting animation plays (at his
          // word), and the butterfly meanders off only
          // once it ends.
          startBfDrop(st);
        }
        return;
      }
      if (st.phase === 'drop') {
        // The collecting animation the finished charge
        // earns: a scatter of little drops fades in
        // around the butterfly and is sucked into it —
        // and only when the animation ends are the 3
        // drops rewarded and it heads to the next flower
        // (or leaves, after its last charge).
        positionBfDrop(st);
        if (st.phaseMs >= st.dropMs) {
          clearBfDrops(st);
          // A bounce as it collects the specks (at his
          // word), played as it heads off.
          st.el.classList.add('is-collect');
          setTimeout(() => { st.el.classList.remove('is-collect'); }, 460);
          // And a sparkle burst as it starts moving
          // again (at his word).
          spawnBfSparkles(st);
          rewardButterfly();
        }
        return;
      }
      if (st.phase === 'leave') {
        const d = bfMove(st, 1);
        // Gone once it is fully past the stage's edge, or
        // has reached the edge of the screen it aimed for.
        if (st.x < -22 || st.x > 258 || d < 4) finishButterfly();
        return;
      }
      if (st.phase === 'enter') {
        // The flight in to its first point is slower
        // than its other flights (at his word).
        if (bfMove(st, 0.6) < 5 || st.phaseMs > 60000) startBfWander(st, true);
        return;
      }
      if (st.phase === 'wander') {
        // The meander: the point it chases runs along a
        // Lissajous — layered sine waves — so the flight
        // swoops up and down and loops back over itself
        // like a ribbon (his sketch), no jitter.
        // Every 5 seconds or so the meander's centre
        // shifts to a different point on the screen (at
        // his word): it wanders one area for a while, then
        // flies on and wanders another. And each time the
        // point jumps, it stays still for 2 seconds (at
        // his word) before setting off along the new
        // figure — while it holds, lisT and the shift
        // timer both wait.
        if (st.lisHoldMs > 0) {
          st.lisHoldMs -= dt;
        } else {
          st.lisT += dt / 1000;
          st.lisShiftMs -= dt;
          if (st.lisShiftMs <= 0) {
            bfPickLisCentre(st);
            st.lisShiftMs = 4000 + Math.random() * 2000;
            st.lisHoldMs = 2000;
          }
        }
        st.tx = Math.max(16, Math.min(224, st.lisCx + st.lisAx * Math.sin(st.lisA * st.lisW * st.lisT + st.lisP1)));
        st.ty = Math.max(8, Math.min(98, st.lisCy + st.lisAy * Math.sin(st.lisB * st.lisW * st.lisT + st.lisP2)));
        bfMove(st, 0.45);
        if (st.phaseMs >= st.wanderMs) {
          // Between charges (at his word) the meander is
          // the wait for the next click: 30 seconds
          // without one and it flies away, charges or
          // not — the wait does not count as a meander
          // stretch of an unclicked visit.
          if (st.awaitingClick) {
            st.awaitingClick = false;
            startLeaveButterfly();
            return;
          }
          st.visits += 1;
          if (st.visits >= st.visitTarget) startLeaveButterfly();
          else startBfWander(st, false);
        }
        return;
      }
      if (st.phase === 'approach') {
        // Its plant was removed mid-flight: pick the
        // nearest remaining flower instead.
        if (st.currentPot && !pots.includes(st.currentPot)) { startBfApproach(st); return; }
        if (bfMove(st, 0.6) < 2.5) {
          // Arrived (within a couple of units): glide the
          // last stretch onto the flower instead of
          // snapping to it (at his word) — the 'settle'
          // phase eases the position, and the up/down
          // shift with it, onto the point.
          st.phase = 'settle';
          st.phaseMs = 0;
          st.settleMs = 260;
          st.settleFromX = st.x;
          st.settleFromY = st.y;
          st.settleFromShift = st.shiftY;
          st.vx = 0;
          st.vy = 0;
        } else if (st.phaseMs > 30000) {
          // The steering never got it there (it should not
          // happen): land at once rather than glide from
          // far away.
          finishBfSettle(st);
        }
        return;
      }
      if (st.phase === 'settle') {
        st.settleMs -= dt;
        const q = 1 - Math.max(0, st.settleMs) / 260;
        const ease = 1 - (1 - q) * (1 - q);
        st.x = st.settleFromX + (st.tx - st.settleFromX) * ease;
        st.y = st.settleFromY + (st.ty - st.settleFromY) * ease;
        st.shiftY = st.settleFromShift * (1 - ease);
        st.el.style.left = `calc(${st.x}px * var(--scale))`;
        st.el.style.top = `calc(${st.y + st.shiftY}px * var(--scale))`;
        if (st.settleMs <= 0) finishBfSettle(st);
        return;
      }
    }

    function startBfWander(st, first) {
      st.phase = 'wander';
      st.phaseMs = 0;
      // The first meander of a visit is a flat 5 seconds;
      // later meanders run 10–15 seconds. It only heads
      // to a flower when clicked (at his word).
      st.wanderMs = first ? 5000 : 10000 + Math.random() * 5000;
      // Set up the meander's Lissajous: a centre, a size,
      // a wave ratio (2:3 and its kin draw the loopy
      // figures), and random phases so no two meanders
      // draw the same ribbon.
      const patterns = [[1, 2], [2, 1], [1, 3], [2, 3], [3, 2], [3, 4]];
      const pat = patterns[Math.floor(Math.random() * patterns.length)];
      st.lisAx = 24 + Math.random() * 20;
      st.lisAy = 12 + Math.random() * 12;
      bfPickLisCentre(st);
      st.lisA = pat[0];
      st.lisB = pat[1];
      st.lisP1 = Math.random() * Math.PI * 2;
      st.lisP2 = Math.random() * Math.PI * 2;
      st.lisW = 0.5 + Math.random() * 0.15;
      st.lisT = 0;
      st.lisShiftMs = 4000 + Math.random() * 2000; // the centre moves on every ~5 seconds
      st.lisHoldMs = 0;
      st.tx = st.lisCx;
      st.ty = st.lisCy;
    }

    // Pick a centre for the meander that keeps the whole
    // figure on the stage, wherever it lands. When there
    // is a current centre, the pick is weighted to land
    // FAR from it (at his word): a handful of candidates
    // are drawn and the farthest one wins, so the point's
    // jumps cross the garden instead of hopping next door.
    function bfPickLisCentre(st) {
      const spanX = 208 - 2 * st.lisAx;
      const spanY = 90 - 2 * st.lisAy;
      const tries = (typeof st.lisCx === 'number') ? 6 : 1;
      let bestX = 0;
      let bestY = 0;
      let bestD = -1;
      for (let i = 0; i < tries; i++) {
        const cx = 16 + st.lisAx + Math.random() * spanX;
        const cy = 8 + st.lisAy + Math.random() * spanY;
        const d = (bestD < 0) ? 0 : Math.hypot(cx - st.lisCx, cy - st.lisCy);
        if (d > bestD) { bestX = cx; bestY = cy; bestD = d; }
      }
      st.lisCx = bestX;
      st.lisCy = bestY;
    }

    function startBfApproach(st) {
      // Clicked (at his word): it flies to a plant — the
      // nearest grown flower to where it is now — and
      // charges there. If every flower has gone since it
      // arrived, it charges where it is rather than
      // leaving the click unpaid.
      st.leaving = false;
      st.el.style.transform = '';
      const cx = st.x + 10;
      const cy = st.y + 8.5;
      // The next flower (at his word): one it has not
      // charged at yet this click, nearest first. When
      // every flower has had a charge — fewer flowers
      // than charges — the pool opens back up, still
      // avoiding the flower it just left when another
      // is there to go to.
      const flowers = beeFlowers();
      let pool = flowers.filter(pot => !st.visitedPots.includes(pot));
      if (!pool.length) pool = flowers;
      if (pool.length > 1 && st.currentPot) pool = pool.filter(pot => pot !== st.currentPot);
      let best = null;
      let bestPt = null;
      let bestD = Infinity;
      for (const pot of pool) {
        const pt = beeHoverPoint(pot);
        if (!pt) continue;
        const d = Math.hypot(pt.x + 8 - cx, pt.y + 8 - cy);
        if (d < bestD) { bestD = d; best = pot; bestPt = pt; }
      }
      st.currentPot = best;
      if (bestPt) {
        // beeHoverPoint centres a 16-unit sprite on the
        // flower; the butterfly's box is 20, so it aims 2
        // further up-left to centre on the same point.
        st.tx = bestPt.x - 2;
        st.ty = bestPt.y - 2;
      } else {
        st.tx = st.x;
        st.ty = st.y;
      }
      st.phase = 'approach';
      st.phaseMs = 0;
    }

    // Land on the flower and rest there: the visit
    // counts, the flower joins the visited list, and the
    // rest timer is rolled.
    function finishBfSettle(st) {
      st.x = st.tx;
      st.y = st.ty;
      st.vx = 0;
      st.vy = 0;
      st.shiftY = 0;
      st.shiftTarget = 0;
      st.el.style.left = `calc(${st.x}px * var(--scale))`;
      st.el.style.top = `calc(${st.y}px * var(--scale))`;
      if (st.currentPot) st.visitedPots.push(st.currentPot);
      st.phase = 'rest';
      st.phaseMs = 0;
      st.hoverPhase = 0;
      st.restMs = 5000; // 5 seconds to charge (at his word)
      // The charging bar appears for the whole charge
      // (at his word): centred on the pot, above the
      // butterfly, and STILL — the butterfly drifts
      // under it while it fills. Its animation lasts
      // exactly the charge; when it ends, the reward
      // follows automatically (see the rest branch).
      if (st.barEl) {
        const pos = st.currentPot ? getPotPos(st.currentPot) : null;
        if (pos) {
          st.barEl.style.left = `calc(${pos.left + 8}px * var(--scale))`;
          st.barEl.style.top = `calc(${st.y - 8}px * var(--scale))`;
        }
        st.barEl.classList.remove('is-on');
        st.barEl.style.animation = 'none';
        void (st.barEl.offsetWidth); // restart the animation from empty
        st.barEl.style.animation = '';
        st.barEl.style.animationDuration = st.restMs + 'ms';
        st.barEl.classList.add('is-on');
      }
    }

    // The collecting animation that follows a finished
    // bar (at his word): a scatter of drop2/drop3 specks
    // fades in around the butterfly and is sucked into
    // it. The butterfly holds still while it happens,
    // and meanders off only when the animation ends
    // (see the drop branch of bfTick).
    function startBfDrop(st) {
      st.phase = 'drop';
      st.phaseMs = 0;
      st.dropMs = 720;
      st.el.style.transform = ''; // it holds still while the drops are sucked in
      st.dropEls = [];
      const cx = st.x + 10; // the butterfly's centre
      const cy = st.y + 8.5;
      for (let i = 0; i < 8; i++) {
        const el = document.createElement('img');
        el.className = 'bf-drop';
        const isTwo = Math.random() < 0.5;
        el.src = isTwo ? 'assets/drop2.png' : 'assets/drop3.png';
        el.alt = '';
        el.setAttribute('aria-hidden', 'true');
        el.style.opacity = '0';
        stageEl.appendChild(el);
        const a = Math.random() * Math.PI * 2;
        const r = 10 + Math.random() * 10;
        st.dropEls.push({
          el,
          // Each sprite is a single speck of ink in its
          // 16x16: drop2's at (7, 8), drop3's at (6, 9).
          ix: isTwo ? 7 : 6,
          iy: isTwo ? 8 : 9,
          sx: cx + Math.cos(a) * r,
          sy: cy + Math.sin(a) * r * 0.7,
          f: 0.65 + Math.random() * 0.35, // each speck lands at its own moment
        });
      }
      positionBfDrop(st);
    }

    function positionBfDrop(st) {
      if (!st.dropEls) return;
      const cx = st.x + 10;
      const cy = st.y + 8.5;
      for (const d of st.dropEls) {
        const q = Math.min(1, st.phaseMs / (st.dropMs * d.f));
        const e = Math.pow(q, 1.6); // speeding up as it is sucked in
        d.el.style.left = `calc(${d.sx + (cx - d.sx) * e - d.ix}px * var(--scale))`;
        d.el.style.top = `calc(${d.sy + (cy - d.sy) * e - d.iy}px * var(--scale))`;
        // Fading in over the first stretch of the flight,
        // then fading back out as it reaches the centre
        // (at his word), gone as it lands.
        d.el.style.opacity = q < 0.3 ? String(q / 0.3) : q > 0.7 ? String((1 - q) / 0.3) : '1';
      }
    }

    function clearBfDrops(st) {
      if (!st.dropEls) return;
      for (const d of st.dropEls) d.el.remove();
      st.dropEls = null;
    }

    // The sparkle burst as the butterfly starts moving
    // again after collecting (at his word): sparkle1 and
    // sparkle2 sprites, scaled by the same x0.5 as the
    // butterfly itself (their 32x32 canvases in 16-unit
    // boxes), scattered around it and twinkling with the
    // same fade-and-drift as the plants' sparkle bursts.
    // The burst stays where it burst — the butterfly
    // flies off through it.
    function spawnBfSparkles(st) {
      const cx = st.x + 10;
      const cy = st.y + 8.5;
      st.sparkEls = [];
      for (let i = 0; i < 6; i++) {
        const s = document.createElement('img');
        s.className = 'bf-sparkle';
        s.src = Math.random() < 0.5 ? 'assets/sparkle1.png' : 'assets/sparkle2.png';
        s.alt = '';
        s.setAttribute('aria-hidden', 'true');
        const a = Math.random() * Math.PI * 2;
        const r = 5 + Math.random() * 8;
        s.style.left = `calc(${(cx + Math.cos(a) * r).toFixed(2)}px * var(--scale))`;
        s.style.top = `calc(${(cy + Math.sin(a) * r * 0.7).toFixed(2)}px * var(--scale))`;
        const da = Math.random() * Math.PI * 2;
        const dd = 2 + Math.random() * 3;
        s.style.setProperty('--dx', `calc(${(Math.cos(da) * dd).toFixed(2)}px * var(--scale))`);
        s.style.setProperty('--dy', `calc(${(Math.sin(da) * dd).toFixed(2)}px * var(--scale))`);
        s.style.animationDelay = (Math.random() * 0.2).toFixed(2) + 's';
        stageEl.appendChild(s);
        st.sparkEls.push(s);
      }
      setTimeout(() => {
        if (st.sparkEls) { for (const s of st.sparkEls) s.remove(); st.sparkEls = null; }
      }, 1700);
    }

    function startLeaveButterfly() {
      const st = butterflyState;
      if (!st || st.leaving) return;
      st.leaving = true;
      st.awaitingClick = false;
      st.phase = 'leave';
      st.phaseMs = 0;
      st.el.style.transform = '';
      st.el.classList.remove('is-resting'); // flying again: the flap resumes
      if (st.barEl) st.barEl.classList.remove('is-on'); // the bar goes away as it leaves
      clearBfDrops(st); // and so do any unfinished drops
      // Out through the nearer edge of the screen. The
      // edge helper aims a 16-wide sprite; the butterfly
      // is 20 wide, so a left exit aims 4 further out.
      st.tx = beePageEdgeX(st.x < 128);
      if (st.x < 128) st.tx -= 4;
      st.ty = st.y - 6;
    }

    function clickButterfly() {
      const st = butterflyState;
      if (!st) return;
      // Between charges (at his word) it flies around
      // waiting: a click then sends it to the next
      // flower. That click is the same visit, so it
      // does not count toward the day's encounters
      // again. Clicks at any other point after the
      // first — flying to a flower, charging,
      // collecting — do nothing.
      if (st.awaitingClick) {
        st.awaitingClick = false;
        st.clickedMs = 410;
        st.el.classList.add('is-clicked');
        st.el.classList.add('is-resting');
        return;
      }
      if (st.rewarded) return;
      // Whenever it is first clicked (at his word) —
      // flying in, meandering, even on its way out — it
      // heads to a plant and charges there, rewards 3
      // drops automatically, then flies around until
      // clicked again for the next flower: 3-4 charges
      // in all, as before. Only the first click counts
      // as the visit's encounter.
      st.rewarded = true;
      st.charges = 0;
      st.chargeTarget = 3 + Math.floor(Math.random() * 2); // 3-4 flowers
      st.visitedPots = [];
      // A clicked encounter counts toward the day's two,
      // like the bee's first click and the worm's click.
      noteEncounterClicked();
      // The bounce and pause, like the worm's: it
      // bounces where it is for a beat, and only when
      // the pause runs out does it set off for the
      // plant — bfTick counts the pause down and calls
      // startBfApproach at the end of it.
      st.clickedMs = 410;
      st.el.classList.add('is-clicked');
      st.el.classList.add('is-resting'); // the flap holds still for the bounce too
    }

    function rewardButterfly() {
      const st = butterflyState;
      if (!st) return;
      const rect = st.el && typeof st.el.getBoundingClientRect === 'function'
        ? st.el.getBoundingClientRect() : null;
      // The finished charge rewards a flat 3 drops
      // (at his word).
      const amount = 3;
      grantButterflyDew(rect && rect.width ? rect : null, amount);
      st.charges += 1;
      st.el.classList.remove('is-resting');
      // It sticks around (at his word): after the last
      // of its 3-4 charges it flies away; before that
      // it flies around waiting for the next click —
      // 30 seconds without one and it leaves anyway
      // (see the wander branch of bfTick).
      if (st.charges >= st.chargeTarget) startLeaveButterfly();
      else {
        st.awaitingClick = true;
        startBfWander(st, false);
        st.wanderMs = 30000;
      }
    }

    // The drops fly to the currency pill like a plant's
    // own drops (see collectDew): each on its own curved
    // path, the tally ticking up by 1 as each one lands,
    // and a sweep settling any that never report, so the
    // gift is always paid in full.
    function grantButterflyDew(fromRect, amount) {
      const pill = document.getElementById('ui-currency');
      const to = pill && pill.getBoundingClientRect ? pill.getBoundingClientRect() : null;
      let granted = 0;
      let settled = false;
      const grantOne = () => {
        if (granted >= amount) return;
        granted += 1;
        addButterflyDew(1);
        updateDewDrops();
        const pillEl = document.getElementById('ui-currency');
        if (pillEl) {
          pillEl.classList.remove('is-pop');
          void pillEl.offsetWidth;
          pillEl.classList.add('is-pop');
        }
      };
      const settle = () => {
        if (settled) return;
        settled = true;
        while (granted < amount) grantOne();
      };
      setTimeout(settle, 1800);
      if (!fromRect || !to || !to.width) { settle(); return; }
      const host = document.body || document.querySelector('.home-screen');
      if (!host) { settle(); return; }
      const pillCx = to.left + to.width / 2;
      const pillCy = to.top + to.height / 2;
      const fromCx = fromRect.left + fromRect.width / 2;
      const fromCy = fromRect.top + fromRect.height / 2;
      for (let i = 0; i < amount; i++) {
        const drop = document.createElement('img');
        drop.src = 'assets/drop1.png';
        drop.className = 'dew-flyer';
        drop.alt = '';
        const jx = (Math.random() - 0.5) * 6;
        const jy = (Math.random() - 0.5) * 6;
        drop.style.left = `${fromRect.left + jx}px`;
        drop.style.top = `${fromRect.top + jy}px`;
        drop.style.width = `${fromRect.width}px`;
        drop.style.height = `${fromRect.height}px`;
        host.appendChild(drop);
        setTimeout(() => { drop.remove(); }, 1700); // sweep, in case a finish never reports
        const dx = pillCx - (fromCx + jx);
        const dy = pillCy - (fromCy + jy);
        const len = Math.hypot(dx, dy) || 1;
        const bow = (Math.random() - 0.5) * 90;
        const mx = dx * (0.4 + Math.random() * 0.2) + (-dy / len) * bow;
        const my = dy * (0.4 + Math.random() * 0.2) + (dx / len) * bow - (20 + Math.random() * 50);
        const qx = 2 * mx - dx / 2;
        const qy = 2 * my - dy / 2;
        const quadAt = (p0, p1, p2, t) => {
          const u = 1 - t;
          return u * u * p0 + 2 * u * t * p1 + t * t * p2;
        };
        const frames = [];
        for (let s = 0; s <= 4; s++) {
          const t = s / 4;
          frames.push({
            transform: `translate(${quadAt(0, qx, dx, t).toFixed(1)}px, ${quadAt(0, qy, dy, t).toFixed(1)}px) scale(${(1 - 0.7 * Math.pow(t, 1.5)).toFixed(2)})`,
          });
        }
        const land = () => { drop.remove(); grantOne(); if (granted >= amount) settle(); };
        if (typeof drop.animate === 'function') {
          const anim = drop.animate(frames, { duration: Math.max(850 + Math.random() * 300, len * 0.7), easing: 'cubic-bezier(.45,.02,.65,.6)', fill: 'forwards' });
          if (anim && anim.finished && typeof anim.finished.then === 'function') {
            anim.finished.then(land).catch(land);
          } else {
            setTimeout(land, 1250);
          }
        } else {
          land();
        }
      }
    }

    // End the visit now: the butterfly flies away. (The
    // harness calls this to stand in for the visit playing
    // out on its own.)
    function leaveButterfly() {
      startLeaveButterfly();
    }

    function finishButterfly() {
      const st = butterflyState;
      if (!st) return;
      butterflyState = null;
      if (st.tickTimer) clearInterval(st.tickTimer);
      st.el.remove();
      if (st.barEl) st.barEl.remove();
      clearBfDrops(st);
      if (st.sparkEls) { for (const s of st.sparkEls) s.remove(); st.sparkEls = null; }
      if (bfPointEl) bfPointEl.style.display = 'none';
    }

    // Dev command 'devshowpoint': a toggle that draws a
    // dot on the point the butterfly is chasing — during
    // the meander, the Lissajous point running ahead of
    // it — so the flight's workings can be watched. The
    // dot sits where the butterfly's centre is heading
    // (its target plus half its 16-unit body).
    let bfPointEl = null;
    let bfShowPoint = false;
    function toggleBfPoint() {
      bfShowPoint = !bfShowPoint;
      if (!bfShowPoint && bfPointEl) bfPointEl.style.display = 'none';
    }
    function updateBfPoint(st) {
      if (!bfShowPoint) return;
      if (!bfPointEl) {
        bfPointEl = document.createElement('div');
        bfPointEl.className = 'bf-point';
        stageEl.appendChild(bfPointEl);
      }
      bfPointEl.style.display = 'block';
      bfPointEl.style.left = `calc(${st.tx + 8.5}px * var(--scale))`;
      bfPointEl.style.top = `calc(${st.ty + 8.5}px * var(--scale))`;
    }

    // Dev command 'devshowhitbox': a toggle that outlines
    // every item's hitbox in red, refreshed while on so
    // dragging shows the box moving with the item.
    let hitboxEls = [];
    let hitboxTimer = null;
    // Every item's hitbox(es) in stage units, with the
    // element each belongs to — shared by devshowhitbox
    // (the red outlines) and devshowlayer (the layer
    // number at each item's top right).
    function itemInkBoxes() {
      const boxes = [];
      const box = (el, left, top, w, h) => boxes.push({ el, left, top, w, h });
      const shelf = (list, getPos, ink) => {
        for (const el of list) {
          const p = getPos(el);
          const dy = effectiveStackDy(el);
          box(el, p.left + ink.x, SLOT_ROW_TOP[p.row] + dy + ink.y, ink.w, ink.h);
        }
      };
      for (const pot of pots) {
        const p = getPotPos(pot);
        const ink = potInkBox(pot);
        const dy = effectiveStackDy(pot);
        box(pot, p.left + ink.left, SLOT_ROW_TOP[p.row] + dy + ink.top, ink.w, ink.h);
      }
      for (const bin of bins) {
        const p = getBinPos(bin);
        const ink = binInkBox(bin);
        const dy = effectiveStackDy(bin);
        box(bin, p.left + ink.left, SLOT_ROW_TOP[p.row] - 16 + dy + ink.top, ink.w, ink.h);
      }
      shelf(cans, getCanPos, CAN_INK);
      shelf(clocks, getClockPos, CLOCK_INK);
      shelf(candles, getCandlePos, CANDLE_INK);
      shelf(shortCandles, getShortCandlePos, SHORT_CANDLE_INK);
      for (const sh of shelfs) {
        const p = getShelfPos(sh);
        const dy = effectiveStackDy(sh);
        const top = SLOT_ROW_TOP[p.row] + dy + 32 - shelfH(sh);
        const dw = shelfW(sh) - shelfBaseW(sh); // centre-slice growth
        const legH = shelfLegH(sh);
        // Board plus the leg-to-leg area beneath it —
        // the hollow between the legs is hitbox too
        // (his word).
        if (sh.dataset.shelfVariant === '2') {
          box(sh, p.left + 14, top + 18, 20 + dw, 3); // board
          box(sh, p.left + 17, top + 21, 14 + dw, legH); // legs + hollow
        } else {
          box(sh, p.left + 10, top + 26, 28 + dw, 3); // board
          box(sh, p.left + 13, top + 29, 22 + dw, legH); // legs + hollow
        }
      }
      for (const lamp of lamps) {
        const p = getLampPos(lamp);
        const dy = effectiveStackDy(lamp);
        const inkX = lamp.dataset.facing === 'right' ? 11 : LAMP_INK.x;
        box(lamp, p.left + inkX, SLOT_ROW_TOP[p.row] + dy + LAMP_INK.y, LAMP_INK.w, LAMP_INK.h);
      }
      for (const d of driedFlowers) {
        const p = getDriedFlowersPos(d);
        box(d, p.left + DRIED_FLOWERS_INK.x, p.top + DRIED_FLOWERS_INK.y, DRIED_FLOWERS_INK.w, DRIED_FLOWERS_INK.h);
      }
      for (const banner of banners) {
        const p = getBannerPos(banner);
        box(banner, p.left + BANNER_INK.x, p.top + BANNER_INK.y, BANNER_INK.w, BANNER_INK.h);
      }
      for (const hanging of hangings) {
        const p = getHangingPos(hanging);
        box(hanging, p.left + HANGING_INK.x, p.top + HANGING_INK.y, HANGING_INK.w, HANGING_INK.h);
      }
      return boxes;
    }
    function drawHitboxes() {
      hitboxEls.forEach(el => el.remove());
      hitboxEls = [];
      for (const b of itemInkBoxes()) {
        const el = document.createElement('div');
        el.className = 'dev-hitbox';
        el.style.left = `calc(${b.left}px * var(--scale))`;
        el.style.top = `calc(${b.top}px * var(--scale))`;
        el.style.width = `calc(${b.w}px * var(--scale))`;
        el.style.height = `calc(${b.h}px * var(--scale))`;
        stageEl.appendChild(el);
        hitboxEls.push(el);
      }
    }

    // Dev command 'devshowlayer': a toggle that puts
    // each item's layer (its z-index) as a number at
    // the top right of its hitbox, refreshed while on
    // so dragging and restacking show the number
    // moving and changing with the item.
    let layerEls = [];
    let layerTimer = null;
    function drawLayers() {
      layerEls.forEach(el => el.remove());
      layerEls = [];
      const labelled = new Set();
      for (const b of itemInkBoxes()) {
        if (labelled.has(b.el)) continue; // a shelf's two boxes share one label
        labelled.add(b.el);
        const el = document.createElement('div');
        el.className = 'dev-layer';
        el.textContent = getComputedStyle(b.el).zIndex;
        el.style.left = `calc(${b.left + b.w}px * var(--scale))`;
        el.style.top = `calc(${b.top}px * var(--scale))`;
        stageEl.appendChild(el);
        layerEls.push(el);
      }
    }
    function toggleLayers() {
      if (layerTimer) {
        clearInterval(layerTimer);
        layerTimer = null;
        layerEls.forEach(el => el.remove());
        layerEls = [];
        return;
      }
      drawLayers();
      layerTimer = setInterval(drawLayers, 100);
    }
    function toggleHitboxes() {
      if (hitboxTimer) {
        clearInterval(hitboxTimer);
        hitboxTimer = null;
        hitboxEls.forEach(el => el.remove());
        hitboxEls = [];
        return;
      }
      drawHitboxes();
      hitboxTimer = setInterval(drawHitboxes, 100);
    }

    // Dev command 'devbtter': a butterfly visit on demand,
    // ignoring the bee-time window and its once-per-window
    // stamp.
    function forceButterflyVisit() {
      if (butterflyState) return;
      const flowers = beeFlowers();
      if (flowers.length) startButterfly(flowers);
    }

    // ---------- The worm ----------
    // A second rare visitor on the bee's own schedule: in
    // a bee time, if the
    // garden has a bud the worm could help, a worm appears
    // at one of the four shelf edges, playing worm-entry
    // (it unrolls from a dot, standing still), then crawls
    // along that shelf with worm.png. Its crawl strip and
    // its movement are driven together: it only moves on
    // frames 18-21 (counting from 1) — the straightening
    // at the end of the arch, plus the first frame after
    // the loop wraps. Clicking it sends it crawling to the
    // nearest eligible bud — worm-jump carries it from the
    // bottom shelf up to the top, worm-drop from the top
    // down to the bottom — and on arrival it raises the
    // bud's growth counter by 1 and plays worm-entry
    // backwards in front of the pot as it leaves. Eligible
    // means a living bud at least two waterings from
    // growing, so the worm never grows a plant itself.
    const WORM_FRAME_MS = 80;
    // The worm's strips: 16-wide frames throughout; the
    // crawl and entry frames are 16 tall, the jump and
    // drop frames 32 (the worm rears up and sags down
    // inside them). Frame counts measured from his files:
    // entry 13 (a dot unrolling into the worm), jump 49
    // (the worm stretching up tall), drop 3 (it sags,
    // then falls).
    const WORM_STRIPS = {
      entry: { file: 'worm-entry.png', frames: 13, h: 16 },
      crawl: { file: 'worm.png', frames: 20, h: 16 },
      jump: { file: 'worm-jump.png', frames: 49, h: 32 },
      drop: { file: 'worm-drop.png', frames: 3, h: 32 },
    };
    let wormState = null; // { el, frameEl, x, y, row, dir, frame, timer, phase, target, targetX, targetRow, travelDir, halfX, leapFrom, leapTo, leapTick, delivered }

    function wormEligiblePlants() {
      // A living bud or semi-grown plant at least two
      // waterings from its next stage, so the worm's +1 never
      // grows a plant a stage by itself.
      return pots.filter(pot => {
        if (!pot.classList.contains('has-plant')) return false;
        if (pot.dataset.decor === 'true') return false;
        if (getMissedOpportunitiesCount(pot) >= 2) return false;
        const boundary = nextStageBoundary(pot);
        if (boundary === null) return false; // grown
        return (boundary - (parseInt(pot.dataset.waterCount || '0', 10) || 0)) >= 2;
      });
    }

    // The eligible bud nearest to a stage point, if any.
    function wormTargetFor(wx, wy) {
      let best = null;
      let bestDist = Infinity;
      for (const pot of wormEligiblePlants()) {
        const box = plantInkBox(pot);
        const pos = getPotPos(pot);
        if (!box || !pos) continue;
        const cx = pos.left + box.left + box.w / 2;
        const cy = SLOT_ROW_TOP[pos.row] + effectiveStackDy(pot) + box.top + box.h / 2;
        const d = Math.hypot(cx - wx, cy - wy);
        if (d < bestDist) { bestDist = d; best = pot; }
      }
      return best;
    }

    // The worm box's top for a shelf row: the shelf's
    // surface is the row's pot bottom (row top + 32), and
    // the worm's ink floats 6 units above its frames'
    // bottom edge, so the box sits 6 units lower than the
    // ink's ground line — top = ground - 16 + 6.
    function wormGroundTop(row) {
      return SLOT_ROW_TOP[row] + 32 - 10;
    }

    // The shelf's two ends, as the worm's box-left. The
    // worm appears AT an edge (at his word — it used to
    // start off-stage, too far out), and the ends sit 10
    // units in from the pots' own limits (at his word):
    // left 47, right 189 (the box ending at 205).
    const WORM_EDGE_LEFT = 47;
    const WORM_EDGE_RIGHT = 189;

    // The entry strip's dot — the roll-up's first frame
    // and the exit's last visible mark — is a single
    // pixel at x 3, so its centre in the 16-wide frame
    // is 3.5 (measured). Mirrored, it sits at 12.5.
    const WORM_DOT_CENTRE = 3.5;

    // Point the worm's frame window at one of its strips,
    // first frame showing. A tall strip (jump/drop) rides
    // 16 units higher than the crawl box: its ink floats
    // the same 6 units above its own bottom edge, and that
    // bottom sits where the crawl box's bottom sits.
    function wormSetStrip(st, key) {
      const strip = WORM_STRIPS[key];
      st.strip = key;
      st.frame = 0;
      st.frameEl.style.backgroundImage = `url("assets/${strip.file}")`;
      st.frameEl.style.backgroundSize = `calc(${strip.frames * 16}px * var(--scale)) calc(${strip.h}px * var(--scale))`;
      st.frameEl.style.height = `calc(${strip.h}px * var(--scale))`;
      st.y = wormGroundTop(st.row) - (strip.h - 16);
      st.el.style.top = `calc(${st.y}px * var(--scale))`;
      wormShowFrame(st);
    }

    function wormShowFrame(st) {
      st.frameEl.style.backgroundPosition = `calc(${-st.frame * 16}px * var(--scale)) 0`;
    }

    function startWorm(row, fromLeft) {
      if (wormState) return;
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'worm';
      el.setAttribute('aria-label', 'A worm — click it');
      const frameEl = document.createElement('div');
      frameEl.className = 'worm-frame';
      el.appendChild(frameEl);
      // The entry plays 10 units in from the edge it
      // appears on (at his word), and the crawl starts
      // from there.
      const x = fromLeft ? WORM_EDGE_LEFT + 10 : WORM_EDGE_RIGHT - 10;
      el.style.left = `calc(${x}px * var(--scale))`;
      stageEl.appendChild(el);
      const st = {
        el, frameEl, x, y: 0, row,
        dir: fromLeft ? 1 : -1,
        frame: 0, timer: null, phase: 'entry',
        target: null, targetX: 0, targetRow: row, travelDir: 0, halfX: 0,
        leapFrom: 0, leapTo: 0, leapTick: 0, delivered: false,
      };
      wormState = st;
      frameEl.style.scale = st.dir > 0 ? '1 1' : '-1 1';
      wormSetStrip(st, 'entry');
      el.addEventListener('click', (e) => {
        e.stopPropagation();
        wormClicked();
      });
      wormSetTickRate(st, 1);
    }

    // One tick of the worm's clock (80ms): every phase of
    // the visit steps from here.
    function wormTick(st) {
      if (wormState !== st) {
        if (st.timer) clearInterval(st.timer);
        return;
      }
      if (st.phase === 'entry') wormEntryTick(st);
      else if (st.phase === 'crawl') wormCrawlTick(st);
      else if (st.phase === 'travel') wormTravelTick(st);
      else if (st.phase === 'jump') wormJumpTick(st);
      else if (st.phase === 'drop') wormDropTick(st);
      else if (st.phase === 'exit') wormExitTick(st);
    }

    // The entry strip plays through once, the worm
    // standing still where it appeared; then the crawl
    // takes over.
    function wormEntryTick(st) {
      if (st.frame >= WORM_STRIPS.entry.frames - 1) {
        wormSetStrip(st, 'crawl');
        st.phase = 'crawl';
        return;
      }
      st.frame += 1;
      wormShowFrame(st);
    }

    // The free crawl: show the frame, move if it is one of
    // the moving frames (18-21 counting from 1: indexes
    // 17-19 and 0 here), then advance. Reaching the
    // opposite edge ends the visit with nothing delivered —
    // the worm plays its exit animation there (at his
    // word) and is gone.
    function wormCrawlTick(st) {
      wormShowFrame(st);
      if (st.frame >= 17 || st.frame === 0) {
        st.x += st.dir;
        st.el.style.left = `calc(${st.x}px * var(--scale))`;
        if ((st.dir > 0 && st.x >= WORM_EDGE_RIGHT) || (st.dir < 0 && st.x <= WORM_EDGE_LEFT)) {
          wormBeginExit(st);
          return;
        }
      }
      st.frame = (st.frame + 1) % WORM_STRIPS.crawl.frames;
    }

    // Travelling to the clicked pot: the same crawl, aimed
    // at the pot. On the wrong shelf it crawls HALFWAY
    // horizontally first (at his word), then jumps or
    // drops where it stands, then crawls the rest of the
    // way along the pot's shelf.
    function wormTravelTick(st) {
      if (st.row !== st.targetRow) {
        if (st.x === st.halfX) {
          wormBeginLeap(st);
          return;
        }
        wormTravelCrawl(st, st.halfX);
        return;
      }
      if (st.x === st.targetX) {
        wormArrive(st);
        return;
      }
      wormTravelCrawl(st, st.targetX);
    }

    // One crawl tick toward a goal x, moving only on the
    // moving frames and landing exactly on the goal.
    function wormTravelCrawl(st, goalX) {
      wormShowFrame(st);
      if (st.frame >= 17 || st.frame === 0) {
        const dir = goalX > st.x ? 1 : -1;
        st.x += dir;
        if ((dir > 0 && st.x > goalX) || (dir < 0 && st.x < goalX)) st.x = goalX;
        st.el.style.left = `calc(${st.x}px * var(--scale))`;
      }
      st.frame = (st.frame + 1) % WORM_STRIPS.crawl.frames;
    }

    function wormBeginLeap(st) {
      const up = st.targetRow === 'top';
      st.phase = up ? 'jump' : 'drop';
      wormSetStrip(st, st.phase);
      st.leapFrom = st.y;
      st.leapTo = wormGroundTop(st.targetRow) - (WORM_STRIPS[st.phase].h - 16);
      st.leapTick = 0;
      wormSetTickRate(st, 1); // leaps play at 1x, not the trip's 2x
    }

    // The jump plays in two parts (at his word): the whole
    // strip runs with the worm standing still — it rears
    // up in place — then the final frame holds while the
    // worm rises to the shelf above. The rise itself runs
    // at 2x (at his word); only the strip plays at 1x.
    function wormJumpTick(st) {
      const strip = WORM_STRIPS.jump;
      if (st.leapTick < strip.frames - 1) {
        st.leapTick += 1;
        st.frame = st.leapTick;
        wormShowFrame(st);
        return;
      }
      st.leapTick += 1;
      if (st.leapTick === strip.frames) wormSetTickRate(st, 2);
      const riseTicks = 20;
      const t = Math.min(1, (st.leapTick - (strip.frames - 1)) / riseTicks);
      st.y = Math.round(st.leapFrom + (st.leapTo - st.leapFrom) * t);
      st.el.style.top = `calc(${st.y}px * var(--scale))`;
      if (t >= 1) {
        st.row = st.targetRow;
        wormSetStrip(st, 'crawl');
        st.phase = 'travel';
        wormSetTickRate(st, 2); // back to the trip's 2x for the crawl
      }
    }

    // The drop plays in two parts (at his word), like the
    // jump: its 3-frame strip runs once with the worm
    // standing still — it sags, then lets go — then the
    // final frame holds while the worm falls to the shelf
    // below. The whole drop takes about 1.5 seconds at
    // 1x (at his word): 2 strip ticks + a 17-tick fall.
    function wormDropTick(st) {
      const strip = WORM_STRIPS.drop;
      if (st.leapTick < strip.frames - 1) {
        st.leapTick += 1;
        st.frame = st.leapTick;
        wormShowFrame(st);
        return;
      }
      st.leapTick += 1;
      const fallTicks = 17;
      const t = Math.min(1, (st.leapTick - (strip.frames - 1)) / fallTicks);
      st.y = Math.round(st.leapFrom + (st.leapTo - st.leapFrom) * t);
      st.el.style.top = `calc(${st.y}px * var(--scale))`;
      if (t >= 1) {
        st.row = st.targetRow;
        wormSetStrip(st, 'crawl');
        st.phase = 'travel';
        wormSetTickRate(st, 2); // back to the trip's 2x for the crawl
      }
    }

    // Arrival in front of the pot: the growth counter
    // rises by 1, and the worm plays its entry backwards
    // as it leaves.
    function wormArrive(st) {
      const pot = st.target;
      if (pot && pot.classList.contains('has-plant') && pot.dataset.stage !== 'grown'
        && pot.dataset.decor !== 'true'
        && getMissedOpportunitiesCount(pot) < 2) {
        pot.dataset.waterCount = String((parseInt(pot.dataset.waterCount || '0', 10) || 0) + 1);
        // The bud wears the worm's mark in its popup until
        // it grows (see openPlantDetailsModal) — one worm
        // per visit, so the mark is a count.
        pot.dataset.wormBoost = String((pot.dataset.wormBoost === 'true' ? 1 : parseInt(pot.dataset.wormBoost || '0', 10) || 0) + 1);
        st.delivered = true;
        playSparkleAnimation(pot);
        renderGrowHint(pot);
        saveGarden();
      }
      wormBeginExit(st);
    }

    // The exit: the entry strip played backwards, flipped
    // against the way the worm was heading (at his word),
    // so it rolls up toward the side it was heading, at
    // the usual pace. A worm that delivers in front of a
    // pot leaves this way, and so does one that crawls
    // the whole shelf without being clicked.
    function wormBeginExit(st) {
      st.frameEl.style.scale = st.frameEl.style.scale === '-1 1' ? '1 1' : '-1 1';
      wormSetTickRate(st, 1);
      wormSetStrip(st, 'entry');
      st.frame = WORM_STRIPS.entry.frames - 1;
      wormShowFrame(st);
      st.phase = 'exit';
    }

    function wormExitTick(st) {
      if (st.frame <= 0) {
        endWorm();
        return;
      }
      st.frame -= 1;
      wormShowFrame(st);
    }

    function endWorm() {
      const st = wormState;
      if (!st) return;
      wormState = null;
      if (st.timer) clearInterval(st.timer);
      st.el.remove();
    }

    function wormClicked() {
      const st = wormState;
      if (!st || st.phase !== 'crawl') return;
      const target = wormTargetFor(st.x + 8, st.y + 8);
      if (!target) return; // nothing eligible: it crawls on
      const pos = getPotPos(target);
      if (!pos) return;
      st.target = target;
      st.targetRow = pos.row;
      // Face the pot. The exit (set up in wormArrive)
      // flips against this facing.
      const dirToPot = Math.sign(pos.left + 16 - (st.x + 8));
      if (dirToPot !== 0) {
        st.frameEl.style.scale = dirToPot > 0 ? '1 1' : '-1 1';
      }
      // Aim the trip's end so the exit's VISIBLE point —
      // the dot the worm rolls up into — lands on the
      // pot's centre (at his word): the dot sits at
      // WORM_DOT_CENTRE in its frame, or mirrored to
      // 12.5 when the exit runs flipped, which it does
      // whenever the worm travelled facing right.
      const exitMirrored = st.frameEl.style.scale !== '-1 1';
      const dotCentre = exitMirrored ? 16 - WORM_DOT_CENTRE : WORM_DOT_CENTRE;
      st.targetX = pos.left + 16 - dotCentre;
      st.halfX = Math.round((st.x + st.targetX) / 2);
      st.travelDir = Math.sign(st.targetX - st.x);
      // The click counts as one of the day's two clicked
      // encounters.
      noteEncounterClicked();
      // A beat before it sets off (at his word): it
      // pauses and bounces like the currency pill — the
      // bounce runs 60ms delay + 350ms pop — then the
      // trip at 2x speed (wormBeginTravel).
      st.phase = 'clicked';
      st.el.classList.add('is-clicked');
      setTimeout(() => { if (wormState === st) wormBeginTravel(st); }, 410);
    }

    // The worm's clock: the tick at a given rate (1 = the
    // usual 80ms). Only the horizontal legs of a trip run
    // fast — the jump and drop animations keep 1x (at his
    // word), so the rate drops back for a leap and returns
    // for the crawl after it.
    function wormSetTickRate(st, rate) {
      if (st.timer) clearInterval(st.timer);
      st.timer = setInterval(() => wormTick(st), WORM_FRAME_MS / rate);
    }

    function wormBeginTravel(st) {
      if (wormState !== st || st.phase !== 'clicked') return;
      st.el.classList.remove('is-clicked');
      st.phase = 'travel';
      wormSetTickRate(st, 2);
    }

    // Opening the site during a bee time brings ONE random
    // encounter (at his word): the bee and the worm share
    // a single once-per-window stamp, and whichever of
    // them can happen — the bee needs a grown flower, the
    // worm an eligible bud — is picked at random. A window
    // where neither can happen is not used up, and once
    // one has appeared the other cannot follow it in the
    // same window.
    const ENCOUNTER_STAMP_KEY = 'hg.encounter.v1';
    // The day's clicked encounters, as 'game-day:count':
    // once he has clicked two encounters in a day, no
    // more can happen that day (at his word). An encounter
    // that appears but is never clicked does not count.
    const ENCOUNTER_CLICKS_KEY = 'hg.encounterClicks.v1';
    // In-memory mirrors of both stamps: lsSet silently
    // no-ops when storage is unavailable (private mode,
    // quota), and without these the 15-second check would
    // respawn a visitor in the same window once the first
    // one leaves — two bees back to back in one tab.
    let lastEncounterWindow = null;
    let encounterClicksMemory = null; // { day, count }
    function encounterClicksToday() {
      const today = getLocalDateStr(getGameDate());
      const raw = lsGet(ENCOUNTER_CLICKS_KEY);
      let stored = 0;
      if (typeof raw === 'string') {
        const parts = raw.split(':');
        if (parts[0] === today) stored = parseInt(parts[1], 10) || 0;
      }
      const remembered = encounterClicksMemory && encounterClicksMemory.day === today
        ? encounterClicksMemory.count : 0;
      return Math.max(stored, remembered);
    }
    function noteEncounterClicked() {
      const today = getLocalDateStr(getGameDate());
      const count = encounterClicksToday() + 1;
      encounterClicksMemory = { day: today, count };
      lsSet(ENCOUNTER_CLICKS_KEY, today + ':' + count);
    }
    function maybeShowEncounterAt(nowMs) {
      if (beeState || wormState || butterflyState) return;
      // Not while a popup covers the shelf (his word): the
      // window is only spent once the visitor can actually
      // be seen. The 15-second check retries, so closing
      // the popup inside the window still gets the visit.
      if (shopModal.classList.contains('is-open') || modal.classList.contains('is-open') ||
          pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') ||
          binPage.classList.contains('is-open') || (dewModal && dewModal.classList.contains('is-open')) ||
          (document.getElementById('clock-notify-modal')?.classList.contains('is-open')) ||
          (document.getElementById('signin-modal')?.classList.contains('is-open'))) return;
      if (!isBeeTimeAt(nowMs)) return;
      const idx = beeWindowIndexAt(nowMs);
      if (lastEncounterWindow === idx || lsGet(ENCOUNTER_STAMP_KEY) === idx) return;
      if (encounterClicksToday() >= 2) return;
      const options = [];
      const flowers = beeFlowers();
      if (flowers.length) options.push('bee');
      if (wormEligiblePlants().length) options.push('worm');
      if (flowers.length) options.push('butterfly');
      if (!options.length) return;
      const pick = options[Math.floor(Math.random() * options.length)];
      lastEncounterWindow = idx;
      lsSet(ENCOUNTER_STAMP_KEY, idx);
      if (pick === 'bee') startBee(flowers);
      else if (pick === 'butterfly') startButterfly(flowers);
      else startWorm(Math.random() < 0.5 ? 'top' : 'bottom', Math.random() < 0.5);
    }

    function maybeShowEncounter() {
      maybeShowEncounterAt(Date.now());
    }

    // Watch for a bee time arriving while the site sits
    // open (at his word): the check runs every 15 seconds
    // and again whenever the tab comes back into view, so
    // an already-open tab gets its encounter when the
    // window comes around — not only on a fresh load. A
    // hidden tab is skipped, so a visit never plays out
    // unseen behind another tab.
    setInterval(() => {
      if (document.visibilityState === 'visible') maybeShowEncounter();
    }, 15000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') maybeShowEncounter();
    });

    // Dev commands 'devwru' / 'devwrd': a worm visit on
    // demand, spawning up on the top shelf or down on the
    // bottom shelf (at his word), at a random side. They
    // replaced the single 'devwr'. 'devwrm' is the same
    // visit at a fully random location: random shelf,
    // random side (his word).
    function forceWormVisit(row) {
      if (wormState) return;
      if (wormEligiblePlants().length) {
        startWorm(row, Math.random() < 0.5);
      }
    }

    function serializeGarden() {
      const entries = pots.map(pot => {
        const pos = getPotPos(pot);
        const entry = {
          left: pos.left,
          row: pos.row,
          homeLeft: pot.dataset.homeLeft !== undefined ? pot.dataset.homeLeft : String(pos.left),
          homeRow: pot.dataset.homeRow || pos.row,
          potType: pot.dataset.potType || null,
          plant: null,
        };
        if (pot.dataset.decor === 'true') entry.decor = true;
        Object.assign(entry, stackEntryFields(pot));
        if (pot.classList.contains('has-plant')) {
          const plant = {};
          PLANT_DATA_KEYS.forEach(k => { if (pot.dataset[k] !== undefined) plant[k] = pot.dataset[k]; });
          entry.plant = plant;
        }
        return entry;
      });
      // Bins ride along in the same bundle, after the pots, so a
      // saved garden (and the live sync) carries them too. The
      // bundle must never carry an undefined value: the cloud
      // database refuses a write that has one, whole garden and
      // all — so the example mark is only added when it is set.
      for (const bin of bins) {
        const f = getBinFlower(bin);
        let flower = null;
        if (f) {
          flower = { name: f.name, type: f.type, created: f.created, petalsLeft: f.petalsLeft, petalsDay: f.petalsDay || '', drops: f.drops };
          if (f.example) flower.example = true;
        }
        entries.push({
          bin: true,
          left: Number(bin.dataset.binLeft),
          row: bin.dataset.binRow,
          flower,
          ...stackEntryFields(bin),
        });
      }
      // Watering cans ride along too, after the bins: each
      // one is a shelf item with a spot of its own.
      for (const can of cans) {
        entries.push({
          can: true,
          left: Number(can.dataset.canLeft),
          row: can.dataset.canRow,
          ...stackEntryFields(can),
        });
      }
      // Clocks ride along the same way, after the cans.
      for (const clock of clocks) {
        entries.push({
          clock: true,
          left: Number(clock.dataset.clockLeft),
          row: clock.dataset.clockRow,
          alarms: clockAlarms(clock),
          ...stackEntryFields(clock),
        });
      }
      // And candles, after the clocks.
      for (const candle of candles) {
        entries.push({
          candle: true,
          left: Number(candle.dataset.candleLeft),
          row: candle.dataset.candleRow,
          ...stackEntryFields(candle),
        });
      }
      // And short candles, after the candles.
      for (const shortCandle of shortCandles) {
        entries.push({
          shortCandle: true,
          left: Number(shortCandle.dataset.shortCandleLeft),
          row: shortCandle.dataset.shortCandleRow,
          ...stackEntryFields(shortCandle),
        });
      }
      // And lamps, after the short candles.
      for (const lamp of lamps) {
        entries.push({
          lamp: true,
          left: Number(lamp.dataset.lampLeft),
          row: lamp.dataset.lampRow,
          ...stackEntryFields(lamp),
          ...(lamp.dataset.facing === 'right' ? { facing: 'right' } : {}),
        });
      }
      // And shelves, after the lamps. shelfZ is the
      // recency rank (last moved/resized/placed shelf
      // highest, so it paints in front of the others).
      const shelfZRank = new Map([...shelfs]
        .sort((a, b) => shelfZ(a) - shelfZ(b))
        .map((shelf, i) => [shelf, i + 1]));
      for (const shelf of shelfs) {
        entries.push({
          shelf: true,
          left: Number(shelf.dataset.shelfLeft),
          row: shelf.dataset.shelfRow,
          shelfZ: shelfZRank.get(shelf),
          ...stackEntryFields(shelf),
          ...(shelf.dataset.shelfVariant === '2' ? { variant: 2 } : {}),
          ...(shelfW(shelf) !== shelfBaseW(shelf) ? { shelfW: shelfW(shelf) } : {}),
          ...(shelfH(shelf) !== 32 ? { shelfH: shelfH(shelf) } : {}),
        });
      }
      // And dried flowers, after the shelves.
      for (const d of driedFlowers) {
        entries.push({
          driedFlowers: true,
          left: Number(d.dataset.driedFlowersLeft),
          top: Number(d.dataset.driedFlowersTop),
        });
      }
      // And banners, after the dried flowers.
      for (const banner of banners) {
        entries.push({
          banner: true,
          left: Number(banner.dataset.bannerLeft),
          top: Number(banner.dataset.bannerTop),
        });
      }
      // And hanging plants, after the banners.
      for (const hanging of hangings) {
        entries.push({
          hanging: true,
          left: Number(hanging.dataset.hangingLeft),
          top: Number(hanging.dataset.hangingTop),
        });
      }
      // The butterfly's gift for today rides along as its
      // own entry, so the dew count is the same on every
      // device on the account.
      entries.push({ starterDewDay });
      entries.push({ dewCarried: { amount: dewCarried, day: dewCarriedDay } });
      const bfDew = butterflyDewToday();
      if (bfDew > 0) entries.push({ butterflyDew: { day: getLocalDateStr(getGameDate()), amount: bfDew } });
      // So does today's shop spending, for the same reason.
      const spent = dewSpentToday();
      if (spent > 0) entries.push({ dewSpent: { day: getLocalDateStr(getGameDate()), amount: spent } });
      // And today's deletion refunds.
      const refunded = dewRefundToday();
      if (refunded > 0) entries.push({ dewRefund: { day: getLocalDateStr(getGameDate()), amount: refunded } });
      return entries;
    }

    // A canonical print of a garden bundle (object keys sorted),
    // so two copies of the same garden compare equal however
    // the database ordered the fields. Used to tell another
    // device's changes apart from the echo of our own saves.
    const bundleJson = (b) => JSON.stringify(b, (k, v) => {
      if (v && typeof v === 'object' && !Array.isArray(v)) {
        return Object.keys(v).sort().reduce((o, key) => { o[key] = v[key]; return o; }, {});
      }
      return v;
    });
    let lastSavedBundleJson = '';

    function saveGarden() {
      if (restoringGarden) return;
      if (exampleGardenOn) return; // devseeexample is view-only
      refreshMarqueeSelectionVisual();
      const bundle = serializeGarden();
      // The last garden on this shelf is kept in the browser
      // whoever it belongs to (even a signed-out one), so the
      // next visit opens with it.
      lsSet(LAST_GARDEN_KEY, { email: signedInEmail || null, bundle });
      if (!signedInEmail) return;
      lastSavedBundleJson = bundleJson(bundle);
      lsSet(GARDEN_KEY_PREFIX + signedInEmail, bundle);
      // The same bundle goes to the account's cloud row, so the
      // garden follows the account to any device.
      if (window.hgCloud && window.hgCloud.save) {
        try { window.hgCloud.save(bundle); } catch (e) { }
      }
    }

    // Apply a saved pot style: the same end state the Add Plant
    // COMMIT produces (sprite, size classes, paint order).
    function applyPotType(pot, id) {
      const potData = potOptions.find(p => p.id === id);
      if (!potData) return;
      pot.dataset.potType = potData.id;
      updatePotZOrder(pot);
      pot.style.backgroundImage = `url("${potData.src}")`;
      pot.classList.remove('pot--white', 'pot--blue', 'pot--yellow', 'pot--white-smallest', 'pot--orange', 'pot--grey', 'pot--orange-smaller', 'pot--white-smaller', 'pot--blue-smaller', 'pot--yellow-smaller', 'pot--grey-smaller', 'pot--orange-smallest', 'pot--yellow-smallest', 'pot--blue-smallest', 'pot--grey-smallest');
      if (potData.id === 'white') pot.classList.add('pot--white');
      if (potData.id === 'blue') pot.classList.add('pot--blue');
      if (potData.id === 'yellow') pot.classList.add('pot--yellow');
      if (potData.id === 'white-smallest') pot.classList.add('pot--white-smallest');
      if (potData.id === 'orange') pot.classList.add('pot--orange');
      if (potData.id === 'grey') pot.classList.add('pot--grey');
      if (potData.id === 'orange-smaller') pot.classList.add('pot--orange-smaller');
      if (potData.id === 'white-smaller') pot.classList.add('pot--white-smaller');
      if (potData.id === 'blue-smaller') pot.classList.add('pot--blue-smaller');
      if (potData.id === 'yellow-smaller') pot.classList.add('pot--yellow-smaller');
      if (potData.id === 'grey-smaller') pot.classList.add('pot--grey-smaller');
      if (potData.id === 'orange-smallest') pot.classList.add('pot--orange-smallest');
      if (potData.id === 'yellow-smallest') pot.classList.add('pot--yellow-smallest');
      if (potData.id === 'blue-smallest') pot.classList.add('pot--blue-smallest');
      if (potData.id === 'grey-smallest') pot.classList.add('pot--grey-smallest');
    }

    // Rebuild a saved garden (see serializeGarden). The first saved
    // pot reuses the pot already on the shelf; extra pots come from
    // the add-a-pot code, then everything is put back in place.
    function restoreGarden(entries) {
      // An empty bundle is a real saved garden — a shelf with
      // nothing on it — and restores to an empty shelf. Only a
      // non-bundle (no saved garden at all) is turned away.
      if (!Array.isArray(entries)) return;
      clearMarqueeSelection(); // the shelf is rebuilt below
      // The bundle is the pot entries followed by any bin entries.
      const binEntries = entries.filter(e => e && e.bin);
      const canEntries = entries.filter(e => e && e.can);
      const clockEntries = entries.filter(e => e && e.clock);
      const candleEntries = entries.filter(e => e && e.candle);
      const shortCandleEntries = entries.filter(e => e && e.shortCandle);
      const lampEntries = entries.filter(e => e && e.lamp);
      const shelfEntries = entries.filter(e => e && e.shelf);
      const bannerEntries = entries.filter(e => e && e.banner);
      const hangingEntries = entries.filter(e => e && e.hanging);
      const driedFlowersEntries = entries.filter(e => e && e.driedFlowers);
      // (e.sandTimer: the sand timer was removed from the
      // shop for now — a saved one is dropped, not
      // restored as a pot.)
      // The starter dew day rides in the bundle. A bundle
      // saved before it existed has no entry: a garden
      // with anything in it is not a new account, so no
      // starter dew is owed; a fresh empty shelf is a
      // new account starting today.
      const starterEntry = entries.find(e => e && e.starterDewDay !== undefined);
      if (starterEntry) {
        starterDewDay = starterEntry.starterDewDay || '';
      } else {
        const hasAnything = entries.some(e => e && (e.plant || e.bin || e.can || e.clock || e.candle || e.shortCandle || e.lamp || e.shelf || e.banner || e.hanging || e.driedFlowers));
        starterDewDay = hasAnything ? '' : getLocalDateStr(getGameDate());
      }
      // The carried dew balance rides in the bundle. A
      // bundle saved before dew accumulated has no
      // entry: its opening balance is the starter dew
      // if today is the account's first day, else 0, and
      // any finished day's activity still stamped on it
      // folds in on top (dewCarriedDay '' folds every
      // past day). A stale pre-accumulation bundle
      // arriving over a balance already settled today
      // never resets it.
      const carriedEntry = entries.find(e => e && e.dewCarried);
      if (carriedEntry) {
        dewCarried = carriedEntry.dewCarried.amount || 0;
        dewCarriedDay = carriedEntry.dewCarried.day || '';
        dewCarriedSet = true;
      } else if (!(dewCarriedSet && dewCarriedDay === getLocalDateStr(getGameDate()))) {
        dewCarried = starterDewDay === getLocalDateStr(getGameDate()) ? 1 : 0;
        dewCarriedDay = '';
        dewCarriedSet = true;
      }
      const potEntries = entries.filter(e => !(e && e.bin) && !(e && e.can) && !(e && e.clock) && !(e && e.sandTimer) && !(e && e.candle) && !(e && e.shortCandle) && !(e && e.lamp) && !(e && e.shelf) && !(e && e.banner) && !(e && e.hanging) && !(e && e.driedFlowers) && !(e && e.butterflyDew) && !(e && e.starterDewDay !== undefined) && !(e && e.dewCarried) && !(e && e.dewSpent) && !(e && e.dewRefund) && !(e && e.shopUnlocked));
      // The butterfly's gift (see serializeGarden): the
      // bundle's count is the account's. For today, the
      // higher of the bundle's count and this device's own
      // wins, so a gift collected here just before a stale
      // bundle arrives is never lost.
      const dewEntry = entries.find(e => e && e.butterflyDew);
      if (dewEntry) {
        const d = dewEntry.butterflyDew || {};
        const today = getLocalDateStr(getGameDate());
        if (d.day === today) {
          butterflyDewState = { day: today, amount: Math.max(d.amount || 0, butterflyDewToday()) };
        } else if (!butterflyDewState || butterflyDewState.day !== today) {
          butterflyDewState = { day: d.day || '', amount: d.amount || 0 };
        }
      }
      // Today's shop spending merges the same way: for
      // today, the higher of the bundle's record and this
      // device's own wins, so a purchase made here just
      // before a stale bundle arrives is never undone.
      const spentEntry = entries.find(e => e && e.dewSpent);
      if (spentEntry) {
        const d = spentEntry.dewSpent || {};
        const today = getLocalDateStr(getGameDate());
        if (d.day === today) {
          dewSpentState = { day: today, amount: Math.max(d.amount || 0, dewSpentToday()) };
        } else if (!dewSpentState || dewSpentState.day !== today) {
          dewSpentState = { day: d.day || '', amount: d.amount || 0 };
        }
      }
      // Today's deletion refunds merge the same way again:
      // the higher count wins, so a refund just made here
      // survives a stale bundle.
      const refundEntry = entries.find(e => e && e.dewRefund);
      if (refundEntry) {
        const d = refundEntry.dewRefund || {};
        const today = getLocalDateStr(getGameDate());
        if (d.day === today) {
          dewRefundState = { day: today, amount: Math.max(d.amount || 0, dewRefundToday()) };
        } else if (!dewRefundState || dewRefundState.day !== today) {
          dewRefundState = { day: d.day || '', amount: d.amount || 0 };
        }
      }
      // (Bundles saved by older versions may carry a
      // { shopUnlocked: true } entry from the shop's old
      // day-2 unlock; it is filtered out of the pot
      // entries above and otherwise ignored.)
      restoringGarden = true;
      const pendingStacks = [];
      const pendingUnders = [];
      while (pots.length > potEntries.length) {
        const extra = pots[pots.length - 1];
        pots.splice(pots.length - 1, 1);
        extra.remove();
      }
      while (pots.length < potEntries.length) {
        const before = pots.length;
        addPot();
        if (pots.length === before) break; // both shelves are full
      }
      let anyPlant = false;
      potEntries.forEach((entry, i) => {
        const pot = pots[i];
        if (!pot) return;
        setPotPos(pot, entry.left, entry.row);
        if (entry.stackedOn !== undefined) pendingStacks.push([pot, 'clock', entry.stackedOn, entry.stackDx]);
        if (entry.stackedOnShelf !== undefined) pendingStacks.push([pot, 'shelf', entry.stackedOnShelf, entry.stackDx]);
        if (entry.underShelf !== undefined) pendingUnders.push([pot, entry.underShelf]);
        pot.dataset.homeLeft = entry.homeLeft;
        pot.dataset.homeRow = entry.homeRow;
        if (entry.potType) applyPotType(pot, entry.potType);
        if (entry.decor) pot.dataset.decor = 'true';
        else delete pot.dataset.decor;
        if (entry.plant) {
          anyPlant = true;
          pot.classList.add('has-plant');
          let potPlant = pot.querySelector('.pot-plant');
          if (!potPlant) {
            potPlant = document.createElement('img');
            potPlant.className = 'pot-plant';
            pot.appendChild(potPlant);
          }
          // Clear the previous plant's fields first, so a
          // field the bundle does not carry (an old bundle
          // with no stage boundaries, say) cannot leak in
          // from whatever plant sat here before.
          PLANT_DATA_KEYS.forEach(k => { delete pot.dataset[k]; });
          PLANT_DATA_KEYS.forEach(k => {
            if (entry.plant[k] !== undefined) pot.dataset[k] = entry.plant[k];
          });
          ensureGrowthStages(pot);
          pot.setAttribute('aria-label', `${entry.plant.plantName || 'Plant'} plant`);
          pot.dataset.streak = JSON.stringify(calculateStreak(pot));
          updatePotVisuals(pot);
        } else if (pot.classList.contains('has-plant')) {
          // The bundle says this pot is empty: clear any plant
          // still on it here (a plant removed on another device
          // is removed everywhere; an account switch's fresh
          // shelf starts empty too).
          removePlant(pot);
        }
      });
      // Bins are rebuilt from scratch to match the bundle.
      while (bins.length) removeBin(bins[bins.length - 1]);
      for (const be of binEntries) {
        const bin = createBin(be.left, be.row);
        if (bin && be.stackedOn !== undefined) pendingStacks.push([bin, 'clock', be.stackedOn, be.stackDx]);
        if (bin && be.stackedOnShelf !== undefined) pendingStacks.push([bin, 'shelf', be.stackedOnShelf, be.stackDx]);
        if (be.underShelf !== undefined) pendingUnders.push([bin, be.underShelf]);
        if (bin && be.flower) {
          setBinFlower(bin, {
            name: be.flower.name || '',
            type: be.flower.type || 'placeholder',
            created: be.flower.created || '',
            petalsLeft: be.flower.petalsLeft !== undefined ? be.flower.petalsLeft : BIN_PETALS,
            petalsDay: be.flower.petalsDay || '',
            example: !!be.flower.example,
            drops: be.flower.drops || {},
          });
        }
      }
      // Watering cans are rebuilt the same way.
      while (cans.length) removeCan(cans[cans.length - 1]);
      for (const ce of canEntries) {
        const el = createCan(ce.left, ce.row);
        if (el && ce.stackedOn !== undefined) pendingStacks.push([el, 'clock', ce.stackedOn, ce.stackDx]);
        if (el && ce.stackedOnShelf !== undefined) pendingStacks.push([el, 'shelf', ce.stackedOnShelf, ce.stackDx]);
        if (ce.underShelf !== undefined) pendingUnders.push([el, ce.underShelf]);
      }
      // And clocks.
      while (clocks.length) removeClock(clocks[clocks.length - 1]);
      for (const ce of clockEntries) {
        const clock = createClock(ce.left, ce.row);
        if (clock && ce.stackedOn !== undefined) pendingStacks.push([clock, 'clock', ce.stackedOn, ce.stackDx]);
        if (clock && ce.stackedOnShelf !== undefined) pendingStacks.push([clock, 'shelf', ce.stackedOnShelf, ce.stackDx]);
        if (ce.underShelf !== undefined) pendingUnders.push([clock, ce.underShelf]);
        if (clock && Array.isArray(ce.alarms)) {
          clock._alarms = [ce.alarms[0] || null, ce.alarms[1] || null, ce.alarms[2] || null];
        }
      }
      // And candles.
      while (candles.length) removeCandle(candles[candles.length - 1]);
      for (const ce of candleEntries) {
        const el = createCandle(ce.left, ce.row);
        if (el && ce.stackedOn !== undefined) pendingStacks.push([el, 'clock', ce.stackedOn, ce.stackDx]);
        if (el && ce.stackedOnShelf !== undefined) pendingStacks.push([el, 'shelf', ce.stackedOnShelf, ce.stackDx]);
        if (ce.underShelf !== undefined) pendingUnders.push([el, ce.underShelf]);
      }
      // And short candles.
      while (shortCandles.length) removeShortCandle(shortCandles[shortCandles.length - 1]);
      for (const ce of shortCandleEntries) {
        const el = createShortCandle(ce.left, ce.row);
        if (el && ce.stackedOn !== undefined) pendingStacks.push([el, 'clock', ce.stackedOn, ce.stackDx]);
        if (el && ce.stackedOnShelf !== undefined) pendingStacks.push([el, 'shelf', ce.stackedOnShelf, ce.stackDx]);
        if (ce.underShelf !== undefined) pendingUnders.push([el, ce.underShelf]);
      }
      // And lamps.
      while (lamps.length) removeLamp(lamps[lamps.length - 1]);
      for (const le of lampEntries) {
        const el = createLamp(le.left, le.row);
        if (el && le.facing === 'right') {
          el.dataset.facing = 'right';
          el.classList.add('is-right');
          placeLampGlow(el, le.left, le.row);
        }
        if (el && le.stackedOn !== undefined) pendingStacks.push([el, 'clock', le.stackedOn, le.stackDx]);
        if (el && le.stackedOnShelf !== undefined) pendingStacks.push([el, 'shelf', le.stackedOnShelf, le.stackDx]);
        if (le.underShelf !== undefined) pendingUnders.push([el, le.underShelf]);
      }
      // And shelves.
      while (shelfs.length) removeShelf(shelfs[shelfs.length - 1]);
      for (const se of shelfEntries) {
        const el = createShelf(se.left, se.row, se.variant === 2 ? '2' : undefined);
        if (el && se.shelfZ !== undefined) {
          el.dataset.shelfZ = String(Number(se.shelfZ) || 0);
          shelfZSeq = Math.max(shelfZSeq, Number(se.shelfZ) || 0);
        }
        if (el && (se.shelfW || se.shelfH)) {
          el.dataset.shelfW = String(clampShelfW(se.shelfW, el));
          el.dataset.shelfH = String(clampShelfH(se.shelfH, el));
          setShelfPos(el, se.left, se.row);
        }
        if (el && se.stackedOn !== undefined) pendingStacks.push([el, 'clock', se.stackedOn, se.stackDx]);
        if (el && se.stackedOnShelf !== undefined) pendingStacks.push([el, 'shelf', se.stackedOnShelf, se.stackDx]);
        if (se.underShelf !== undefined) pendingUnders.push([el, se.underShelf]);
      }
      // And dried flowers. A bundle saved while they
      // were still a shelf item carries left/row (and
      // maybe stack fields) instead of left/top: seat
      // those on their old shelf row, where they sat
      // before, and let the stack fields go.
      while (driedFlowers.length) removeDriedFlowers(driedFlowers[driedFlowers.length - 1]);
      for (const de of driedFlowersEntries) {
        const top = typeof de.top === 'number' ? de.top
          : SLOT_ROW_TOP[de.row === 'bottom' ? 'bottom' : 'top'] - 15;
        createDriedFlowers(de.left, top);
      }
      // And banners.
      while (banners.length) removeBanner(banners[banners.length - 1]);
      for (const be of bannerEntries) {
        createBanner(be.left, be.top);
      }
      // And hanging plants.
      while (hangings.length) removeHanging(hangings[hangings.length - 1]);
      for (const he of hangingEntries) {
        createHanging(he.left, he.top);
      }
      // Riders go back on their carriers once
      // everything exists (the index is into the
      // bundle's clock / shelf entries, restored in
      // order above), at their saved slide offset.
      for (const [el, kind, idx, dx] of pendingStacks) {
        const carrier = kind === 'clock' ? clocks[idx] : shelfs[idx];
        if (carrier && carrier !== el) {
          stackOnCarrier(el, carrier, dx || 0);
        }
      }
      for (const [el, idx] of pendingUnders) {
        const shelf = shelfs[idx];
        if (shelf) {
          setUnderShelf(el, shelf);
          const pos = shelfItemPos(el);
          setShelfItemPos(el, pos.left, pos.row);
          applyUnderZ(el, pos.row);
          if (el.classList.contains('pot')) updatePotZOrder(el);
        }
      }
      // Paint shelves back in recency order, so the
      // last moved one is in front again (its riders
      // and front items above it, as they were).
      for (const shelf of [...shelfs].sort((a, b) => shelfZ(a) - shelfZ(b))) {
        paintShelfFront(shelf);
      }
      // Glow shares its source's layer (tier only;
      // restore order is creation order, no push to
      // the front).
      for (const el of [...candles, ...shortCandles, ...lamps]) syncGlowLayer(el);
      restoringGarden = false;
      if (anyPlant) {
        // A saved garden means the intro is long finished: skip
        // the hint flow and reveal the corner stack right away.
        hasPlantedFirstPlant = true;
        hasWateredFirstPlant = true;
        hasMovedFirstPot = true;
        updateHint();
      }
      refreshShopButton();
      // A garden restored on a new day: its bin flowers have
      // grown their petals back overnight.
      resetBinPetalsForNewDay();
      // Opening the site during a bee time brings one
      // random encounter — the bee or the worm.
      maybeShowEncounter();
    }

    // ---------- Bins: bad-habit flowers ----------
    // A bin is a jar on the shelf, added from the shop.
    // Bins sit on the designed slots
    // like pots but never move. An empty bin opens the Add
    // Flower menu; a bin with a flower opens the flower's own
    // page, where clicking the flower drops one of its six
    // petals next to today's date (see the bin page below).
    // The flower types the picker offers, with the artwork
    // each one uses: the jar sprite for the shelf and the
    // picker, the bin page's two drawings (tall and short),
    // the petal layers (petal + number + .png) and the
    // fallen-petal icon. Blank drops (past the sixth petal)
    // share one outline icon for every flower.
    const BIN_FLOWER_TYPES = [
      { id: 'placeholder', name: 'Placeholder flower', src: 'assets/bin-yellow-flower.png', drawingLong: 'assets/bin-flower-drawing-long.png', drawingShort: 'assets/bin-flower-drawing.png', petal: 'assets/petal', icon: 'assets/petal-icon1.png' },
      { id: 'white', name: 'White flower', src: 'assets/bin-white-flower.png', drawingLong: 'assets/bin-flower-drawing-white-long.png', drawingShort: 'assets/bin-flower-drawing-white-short.png', petal: 'assets/petal-white', icon: 'assets/petal-icon-white.png' },
      // The blue flower's big drawing is the white flower's
      // for now (Shusuke's call): its own petal layers carry
      // the blue on the bin page.
      { id: 'blue', name: 'Blue flower', src: 'assets/bin-blue-flower.png', drawingLong: 'assets/bin-flower-drawing-white-long.png', drawingShort: 'assets/bin-flower-drawing-white-short.png', petal: 'assets/petal-blue', icon: 'assets/petal-blue.png' },
    ];
    function binFlowerType(id) {
      return BIN_FLOWER_TYPES.find(t => t.id === id) || BIN_FLOWER_TYPES[0];
    }
    const BIN_PETALS = 6;

    function binSpotFree(left, row, exceptBin) {
      const ink = exceptBin ? binInkBox(exceptBin) : { x: 13, w: 6 };
      return shelfSpotFree(ink, left, row, exceptBin);
    }

    // Resolve a bin drop like a pot drop: the point itself if
    // free, else the nearest free spot on the row, else null.
    function resolveBinDrop(left, row, bin) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(left)));
      if (binSpotFree(lo, row, bin)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && binSpotFree(lo - d, row, bin)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && binSpotFree(lo + d, row, bin)) return { left: lo + d, row };
      }
      return null;
    }

    function getBinPos(bin) {
      return { left: Number(bin.dataset.binLeft) || 0, row: bin.dataset.binRow || 'top' };
    }

    // The bin is 48 tall where a pot is 32; its jar ink ends
    // flush with the sprite's bottom edge, so the top sits 16
    // above the row for the jar to land on the shelf line.
    function setBinPos(bin, left, row) {
      bin.dataset.binLeft = String(left);
      syncStackDx(bin, left);
      validateUnder(bin, left, row);
      bin.dataset.binRow = row;
      bin.style.left = `calc(${left}px * var(--scale))`;
      bin.style.top = `calc(${SLOT_ROW_TOP[row] - 16 + effectiveStackDy(bin)}px * var(--scale))`;
      bin.style.zIndex = bin.dataset.underShelf ? underZ(bin, row) : (row === 'top' ? '3' : '13');
    }

    // The first free designed slot (top row left to right, then
    // the bottom row); if dragged pots block every slot, the
    // nearest free spot to the first slot, like add-a-pot.
    function findBinSpot() {
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (binSpotFree(left, row)) return { left, row };
        }
      }
      for (const row of ['top', 'bottom']) {
        const lo = SLOT_COL_LEFT[0];
        for (let d = 0; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
          if (lo - d >= POT_MIN_LEFT && binSpotFree(lo - d, row)) return { left: lo - d, row };
          if (lo + d <= POT_MAX_LEFT && binSpotFree(lo + d, row)) return { left: lo + d, row };
        }
      }
      return null; // both shelves are full
    }

    // The bin's visible artwork inside its 32x48 box: the jar
    // alone is 6x10 at (13,38); a flower's stem and head rise
    // above it (8x16 at (11,32)), and once every petal has
    // been picked only the stem is left (6x13 at (13,35)).
    // Presses and clicks count only on the artwork, like the
    // pots' zones — the rest of the box is clear canvas and
    // lets whatever is beneath it (another bin's jar, a pot)
    // take the press instead.
    function binInkBox(bin) {
      if (!bin.classList.contains('has-flower')) return { x: 13, y: 38, w: 6, h: 10 };
      return bin.classList.contains('is-stem')
        ? { x: 13, y: 35, w: 6, h: 13 }
        : { x: 11, y: 32, w: 8, h: 16 };
    }

    function pointInBinInk(bin, designX, designY) {
      const pos = getBinPos(bin);
      const ink = binInkBox(bin);
      const x = designX - pos.left;
      const y = designY - (SLOT_ROW_TOP[pos.row] - 16 + effectiveStackDy(bin));
      return x >= ink.x && x <= ink.x + ink.w && y >= ink.y && y <= ink.y + ink.h;
    }

    // The topmost bin whose artwork contains the client point,
    // or null. Later bins paint above earlier ones in a row.
    function binAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = bins.length - 1; i >= 0; i--) {
        if (pointInBinInk(bins[i], designX, designY)) return bins[i];
      }
      return null;
    }

    // What a click on a bin does: a filled bin opens its page,
    // an empty one opens the Add Flower menu.
    function openBin(bin) {
      hideNamePopup(); // clicking a bin closes the name tag (at his word)
      if (bin.classList.contains('has-flower')) openBinPage(bin);
      else openFlowerModal(bin);
    }

    function createBin(left, row) {
      const bin = document.createElement('button');
      bin.classList.add('bin');
      bin.setAttribute('type', 'button');
      setBinPos(bin, left, row);
      bin.setAttribute('aria-label', 'Add a flower');
      bin.addEventListener('click', (e) => {
        if (suppressBinClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY); // keyboard clicks carry no point
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail, not a click
        if (isKeyboard) { openBin(bin); return; }
        // Route the click to the bin whose artwork was actually
        // clicked, not the bin whose clear box sits on top.
        const target = binAtPoint(e.clientX, e.clientY);
        if (target) { openBin(target); return; }
        // Clear canvas over a pot: the click is the pot's.
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      stageEl.appendChild(bin);
      bins.push(bin);
      wireBinDrag(bin);
      return bin;
    }

    // ---------- Drag-and-drop bins (like the pots) ----------
    // Free-form drag on the shelf rows with the same rules as
    // pots: continuous horizontal position, the row snaps by
    // the bin's centre, drops resolve to the nearest free spot,
    // and the drag-to-delete X floats above the drag's starting
    // spot — dropping the bin on it deletes the bin, flower and
    // all. A bin can always be deleted (the button adds more),
    // so the marker shows for every bin drag.
    let binDragState = null;
    let suppressBinClick = false;
    // The bins' twin of armPotClickSuppression (no timer —
    // the flag waits for its click or the next press).
    function armBinClickSuppression() {
      suppressBinClick = true;
    }

    function binDesignDelta(e) {
      const w = binDragState.stageRect.width || 1;
      const h = binDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - binDragState.startClientX) * (256 / w),
        dy: (e.clientY - binDragState.startClientY) * (144 / h),
      };
    }

    function beginBinDrag(bin, e) {
      if (dragState || binDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(bin, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      binDragState = {
        bin,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getBinPos(bin),
        wasStackedOn: bin.dataset.stackedOn || null,
        wasUnderShelf: bin.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(bin),
        stageRect,
      };
      try { bin.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function moveBinDrag(e) {
      if (!binDragState) return;
      const { dx, dy } = binDesignDelta(e);
      if (!binDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const bin = binDragState.bin;
      const orig = binDragState.origPos;
      if (!binDragState.moved) {
        binDragState.moved = true;
        armBinClickSuppression();
        // Dragging a bin hides the details popup too.
        closePlantDetailsModal();
        bin.classList.add('is-dragging');
        bin.style.zIndex = 50;
        // Same rule as the pots: no delete marker during the
        // intro tutorial.
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(binDragState) - 16 + binInkBox(bin).y);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          binDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const left = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(orig.left + dx)));
      // Row from the drag (see dragRow): the cursor's two
      // shelf lines decide, against the row the bin is on.
      const row = dragRow(getBinPos(bin).row, binDragState.startDesignY + dy);
      applyDragStackSnap(bin, left, row, setBinPos, binSpotFree, binDragState.startDesignY + dy);
      // Delete arming, same as the pots: the pointer inside the
      // marker's visible X (grown by 4 units) arms the delete.
      if (binDragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(binDragState) - 16 + binInkBox(bin).y);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = binDragState.startDesignX + dx;
        const py = binDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        binDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endBinDrag(cancelled, e) {
      if (!binDragState) return;
      const state = binDragState;
      binDragState = null;
      const bin = state.bin;
      // Same fast-flick case as the pots: no pointermove
      // events, but the release landed far from the press.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      bin.classList.remove('is-dragging', 'is-blocked');
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        // Plain click, or a cancelled drag: back to the origin
        // (setBinPos also restores the row z-index).
        if (state.moved) restoreDragOrigin(bin, state, setBinPos);
        return; // plain click — the click handler opens the menu/page
      }
      armBinClickSuppression();
      // The click that follows a real drag must not open anything.
      if (state.deleteArmed) {
        deleteBin(bin);
        return;
      }
      const pos = getBinPos(bin);
      const target = bin.dataset.stackedOn ? pos
        : tryStackOnCarrier(bin, pos.left, pos.row) || resolveBinDrop(pos.left, pos.row, bin);
      if (!target) {
        restoreDragOrigin(bin, state, setBinPos); // row full — snap back
        return;
      }
      setBinPos(bin, target.left, target.row);
      if (bin.dataset.stackedOn) bin.style.zIndex = stackedZ(bin, target.row);
      recordMove('bin', bin, state.origPos, target);
      saveGarden();
    }

    // Removes a bin from the shelf for good, flower and all.
    // Only called from a drop on the delete marker.
    function deleteBin(bin) {
      if (pageBin === bin) pageBin = null;
      if (activeBin === bin) activeBin = null;
      removeBin(bin);
      saveGarden();
    }

    function wireBinDrag(bin) {
      bin.addEventListener('pointerdown', (e) => {
        // Only a press on a bin's artwork starts a bin drag —
        // routed to the bin whose jar is actually under the
        // pointer, which may be a different bin than the one
        // whose clear box received the press.
        const target = binAtPoint(e.clientX, e.clientY);
        if (target) { beginBinDrag(target, e); return; }
        // A press on a watering can's artwork belongs to the
        // can, like the bin's jar above.
        const canTarget = canAtPoint(e.clientX, e.clientY);
        if (canTarget) { beginCanDrag(canTarget, e); return; }
        // And a press on a clock's face belongs to the clock.
        const clockTarget = clockAtPoint(e.clientX, e.clientY);
        if (clockTarget) { beginClockDrag(clockTarget, e); return; }
        // And a press on a candle belongs to the candle.
        const candleTarget = candleAtPoint(e.clientX, e.clientY);
        if (candleTarget) { beginCandleDrag(candleTarget, e); return; }
        // And a press on a short candle belongs to it.
        const shortCandleTarget = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandleTarget) { beginShortCandleDrag(shortCandleTarget, e); return; }
        const lampTarget = lampAtPoint(e.clientX, e.clientY);
        if (lampTarget) { beginLampDrag(lampTarget, e); return; }
        const shelfTarget = shelfAtPoint(e.clientX, e.clientY);
        if (shelfTarget) { beginShelfDrag(shelfTarget, e); return; }
        // And a press on a banner belongs to the banner.
        const driedFlowersTarget = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersTarget) { beginDriedFlowersDrag(driedFlowersTarget, e); return; }
        const bannerTarget = bannerAtPoint(e.clientX, e.clientY);
        if (bannerTarget) { beginBannerDrag(bannerTarget, e); return; }
        const hangingTarget = hangingAtPoint(e.clientX, e.clientY);
        if (hangingTarget) { beginHangingDrag(hangingTarget, e); return; }
        // Clear canvas over a pot: the press is the pot's (dew
        // collection first, exactly like pressing the pot).
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      bin.addEventListener('pointermove', (e) => {
        if (binDragState && binDragState.bin === bin) moveBinDrag(e);
      });
      bin.addEventListener('pointerup', (e) => {
        if (binDragState && binDragState.bin === bin) endBinDrag(false, e);
      });
      bin.addEventListener('pointercancel', () => {
        if (binDragState && binDragState.bin === bin) endBinDrag(true);
      });
      bin.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getBinPos(bin);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(POT_MAX_LEFT, pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        if (row !== pos.row) {
          const target = resolveBinDrop(left, row, bin);
          if (!target) return;
          setBinPos(bin, target.left, target.row);
        } else {
          if (!binSpotFree(left, row, bin)) return;
          setBinPos(bin, left, row);
        }
        saveGarden();
      });
    }

    function addBin() {
      const spot = findBinSpot();
      if (!spot) return;
      createBin(spot.left, spot.row);
      saveGarden();
    }



    function removeBin(bin) {
      const i = bins.indexOf(bin);
      if (i >= 0) bins.splice(i, 1);
      bin.remove();
    }

    // ---------- Watering cans: a third shelf item ----------
    // Bought in the shop for 1 of today's dew drops. For now
    // a can is a shelf item, exactly like a pot or a bin:
    // it sits on a shelf row, drags with the same rules
    // (delete X included), blocks and is blocked by pots
    // and bins, and rides the garden bundle. Clicking one
    // starts the watering pick described further down.
    // The can's artwork: his watering-can2.png is a 17x17
    // sprite (ink 10x7 at (4,10)) shown at x1, centred in
    // the 32x32 box and flush with its bottom, so its ink
    // lands at (11.5, 25), 10x7..
    const CAN_INK = { x: 11.5, y: 25, w: 10, h: 7 };

    function getCanPos(can) {
      return { left: Number(can.dataset.canLeft) || 0, row: can.dataset.canRow || 'top' };
    }

    function setCanPos(can, left, row) {
      can.dataset.canLeft = String(left);
      syncStackDx(can, left);
      validateUnder(can, left, row);
      can.dataset.canRow = row;
      can.style.left = `calc(${left}px * var(--scale))`;
      can.style.top = `calc(${SLOT_ROW_TOP[row] + effectiveStackDy(can)}px * var(--scale))`;
      can.style.zIndex = can.dataset.underShelf ? underZ(can, row) : (row === 'top' ? '3' : '13');
    }

    function canSpotFree(left, row, exceptCan) {
      return shelfSpotFree(CAN_INK, left, row, exceptCan);
    }

    // Resolve a can drop like a pot drop: the point itself
    // if free, else the nearest free spot on the row, else
    // null (row full — the can snaps back).
    function resolveCanDrop(left, row, can) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(left)));
      if (canSpotFree(lo, row, can)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && canSpotFree(lo - d, row, can)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && canSpotFree(lo + d, row, can)) return { left: lo + d, row };
      }
      return null;
    }

    // The first free designed slot, then the nearest free
    // spot to the first slot — the bins' search, with the
    // can's own blocking.
    function findCanSpot() {
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (canSpotFree(left, row)) return { left, row };
        }
      }
      for (const row of ['top', 'bottom']) {
        const lo = SLOT_COL_LEFT[0];
        for (let d = 0; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
          if (lo - d >= POT_MIN_LEFT && canSpotFree(lo - d, row)) return { left: lo - d, row };
          if (lo + d <= POT_MAX_LEFT && canSpotFree(lo + d, row)) return { left: lo + d, row };
        }
      }
      return null; // both shelves are full
    }

    // Presses and clicks count only on the can's artwork,
    // like the bins' jar — the rest of the box is clear
    // canvas and lets whatever is beneath take the press.
    function pointInCanInk(can, designX, designY) {
      const pos = getCanPos(can);
      const x = designX - pos.left;
      const y = designY - (SLOT_ROW_TOP[pos.row] + effectiveStackDy(can));
      return x >= CAN_INK.x && x <= CAN_INK.x + CAN_INK.w && y >= CAN_INK.y && y <= CAN_INK.y + CAN_INK.h;
    }

    // The topmost can whose artwork contains the client
    // point, or null. Later cans paint above earlier ones.
    function canAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = cans.length - 1; i >= 0; i--) {
        if (pointInCanInk(cans[i], designX, designY)) return cans[i];
      }
      return null;
    }

    function createCan(left, row) {
      const can = document.createElement('button');
      can.classList.add('can');
      can.setAttribute('type', 'button');
      setCanPos(can, left, row);
      can.setAttribute('aria-label', 'Watering can');
      can.addEventListener('click', (e) => {
        if (suppressCanClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail
        if (isKeyboard) { beginCanTarget(can); return; }
        // Route the click to whatever's artwork was actually
        // clicked, like the bins do: the can itself starts
        // the watering pick, a bin or plant under the can's
        // clear canvas takes the click instead.
        if (canAtPoint(e.clientX, e.clientY)) { beginCanTarget(can); return; }
        if (clockAtPoint(e.clientX, e.clientY)) return; // a clock just tells the time
        if (candleAtPoint(e.clientX, e.clientY)) return; // a candle is just decoration
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return; // clicking a shelf selects it for adjustment
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return; // a banner is just decoration
        if (hangingAtPoint(e.clientX, e.clientY)) return; // a hanging plant is just decoration
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      stageEl.appendChild(can);
      cans.push(can);
      wireCanDrag(can);
      return can;
    }

    function addCan() {
      const spot = findCanSpot();
      if (!spot) return null;
      return createCan(spot.left, spot.row);
    }

    function removeCan(can) {
      const i = cans.indexOf(can);
      if (i >= 0) cans.splice(i, 1);
      can.remove();
    }

    // Removes a can from the shelf for good. Only called
    // from a drop on the delete marker. Its price is
    // refunded into today's tally (at his word).
    function deleteCan(can) {
      refundShopPrice('can', can);
      removeCan(can);
      updateDewDrops(); // the pill count rises at once
      saveGarden();
    }

    // ---------- Using a watering can (his spec) ----------
    // Clicking a can starts a pick: a "choose a plant to
    // water" prompt appears 5 units above the can, and a
    // down arrow appears 3 units above the highest visible
    // pixel of every eligible plant — one whose previous
    // due day is marked as an x (it went unwatered) —
    // centred on the pot's visible pixels (the arrow's
    // own ink centre on the pot ink's centre: the arrow
    // sprite's ink sits 4.5 into its 11-wide canvas, so
    // the element goes 4.5 left of the pot ink's centre).
    // Clicking an eligible
    // plant opens its details popup with a down arrow
    // pointing at the missed day's X in the streak bar;
    // hovering that X grows it, and clicking it waters
    // the plant: the watering and sparkle animations
    // play, and the missed due date is marked as watered
    // even though today is not a due day — the missed
    // watering now counts, so a plant the miss killed
    // revives and the growth counter goes up, exactly as
    // the pd-water handler applies a watering. Clicking
    // anything else (or Escape) cancels the pick.
    let canTargetState = null;

    // The most recent due date before today that went
    // unwatered — the date a can watering would mark — or
    // null when the plant's previous due day was watered
    // (or it has no past due day yet). Reads the streak the
    // game itself computes, so "marked as an x" means
    // exactly what the streak bar shows.
    function canTargetDate(pot) {
      if (!pot || !pot.classList.contains('has-plant')) return null;
      if (pot.dataset.decor === 'true') return null; // decor plants are never watered
      const streak = calculateStreak(pot);
      let opps = [];
      try { opps = JSON.parse(pot.dataset.streakOppDates || '[]'); } catch (e) { }
      const todayIso = getLocalDateStr(getGameDate());
      for (let i = opps.length - 1; i >= 0; i--) {
        if (opps[i] < todayIso) return streak[i] === 'x' ? opps[i] : null;
      }
      return null;
    }

    function canEligiblePlants() {
      return pots.filter(pot => canTargetDate(pot));
    }

    // The notice for a can click with nothing to water:
    // the prompt's spot and style, gone again in a moment.
    let canNoticeEl = null;
    let canNoticeTimer = null;

    function clearCanNotice() {
      if (canNoticeTimer) { clearTimeout(canNoticeTimer); canNoticeTimer = null; }
      if (canNoticeEl) { canNoticeEl.remove(); canNoticeEl = null; }
    }

    // The prompt's obstacles, in stage units: the
    // pick's arrows (11x11) and every plant's visible
    // pixels (pot plants and bin flowers alike). The
    // prompt shifts up so it never sits on any of them
    // (at his word).
    function canPromptObstacles(arrowBoxes) {
      const obs = (arrowBoxes || []).map(a => ({ left: a.left, top: a.top, w: 11, h: 11 }));
      pots.forEach(pot => {
        const ink = plantInkBox(pot);
        if (!ink) return;
        const p = getPotPos(pot);
        obs.push({ left: p.left + ink.left, top: SLOT_ROW_TOP[p.row] + effectiveStackDy(pot) + ink.top, w: ink.w, h: ink.h });
      });
      bins.forEach(bin => {
        if (!bin.classList.contains('has-flower')) return;
        const ink = binInkBox(bin);
        const p = getBinPos(bin);
        obs.push({ left: p.left + ink.x, top: SLOT_ROW_TOP[p.row] - 16 + effectiveStackDy(bin) + ink.y, w: ink.w, h: ink.h });
      });
      return obs;
    }

    // The prompt text's bottom edge, shifted up until
    // the text box (textW wide, 5 tall, centred on cx)
    // clears every obstacle (each grown by 1 for the
    // arrows' bob), never past the stage's top.
    function canPromptTopFor(cx, bottomY, textW, obstacles) {
      let bottom = bottomY;
      let guard = 0;
      while (guard++ < 10) {
        const l = cx - textW / 2, r = cx + textW / 2, t = bottom - 5;
        const hit = obstacles.find(o => l < o.left + o.w + 1 && r > o.left - 1 && t < o.top + o.h + 1 && bottom > o.top - 1);
        if (!hit) break;
        bottom = Math.max(5, hit.top - 2);
        if (bottom === 5) break;
      }
      return bottom;
    }

    // Where the prompt goes: home if it's clear; else
    // SIDEWAYS first (at his word) — the nearest spot
    // on the same row that clears everything, staying
    // on the stage — but only within 24 units: a slide
    // of 24 or more goes UP instead (also at his word).
    function canPromptPlace(cx, bottomY, textW, obstacles) {
      const hitsAt = (x, b) => obstacles.filter(o =>
        x - textW / 2 < o.left + o.w + 1 && x + textW / 2 > o.left - 1 &&
        b - 5 < o.top + o.h + 1 && b > o.top - 1);
      if (!hitsAt(cx, bottomY).length) return { cx, bottom: bottomY };
      const cands = [];
      hitsAt(cx, bottomY).forEach(o => {
        cands.push((o.left - 1) - (cx + textW / 2));
        cands.push((o.left + o.w + 1) - (cx - textW / 2));
      });
      cands.sort((a, b) => Math.abs(a) - Math.abs(b) || a - b);
      for (const dx of cands) {
        if (Math.abs(dx) >= 24) break;
        const nx = cx + dx;
        if (nx - textW / 2 < 0 || nx + textW / 2 > 256) continue;
        if (!hitsAt(nx, bottomY).length) return { cx: nx, bottom: bottomY };
      }
      return { cx, bottom: canPromptTopFor(cx, bottomY, textW, obstacles) };
    }

    // The prompt: plain text above the can, its bottom
    // 5 above the can's ink, centred on the can — then
    // shifted (sideways first, then up) clear of the
    // arrows and the plants. (Tiny5's advances run
    // about 2.2 units per character at this size,
    // close enough with the obstacles grown by 1.)
    function makeCanPrompt(text, can, obstacles) {
      const pos = getCanPos(can);
      const el = document.createElement('div');
      el.classList.add('can-prompt');
      el.textContent = text;
      let cx = pos.left + 16;
      let bottom = SLOT_ROW_TOP[pos.row] + effectiveStackDy(can) + CAN_INK.y - 5;
      if (obstacles && obstacles.length) {
        const placed = canPromptPlace(cx, bottom, Math.ceil(text.length * 2.2), obstacles);
        cx = placed.cx;
        bottom = placed.bottom;
      }
      el.style.left = `calc(${cx}px * var(--scale))`;
      el.style.top = `calc(${bottom}px * var(--scale))`;
      stageEl.appendChild(el);
      return el;
    }

    function showCanNotice(can) {
      clearCanNotice();
      const el = makeCanPrompt('no plants to water!', can, canPromptObstacles([]));
      canNoticeEl = el;
      canNoticeTimer = setTimeout(clearCanNotice, 5600);
    }

    function beginCanTarget(can) {
      const eligible = canEligiblePlants();
      if (!eligible.length) { showCanNotice(can); return; }
      clearCanNotice();
      endCanTarget();
      closePlantDetailsModal();
      hideNamePopup();
      const arrowBoxes = [];
      eligible.forEach(pot => {
        const ink = plantInkBox(pot);
        if (!ink) return;
        const p = getPotPos(pot);
        const potInk = potInkBox(pot);
        arrowBoxes.push({
          left: p.left + potInk.left + potInk.w / 2 - 4.5,
          top: SLOT_ROW_TOP[p.row] + effectiveStackDy(pot) + ink.top - 3 - 11,
        });
      });
      const els = [];
      const prompt = makeCanPrompt('choose a plant to water', can, canPromptObstacles(arrowBoxes));
      els.push(prompt);
      arrowBoxes.forEach(box => {
        const arrow = document.createElement('img');
        arrow.classList.add('can-arrow');
        arrow.src = 'assets/ui-arrow-down.png';
        arrow.alt = '';
        arrow.style.left = `calc(${box.left}px * var(--scale))`;
        arrow.style.top = `calc(${box.top}px * var(--scale))`;
        stageEl.appendChild(arrow);
        els.push(arrow);
      });
      canTargetState = { can, els };
    }

    function endCanTarget() {
      if (!canTargetState) return;
      canTargetState.els.forEach(el => el.remove());
      // The popup phase leaves its marks inside the
      // details popup: take them back off.
      if (canTargetState.pot) {
        pdStreak.querySelectorAll('.pd-streak-day--can-target').forEach(li => li.classList.remove('pd-streak-day--can-target'));
        pdStreak.querySelectorAll('.can-x-arrow').forEach(el => el.remove());
      }
      canTargetState = null;
    }

    // The popup phase of a can pick: the picked plant's
    // details popup is open, and the missed day's streak
    // box wears the can target class (its X grows on
    // hover) plus a bobbing down arrow above it. Clicking
    // the box marks that day as watered.
    function markCanTargetDay(pot, dateIso) {
      const li = [...pdStreak.children].find(el => el.dataset.oppDate === dateIso);
      if (!li) return;
      li.classList.add('pd-streak-day--can-target');
      const arrow = document.createElement('img');
      arrow.classList.add('can-x-arrow');
      arrow.src = 'assets/ui-arrow-down.png';
      arrow.alt = '';
      li.appendChild(arrow);
      li.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!canTargetState || canTargetState.pot !== pot) return;
        closePlantDetailsModal(); // closing ends the pick too (see its hook)
        canWaterPlant(pot);
      });
    }

    // Water a plant with the can: mark its latest missed
    // due date as watered, as if it had been watered on
    // the day itself. The can always marks the latest
    // missed day, so for a dead plant that day is the
    // day it died — with it watered, the death never
    // happened: the plant keeps the stage it died in and
    // the growth counter it died with (deathStage /
    // deathWaterCount, remembered by updatePotVisuals),
    // plus this watering, and the −5 dead-plant dew penalty it was
    // charged this morning is lifted (a plant with a
    // missed day simply earns no dew). A plant that was
    // not dead just gains the watering, as before.
    // Returns true when it watered.
    function canWaterPlant(pot) {
      const dateIso = canTargetDate(pot);
      if (!dateIso) return false;
      ensureGrowthStages(pot);
      const wasDead = getMissedOpportunitiesCount(pot) >= 2;
      // The death record is read now: the visuals update
      // below spends it once the plant is healthy again.
      const deathStage = pot.dataset.deathStage
        || (pot.dataset.diedGrown === 'true' ? 'grown' : 'bud');
      const deathWaterCount = parseInt(pot.dataset.deathWaterCount || '0', 10) || 0;
      let history = [];
      try { if (pot.dataset.waterHistory) history = JSON.parse(pot.dataset.waterHistory); } catch (e) { }
      if (!history.includes(dateIso)) {
        history.push(dateIso);
        history.sort();
        pot.dataset.waterHistory = JSON.stringify(history);
      }
      const [y, m, d] = dateIso.split('-').map(Number);
      const marked = new Date(y, m - 1, d);
      if (!pot.dataset.lastWateredDate || marked > new Date(pot.dataset.lastWateredDate)) {
        pot.dataset.lastWateredDate = marked.toDateString();
      }
      pot.dataset.streak = JSON.stringify(calculateStreak(pot));
      const undied = wasDead && getMissedOpportunitiesCount(pot) < 2;
      let waterCount;
      if (undied) {
        // The death never happened: the remembered stage
        // comes back, plus this watering.
        pot.dataset.stage = deathStage;
        waterCount = deathWaterCount + 1;
        if (pot.dataset.dewToday === '-2') pot.dataset.dewToday = '0';
      } else if (wasDead) {
        // Still dead after the marked day (more misses
        // behind it): the day is marked, but the plant is
        // not revived, so its remembered growth is left
        // exactly as it died — no watering is counted yet.
        waterCount = 0;
      } else {
        waterCount = (parseInt(pot.dataset.waterCount || '0', 10) || 0) + 1;
      }
      updatePotVisuals(pot, wasDead);
      pot.dataset.waterCount = String(waterCount);
      const shouldGrow = (!wasDead || undied) && advanceGrowthStage(pot);
      playWateringAnimation(pot);
      if (wasDead) {
        // The plant revives 0.7s after the water starts
        // falling, like a normal watering's revive.
        setTimeout(() => {
          updatePotVisuals(pot);
          const potPlant = pot.querySelector('.pot-plant');
          if (potPlant) {
            potPlant.classList.remove('plant-growing');
            void potPlant.offsetWidth;
            potPlant.classList.add('plant-growing');
          }
        }, 700);
      }
      setTimeout(() => {
        playSparkleAnimation(pot);
        if (shouldGrow) {
          const potPlant = pot.querySelector('.pot-plant');
          if (potPlant && pot.dataset.grownPlantImg) {
            potPlant.src = pot.dataset.grownPlantImg;
            potPlant.alt = pot.dataset.stage === 'grown'
              ? (pot.dataset.plantName || '')
              : `${pot.dataset.plantName || ''} (${pot.dataset.stage})`;
            applyStageClass(potPlant, pot);
            potPlant.classList.remove('plant-growing');
            void potPlant.offsetWidth;
            potPlant.classList.add('plant-growing');
          }
          // The plant's shape changed: its dew icon/scatter
          // and grow hint sit on the new stage.
          pot._dewState = null;
          renderDew(pot);
          renderGrowHint(pot);
        }
      }, 700);
      updateDewDrops();
      saveGarden();
      return true;
    }

    // The pick's click: an eligible plant opens its
    // details popup (the popup phase — the watering
    // itself happens on the missed day's X in there);
    // anything else just cancels the pick.
    function canTargetPick(pot) {
      if (!canTargetState) return;
      const can = canTargetState.can;
      endCanTarget();
      if (!pot) return;
      const dateIso = canTargetDate(pot);
      if (!dateIso) return;
      canTargetState = { can, els: [], pot, dateIso };
      openPlantDetailsModal(pot);
      markCanTargetDay(pot, dateIso);
    }

    // While the pick is up it owns the mouse: presses are
    // swallowed so nothing drags or opens underneath, and
    // the click resolves the pick (capture phase, so these
    // run before the elements' own handlers). In the
    // popup phase the details popup is the interface:
    // presses and clicks inside it work as usual, and a
    // click anywhere else cancels the pick (the popup
    // closing ends it — see closePlantDetailsModal).
    document.addEventListener('pointerdown', (e) => {
      if (!canTargetState) return;
      if (canTargetState.pot && pdModal.classList.contains('is-open')
        && e.target && e.target.closest && e.target.closest('.pd-dialog')) return;
      e.stopPropagation();
    }, true);
    document.addEventListener('click', (e) => {
      if (!canTargetState) return;
      if (canTargetState.pot) {
        if (!pdModal.classList.contains('is-open')) { endCanTarget(); return; }
        if (e.target && e.target.closest && e.target.closest('.pd-dialog')) return;
        e.stopPropagation();
        e.preventDefault();
        closePlantDetailsModal();
        return;
      }
      e.stopPropagation();
      e.preventDefault();
      const pot = (e.clientX || e.clientY)
        ? potAtPoint(e.clientX, e.clientY, isInPlantZone) : null;
      canTargetPick(pot && canTargetDate(pot) ? pot : null);
    }, true);

    // ---------- Drag-and-drop cans (like the bins) ----------
    let canDragState = null;
    let suppressCanClick = false;
    function armCanClickSuppression() {
      suppressCanClick = true;
    }

    function canDesignDelta(e) {
      const w = canDragState.stageRect.width || 1;
      const h = canDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - canDragState.startClientX) * (256 / w),
        dy: (e.clientY - canDragState.startClientY) * (144 / h),
      };
    }

    function beginCanDrag(can, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(can, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      canDragState = {
        can,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getCanPos(can),
        wasStackedOn: can.dataset.stackedOn || null,
        wasUnderShelf: can.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(can),
        stageRect,
      };
      try { can.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function moveCanDrag(e) {
      if (!canDragState) return;
      const { dx, dy } = canDesignDelta(e);
      if (!canDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const can = canDragState.can;
      const orig = canDragState.origPos;
      if (!canDragState.moved) {
        canDragState.moved = true;
        armCanClickSuppression();
        closePlantDetailsModal();
        can.classList.add('is-dragging');
        can.style.zIndex = 50;
        // Same rule as the pots: no delete marker during
        // the intro tutorial.
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(canDragState) + CAN_INK.y);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          canDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const left = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(orig.left + dx)));
      const row = dragRow(getCanPos(can).row, canDragState.startDesignY + dy);
      applyDragStackSnap(can, left, row, setCanPos, canSpotFree, canDragState.startDesignY + dy);
      if (canDragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(canDragState) + CAN_INK.y);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = canDragState.startDesignX + dx;
        const py = canDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        canDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endCanDrag(cancelled, e) {
      if (!canDragState) return;
      const state = canDragState;
      canDragState = null;
      const can = state.can;
      // The bins' fast-flick case: no pointermove events,
      // but the release landed far from the press.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      can.classList.remove('is-dragging', 'is-blocked');
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) restoreDragOrigin(can, state, setCanPos);
        return; // plain click — the click handler decides (nothing, for now)
      }
      armCanClickSuppression();
      if (state.deleteArmed) {
        deleteCan(can);
        return;
      }
      const pos = getCanPos(can);
      const target = can.dataset.stackedOn ? pos
        : tryStackOnCarrier(can, pos.left, pos.row) || resolveCanDrop(pos.left, pos.row, can);
      if (!target) {
        restoreDragOrigin(can, state, setCanPos); // row full — snap back
        return;
      }
      setCanPos(can, target.left, target.row);
      if (can.dataset.stackedOn) can.style.zIndex = stackedZ(can, target.row);
      recordMove('can', can, state.origPos, target);
      saveGarden();
    }

    function wireCanDrag(can) {
      can.addEventListener('pointerdown', (e) => {
        // Only a press on a can's artwork starts a can drag —
        // routed to the can actually under the pointer.
        const target = canAtPoint(e.clientX, e.clientY);
        if (target) { beginCanDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there — dew first, then a bin, then a
        // pot, exactly like pressing the shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const lamp = lampAtPoint(e.clientX, e.clientY);
        if (lamp) { beginLampDrag(lamp, e); return; }
        const shelf = shelfAtPoint(e.clientX, e.clientY);
        if (shelf) { beginShelfDrag(shelf, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const banner = bannerAtPoint(e.clientX, e.clientY);
        if (banner) { beginBannerDrag(banner, e); return; }
        const hanging = hangingAtPoint(e.clientX, e.clientY);
        if (hanging) { beginHangingDrag(hanging, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      can.addEventListener('pointermove', (e) => {
        if (canDragState && canDragState.can === can) moveCanDrag(e);
      });
      can.addEventListener('pointerup', (e) => {
        if (canDragState && canDragState.can === can) endCanDrag(false, e);
      });
      can.addEventListener('pointercancel', () => {
        if (canDragState && canDragState.can === can) endCanDrag(true);
      });
      can.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getCanPos(can);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(POT_MAX_LEFT, pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        if (row !== pos.row) {
          const target = resolveCanDrop(left, row, can);
          if (!target) return;
          setCanPos(can, target.left, target.row);
        } else {
          if (!canSpotFree(left, row, can)) return;
          setCanPos(can, left, row);
        }
        saveGarden();
      });
    }

    // ---------- Clocks: a fourth shelf item ----------
    // Bought in the shop for 6 of today's dew drops. A
    // clock is a shelf item exactly like a can: it sits on
    // a shelf row, drags with the same rules (delete X
    // included), blocks and is blocked by pots, bins and
    // cans, and rides the garden bundle. Its hands turn
    // to the real time. His clock.png is a 16x16 sprite
    // (ink 13x13 at (2,3), centre pin at (8,9)) shown at
    // x1, centred in the 32x32 box and flush with its
    // bottom, so its ink lands at (10, 19), 13x13, and
    // the pin at (16, 25).
    const CLOCK_INK = { x: 10, y: 19, w: 13, h: 13 };

    function getClockPos(clock) {
      return { left: Number(clock.dataset.clockLeft) || 0, row: clock.dataset.clockRow || 'top' };
    }

    function setClockPos(clock, left, row) {
      clock.dataset.clockLeft = String(left);
      syncStackDx(clock, left);
      validateUnder(clock, left, row);
      clock.dataset.clockRow = row;
      clock.style.left = `calc(${left}px * var(--scale))`;
      clock.style.top = `calc(${SLOT_ROW_TOP[row] + effectiveStackDy(clock)}px * var(--scale))`;
      clock.style.zIndex = clock.dataset.stackedOn
        ? stackedZ(clock, row)
        : clock.dataset.underShelf ? underZ(clock, row)
        : (row === 'top' ? '3' : '13');
      // Riders stacked on top ride along at their
      // slide offsets (his word).
      for (const rider of ridersOf(clock)) {
        setShelfItemPos(rider, left + (Number(rider.dataset.stackDx) || 0), row);
        rider.style.zIndex = stackedZ(rider, row); // carrier's layer
        syncGlowLayer(rider);
      }
    }

    function clockSpotFree(left, row, exceptClock) {
      return shelfSpotFree(CLOCK_INK, left, row, exceptClock);
    }

    // Resolve a clock drop like a can drop: the point
    // itself if free, else the nearest free spot on the
    // row, else null (row full — the clock snaps back).
    function resolveClockDrop(left, row, clock) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(left)));
      if (clockSpotFree(lo, row, clock)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && clockSpotFree(lo - d, row, clock)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && clockSpotFree(lo + d, row, clock)) return { left: lo + d, row };
      }
      return null;
    }

    // The first free designed slot, then the nearest free
    // spot to the first slot — the cans' search, with the
    // clock's own blocking.
    function findClockSpot() {
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (clockSpotFree(left, row)) return { left, row };
        }
      }
      for (const row of ['top', 'bottom']) {
        const lo = SLOT_COL_LEFT[0];
        for (let d = 0; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
          if (lo - d >= POT_MIN_LEFT && clockSpotFree(lo - d, row)) return { left: lo - d, row };
          if (lo + d <= POT_MAX_LEFT && clockSpotFree(lo + d, row)) return { left: lo + d, row };
        }
      }
      return null; // both shelves are full
    }

    // Presses and clicks count only on the clock's face,
    // like the can's artwork — the rest of the box is
    // clear canvas and lets whatever is beneath take the
    // press.
    function pointInClockInk(clock, designX, designY) {
      const pos = getClockPos(clock);
      const x = designX - pos.left;
      const y = designY - (SLOT_ROW_TOP[pos.row] + effectiveStackDy(clock));
      return x >= CLOCK_INK.x && x <= CLOCK_INK.x + CLOCK_INK.w && y >= CLOCK_INK.y && y <= CLOCK_INK.y + CLOCK_INK.h;
    }

    // The topmost clock whose face contains the client
    // point, or null. Later clocks paint above earlier
    // ones.
    function clockAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = clocks.length - 1; i >= 0; i--) {
        if (pointInClockInk(clocks[i], designX, designY)) return clocks[i];
      }
      return null;
    }

    // The hand angles for a moment, in degrees clockwise
    // from 12: the minute hand sweeps with the seconds
    // and the hour hand with the minutes, so the clock
    // reads like a real one.
    function clockHandAngles(date) {
      return {
        hour: ((date.getHours() % 12) + date.getMinutes() / 60) * 30,
        minute: (date.getMinutes() + date.getSeconds() / 60) * 6,
      };
    }

    // A pair of hand images (hour under minute), already
    // turned to the current time. The scale after the
    // rotate squeezes each hand to half its drawn width
    // (at his word) and shortens it to the smaller face:
    // the ticks now sit 3 units from the pin, so the
    // minute hand (5 drawn) scales to 3 and its tip
    // reaches the tick, and the hour hand (3 drawn)
    // scales to 2.25, three-quarters of the way — the
    // same proportions the bigger clock had. The squeeze
    // is centred on the pin, so the hand stays centred
    // on the dot.
    function makeClockHands() {
      const hour = document.createElement('img');
      hour.className = 'clock-hand clock-hand--hour';
      hour.src = 'assets/hour-hand.png';
      hour.alt = '';
      const minute = document.createElement('img');
      minute.className = 'clock-hand clock-hand--minute';
      minute.src = 'assets/minute-hand.png';
      minute.alt = '';
      const a = clockHandAngles(new Date());
      hour.style.transform = `rotate(${a.hour}deg) scale(0.5, 0.75)`;
      minute.style.transform = `rotate(${a.minute}deg) scale(0.5, 0.6)`;
      return [hour, minute];
    }

    // Every clock on the page — shelf and shop alike —
    // keeps the real time, refreshed each second so the
    // minute hand's sweep never lags.
    function updateClockHands() {
      const a = clockHandAngles(new Date());
      document.querySelectorAll('.clock-hand--hour').forEach(el => { el.style.transform = `rotate(${a.hour}deg) scale(0.5, 0.75)`; });
      document.querySelectorAll('.clock-hand--minute').forEach(el => { el.style.transform = `rotate(${a.minute}deg) scale(0.5, 0.6)`; });
    }
    setInterval(updateClockHands, 1000);

    function createClock(left, row) {
      const clock = document.createElement('button');
      clock.classList.add('clock');
      clock.dataset.clockId = 'c' + (++clockIdSeq);
      clock.setAttribute('type', 'button');
      setClockPos(clock, left, row);
      clock.setAttribute('aria-label', 'Clock');
      const face = document.createElement('img');
      face.className = 'clock-face';
      face.src = 'assets/clock.png';
      face.alt = '';
      clock.appendChild(face);
      makeClockHands().forEach(hand => clock.appendChild(hand));
      clock.addEventListener('click', (e) => {
        if (suppressClockClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail
        if (isKeyboard) { openClockMenu(clock); return; }
        // Route the click to whatever's artwork was
        // actually clicked, like the cans do: the clock
        // itself does nothing, a can, bin or plant under
        // the clock's clear canvas takes the click instead.
        const clickedClock = clockAtPoint(e.clientX, e.clientY);
        if (clickedClock) { openClockMenu(clickedClock); return; }
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return;
        if (selectShelfForAdjust(e)) return;
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (hangingAtPoint(e.clientX, e.clientY)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      stageEl.appendChild(clock);
      clocks.push(clock);
      wireClockDrag(clock);
      return clock;
    }

    function addClock() {
      const spot = findClockSpot();
      if (!spot) return null;
      return createClock(spot.left, spot.row);
    }

    function removeClock(clock) {
      for (const rider of ridersOf(clock)) unstackItem(rider); // stand where they were
      const i = clocks.indexOf(clock);
      if (i >= 0) clocks.splice(i, 1);
      clock.remove();
    }

    // Removes a clock from the shelf for good. Only
    // called from a drop on the delete marker. Its price
    // is refunded into today's tally (at his word).
    function deleteClock(clock) {
      refundShopPrice('clock', clock);
      removeClock(clock);
      updateDewDrops(); // the pill count rises at once
      saveGarden();
    }

    // ---------- Drag-and-drop clocks (like the cans) ----------
    let clockDragState = null;
    let suppressClockClick = false;
    function armClockClickSuppression() {
      suppressClockClick = true;
    }

    function clockDesignDelta(e) {
      const w = clockDragState.stageRect.width || 1;
      const h = clockDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - clockDragState.startClientX) * (256 / w),
        dy: (e.clientY - clockDragState.startClientY) * (144 / h),
      };
    }

    function beginClockDrag(clock, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(clock, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressShelfClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      clockDragState = {
        clock,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getClockPos(clock),
        wasStackedOn: clock.dataset.stackedOn || null,
        wasUnderShelf: clock.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(clock),
        stageRect,
      };
      try { clock.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function moveClockDrag(e) {
      if (!clockDragState) return;
      const { dx, dy } = clockDesignDelta(e);
      if (!clockDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const clock = clockDragState.clock;
      const orig = clockDragState.origPos;
      if (!clockDragState.moved) {
        clockDragState.moved = true;
        armClockClickSuppression();
        closePlantDetailsModal();
        clock.classList.add('is-dragging');
        clock.style.zIndex = 50;
        // Same rule as the pots: no delete marker during
        // the intro tutorial.
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(clockDragState) + CLOCK_INK.y);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          clockDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const left = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(orig.left + dx)));
      const row = dragRow(getClockPos(clock).row, clockDragState.startDesignY + dy);
      // Slides along / snaps onto a carrier like any
      // rider; its own rider stays glued on top.
      applyDragStackSnap(clock, left, row, setClockPos, clockSpotFree, clockDragState.startDesignY + dy);
      liftRiderChain(clock);
      if (clockDragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(clockDragState) + CLOCK_INK.y);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = clockDragState.startDesignX + dx;
        const py = clockDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        clockDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endClockDrag(cancelled, e) {
      if (!clockDragState) return;
      const state = clockDragState;
      clockDragState = null;
      const clock = state.clock;
      // The bins' fast-flick case: no pointermove events,
      // but the release landed far from the press.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      clock.classList.remove('is-dragging', 'is-blocked');
      unliftRiders();
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) restoreDragOrigin(clock, state, setClockPos);
        return; // plain click — a clock just tells the time
      }
      armClockClickSuppression();
      if (state.deleteArmed) {
        deleteClock(clock);
        return;
      }
      const pos = getClockPos(clock);
      const target = clock.dataset.stackedOn ? pos
        : tryStackOnCarrier(clock, pos.left, pos.row) || resolveClockDrop(pos.left, pos.row, clock);
      if (!target) {
        restoreDragOrigin(clock, state, setClockPos); // row full — snap back
        return;
      }
      setClockPos(clock, target.left, target.row);
      if (clock.dataset.stackedOn) clock.style.zIndex = stackedZ(clock, target.row);
      recordMove('clock', clock, state.origPos, target);
      saveGarden();
    }

    function wireClockDrag(clock) {
      clock.addEventListener('pointerdown', (e) => {
        // Only a press on a clock's face starts a clock
        // drag — routed to the clock actually under the
        // pointer.
        const target = clockAtPoint(e.clientX, e.clientY);
        if (target) { beginClockDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there — dew first, then a can, a bin
        // or a pot, exactly like pressing the shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const lamp = lampAtPoint(e.clientX, e.clientY);
        if (lamp) { beginLampDrag(lamp, e); return; }
        const shelf = shelfAtPoint(e.clientX, e.clientY);
        if (shelf) { beginShelfDrag(shelf, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const banner = bannerAtPoint(e.clientX, e.clientY);
        if (banner) { beginBannerDrag(banner, e); return; }
        const hanging = hangingAtPoint(e.clientX, e.clientY);
        if (hanging) { beginHangingDrag(hanging, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      clock.addEventListener('pointermove', (e) => {
        if (clockDragState && clockDragState.clock === clock) moveClockDrag(e);
      });
      clock.addEventListener('pointerup', (e) => {
        if (clockDragState && clockDragState.clock === clock) endClockDrag(false, e);
      });
      clock.addEventListener('pointercancel', () => {
        if (clockDragState && clockDragState.clock === clock) endClockDrag(true);
      });
      clock.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getClockPos(clock);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(POT_MAX_LEFT, pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        if (row !== pos.row) {
          const target = resolveClockDrop(left, row, clock);
          if (!target) return;
          setClockPos(clock, target.left, target.row);
        } else {
          if (!clockSpotFree(left, row, clock)) return;
          setClockPos(clock, left, row);
        }
        saveGarden();
      });
    }

    // ---------- Candles: a fifth shelf item ----------
    // Bought in the shop for 2 of today's dew drops. A
    // candle is a shelf item exactly like a clock, minus
    // the function: it sits on a shelf row, drags with
    // the same rules (delete X included), blocks and is
    // blocked by pots, bins, cans and clocks, and rides
    // the garden bundle. His candle.png is a 16x16
    // sprite (ink 3x14 at (6,2)) shown at x1, centred in
    // the 32x32 box and flush with its bottom, so its
    // ink lands at (14, 18), 3x14..
    const CANDLE_INK = { x: 14, y: 18, w: 3, h: 14 };

    function getCandlePos(candle) {
      return { left: Number(candle.dataset.candleLeft) || 0, row: candle.dataset.candleRow || 'top' };
    }

    function setCandlePos(candle, left, row) {
      candle.dataset.candleLeft = String(left);
      syncStackDx(candle, left);
      validateUnder(candle, left, row);
      candle.dataset.candleRow = row;
      candle.style.left = `calc(${left}px * var(--scale))`;
      candle.style.top = `calc(${SLOT_ROW_TOP[row] + effectiveStackDy(candle)}px * var(--scale))`;
      candle.style.zIndex = itemLayerZ(candle, row); // normal item tier, glow on the same layer
      placeCandleGlow(candle, left, row, 18);
    }

    function candleSpotFree(left, row, exceptCandle) {
      return shelfSpotFree(CANDLE_INK, left, row, exceptCandle);
    }

    // Resolve a candle drop like a clock drop: the point
    // itself if free, else the nearest free spot on the
    // row, else null (row full — the candle snaps back).
    function resolveCandleDrop(left, row, candle) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(left)));
      if (candleSpotFree(lo, row, candle)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && candleSpotFree(lo - d, row, candle)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && candleSpotFree(lo + d, row, candle)) return { left: lo + d, row };
      }
      return null;
    }

    // The first free designed slot, then the nearest free
    // spot to the first slot — the clocks' search, with
    // the candle's own blocking.
    function findCandleSpot() {
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (candleSpotFree(left, row)) return { left, row };
        }
      }
      for (const row of ['top', 'bottom']) {
        const lo = SLOT_COL_LEFT[0];
        for (let d = 0; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
          if (lo - d >= POT_MIN_LEFT && candleSpotFree(lo - d, row)) return { left: lo - d, row };
          if (lo + d <= POT_MAX_LEFT && candleSpotFree(lo + d, row)) return { left: lo + d, row };
        }
      }
      return null; // both shelves are full
    }

    // Presses and clicks count only on the candle's
    // artwork, like the clock's face — the rest of the
    // box is clear canvas and lets whatever is beneath
    // take the press.
    function pointInCandleInk(candle, designX, designY) {
      const pos = getCandlePos(candle);
      const x = designX - pos.left;
      const y = designY - (SLOT_ROW_TOP[pos.row] + effectiveStackDy(candle));
      return x >= CANDLE_INK.x && x <= CANDLE_INK.x + CANDLE_INK.w && y >= CANDLE_INK.y && y <= CANDLE_INK.y + CANDLE_INK.h;
    }

    // The topmost candle whose artwork contains the
    // client point, or null. Later candles paint above
    // earlier ones.
    function candleAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = candles.length - 1; i >= 0; i--) {
        if (pointInCandleInk(candles[i], designX, designY)) return candles[i];
      }
      return null;
    }

    // One animated flame element, shared by both candles
    // and the shop.
    function makeCandleFlame() {
      const flame = document.createElement('div');
      flame.className = 'candle-flame';
      return flame;
    }

    // The shelf glow: its own element over the items,
    // centred on the flame, following the candle. It
    // lives in a clip layer cut at the background
    // shelf board of its row — row top + the 32-unit
    // item box, y 53 on the top row and y 113 on the
    // bottom row — so the glow never reaches below
    // the drawn shelf (his word), however high a
    // stack or a front-of-shelf spot raises the
    // source. The clip follows the row, not the
    // source height.
    // The layer any shelf item paints on: row tier,
    // its carrier's layer when stacked on one (his
    // word), one up standing in front of a shelf.
    function itemLayerZ(el, row) {
      return el.dataset.stackedOn ? stackedZ(el, row)
        : el.dataset.underShelf ? underZ(el, row)
        : (row === 'top' ? '3' : '13');
    }

    // Glow and source share a layer (his word): the
    // clip takes the source's current tier. Syncing
    // the tier never reorders the DOM — that was
    // pushing candles/lamps to the front on every
    // render and carrier move (his report). Their
    // order within the tier is decided by when they
    // were moved, like every other item: only an
    // actual place/move/drop of the source itself
    // re-appends clip then source (glow over the
    // neighbours it shines on, source over its own
    // glow), so an item moved later paints over
    // them and they paint over it once moved again.
    // Candles don't shine on candles (his word), by
    // DOM order alone: within each tier, every candle
    // / short-candle glow clip sits before every
    // candle / short-candle element, so candle
    // sprites (flame included) always paint over
    // candle glow. (A cut-out mask was tried first
    // and removed the glow entirely in his browser.)
    // Only clips ever move, and only backwards to
    // just before the earliest candle in their tier:
    // candles themselves never move for this, so a
    // candle is never pushed over a non-candle item
    // moved later than it, and layering against
    // everything else keeps its move recency. The
    // price, with several candles in a tier: a later
    // candle's clip retreats behind items placed
    // after the earliest candle, so its glow may not
    // reach those — inherent to one DOM order, since
    // the clip can't pass the earliest candle. Lamp
    // glow is untouched: he said candles, so a lamp
    // still lights them. Cross-tier glow (a
    // front-of-shelf candle at tier 14 over a plain
    // candle at 13) is decided by z-index, not DOM
    // order, and can still tint.
    function orderCandleGlowClips() {
      const els = [...candles, ...shortCandles];
      if (!els.length) return;
      const kids = [...stageEl.children];
      const pos = (el) => kids.lastIndexOf(el);
      const tiers = new Map();
      for (const el of els) {
        const z = String(el.style.zIndex || '');
        if (!tiers.has(z)) tiers.set(z, []);
        tiers.get(z).push(el);
      }
      for (const [z, tierEls] of tiers) {
        const earliest = tierEls.reduce((a, b) => (pos(a) <= pos(b) ? a : b));
        const clips = tierEls.map(el => el._glowClipEl).filter(Boolean)
          .sort((a, b) => pos(a) - pos(b));
        // Only clips sitting after some candle in the
        // tier offend; move just those, keeping their
        // relative order, to before the earliest
        // candle. Already-ordered clips stay put, so
        // a single candle's glow keeps shining over
        // the neighbours its last move put it over.
        for (const clip of clips) {
          if (pos(clip) > pos(earliest)) stageEl.insertBefore(clip, earliest);
        }
      }
    }
    function syncGlowLayer(el) {
      if (!el._glowClipEl) return;
      const z = String(el.style.zIndex || '');
      if (z) {
        el._glowClipEl.style.zIndex = z;
        if (el._glowEl) el._glowEl.style.zIndex = z;
      }
      // A tier change can drop a clip into a tier
      // where a candle sits before it; re-checking
      // here covers renders, carrier moves and
      // stacking alike. It only ever moves clips
      // backwards, never candles to the front.
      orderCandleGlowClips();
    }
    function bringGlowSourceFront(el) {
      if (!el._glowClipEl) return;
      syncGlowLayer(el);
      const active = document.activeElement;
      stageEl.appendChild(el._glowClipEl);
      stageEl.appendChild(el);
      orderCandleGlowClips(); // clip back before any earlier candle
      if (active === el && document.activeElement !== el && el.focus) el.focus();
    }

    function makeGlowClip(glow) {
      const clip = document.createElement('div');
      clip.className = 'glow-clip';
      clip.appendChild(glow);
      return clip;
    }

    function placeGlowClip(clip, row) {
      if (!clip) return;
      // Board top is the row base (53/113); glow
      // stays visible 1 unit below it (his word).
      clip.style.height = `calc(${SLOT_ROW_TOP[row] + 33}px * var(--scale))`;
    }

    function makeCandleGlow() {
      const glow = document.createElement('div');
      glow.className = 'candle-glow';
      return glow;
    }

    function placeCandleGlow(candle, left, row, flameTop) {
      if (!candle._glowEl) return;
      placeGlowClip(candle._glowClipEl, row);
      candle._glowEl.style.left = `calc(${left + 15.5}px * var(--scale))`;
      candle._glowEl.style.top = `calc(${SLOT_ROW_TOP[row] + effectiveStackDy(candle) + flameTop + 2.5}px * var(--scale))`;
      syncGlowLayer(candle); // tier + clip-before-candles order
    }

    function createCandle(left, row) {
      const candle = document.createElement('button');
      candle.classList.add('candle');
      candle.setAttribute('type', 'button');
      setCandlePos(candle, left, row);
      candle.setAttribute('aria-label', 'Candle');
      candle.addEventListener('click', (e) => {
        if (suppressCandleClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail
        if (isKeyboard) return; // a candle is just decoration
        // Route the click to whatever's artwork was
        // actually clicked, like the clocks do: the candle
        // itself does nothing, a can, bin or plant under
        // the candle's clear canvas takes the click instead.
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (clockAtPoint(e.clientX, e.clientY)) return;
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return;
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (hangingAtPoint(e.clientX, e.clientY)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      candle.appendChild(makeCandleFlame());
      candle._glowEl = makeCandleGlow();
      candle._glowClipEl = makeGlowClip(candle._glowEl);
      stageEl.appendChild(candle._glowClipEl);
      placeCandleGlow(candle, left, row, 18);
      stageEl.appendChild(candle);
      candles.push(candle);
      orderCandleGlowClips(); // its clip before earlier candles
      wireCandleDrag(candle);
      return candle;
    }

    function addCandle() {
      const spot = findCandleSpot();
      if (!spot) return null;
      return createCandle(spot.left, spot.row);
    }

    function removeCandle(candle) {
      const i = candles.indexOf(candle);
      if (i >= 0) candles.splice(i, 1);
      if (candle._glowClipEl) candle._glowClipEl.remove();
      candle.remove();
    }

    // Removes a candle from the shelf for good. Only
    // called from a drop on the delete marker. Its price
    // is refunded into today's tally (at his word).
    function deleteCandle(candle) {
      refundShopPrice('candle', candle);
      removeCandle(candle);
      updateDewDrops(); // the pill count rises at once
      saveGarden();
    }

    // ---------- Drag-and-drop candles (like the clocks) ----------
    let candleDragState = null;
    let suppressCandleClick = false;
    function armCandleClickSuppression() {
      suppressCandleClick = true;
    }

    function candleDesignDelta(e) {
      const w = candleDragState.stageRect.width || 1;
      const h = candleDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - candleDragState.startClientX) * (256 / w),
        dy: (e.clientY - candleDragState.startClientY) * (144 / h),
      };
    }

    function beginCandleDrag(candle, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(candle, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressCandleClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      candleDragState = {
        candle,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getCandlePos(candle),
        wasStackedOn: candle.dataset.stackedOn || null,
        wasUnderShelf: candle.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(candle),
        stageRect,
      };
      try { candle.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function moveCandleDrag(e) {
      if (!candleDragState) return;
      const { dx, dy } = candleDesignDelta(e);
      if (!candleDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const candle = candleDragState.candle;
      const orig = candleDragState.origPos;
      if (!candleDragState.moved) {
        candleDragState.moved = true;
        armCandleClickSuppression();
        closePlantDetailsModal();
        candle.classList.add('is-dragging');
        candle.style.zIndex = 50;
        // Same rule as the pots: no delete marker during
        // the intro tutorial.
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(candleDragState) + CANDLE_INK.y);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          candleDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const left = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(orig.left + dx)));
      const row = dragRow(getCandlePos(candle).row, candleDragState.startDesignY + dy);
      applyDragStackSnap(candle, left, row, setCandlePos, candleSpotFree, candleDragState.startDesignY + dy);
      if (candleDragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(candleDragState) + CANDLE_INK.y);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = candleDragState.startDesignX + dx;
        const py = candleDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        candleDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endCandleDrag(cancelled, e) {
      if (!candleDragState) return;
      const state = candleDragState;
      candleDragState = null;
      const candle = state.candle;
      // The bins' fast-flick case: no pointermove events,
      // but the release landed far from the press.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      candle.classList.remove('is-dragging', 'is-blocked');
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) restoreDragOrigin(candle, state, setCandlePos);
        return; // plain click — a candle is just decoration
      }
      armCandleClickSuppression();
      if (state.deleteArmed) {
        deleteCandle(candle);
        return;
      }
      const pos = getCandlePos(candle);
      const target = candle.dataset.stackedOn ? pos
        : tryStackOnCarrier(candle, pos.left, pos.row) || resolveCandleDrop(pos.left, pos.row, candle);
      if (!target) {
        restoreDragOrigin(candle, state, setCandlePos); // row full — snap back
        return;
      }
      setCandlePos(candle, target.left, target.row);
      if (candle.dataset.stackedOn) candle.style.zIndex = stackedZ(candle, target.row);
      bringGlowSourceFront(candle); // just moved: front of its tier
      recordMove('candle', candle, state.origPos, target);
      saveGarden();
    }

    function wireCandleDrag(candle) {
      candle.addEventListener('pointerdown', (e) => {
        // Only a press on a candle's artwork starts a
        // candle drag — routed to the candle actually
        // under the pointer.
        const target = candleAtPoint(e.clientX, e.clientY);
        if (target) { beginCandleDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there — dew first, then a can, a
        // clock, a bin or a pot, exactly like pressing
        // the shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const lamp = lampAtPoint(e.clientX, e.clientY);
        if (lamp) { beginLampDrag(lamp, e); return; }
        const shelf = shelfAtPoint(e.clientX, e.clientY);
        if (shelf) { beginShelfDrag(shelf, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const banner = bannerAtPoint(e.clientX, e.clientY);
        if (banner) { beginBannerDrag(banner, e); return; }
        const hanging = hangingAtPoint(e.clientX, e.clientY);
        if (hanging) { beginHangingDrag(hanging, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      candle.addEventListener('pointermove', (e) => {
        if (candleDragState && candleDragState.candle === candle) moveCandleDrag(e);
      });
      candle.addEventListener('pointerup', (e) => {
        if (candleDragState && candleDragState.candle === candle) endCandleDrag(false, e);
      });
      candle.addEventListener('pointercancel', () => {
        if (candleDragState && candleDragState.candle === candle) endCandleDrag(true);
      });
      candle.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getCandlePos(candle);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(POT_MAX_LEFT, pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        if (row !== pos.row) {
          const target = resolveCandleDrop(left, row, candle);
          if (!target) return;
          setCandlePos(candle, target.left, target.row);
        } else {
          if (!candleSpotFree(left, row, candle)) return;
          setCandlePos(candle, left, row);
        }
        bringGlowSourceFront(candle); // just moved
        saveGarden();
      });
    }


    // ---------- Short candles: a sixth shelf item ----------
    // Bought in the shop for 2 of today's dew drops. A
    // short candle is a shelf item exactly like a clock,
    // minus the function: it sits on a shelf row, drags
    // with the same rules (delete X included), blocks
    // and is blocked by everything else, and rides the
    // garden bundle. His candle-short.png is a 16x16
    // sprite (ink 5x11 at (5,5)) shown at x1, centred in
    // the 32x32 box and flush with its bottom, so its
    // ink lands at (13, 21), 5x11..
    const SHORT_CANDLE_INK = { x: 13, y: 21, w: 5, h: 11 };

    function getShortCandlePos(shortCandle) {
      return { left: Number(shortCandle.dataset.shortCandleLeft) || 0, row: shortCandle.dataset.shortCandleRow || 'top' };
    }

    function setShortCandlePos(shortCandle, left, row) {
      shortCandle.dataset.shortCandleLeft = String(left);
      syncStackDx(shortCandle, left);
      validateUnder(shortCandle, left, row);
      shortCandle.dataset.shortCandleRow = row;
      shortCandle.style.left = `calc(${left}px * var(--scale))`;
      shortCandle.style.top = `calc(${SLOT_ROW_TOP[row] + effectiveStackDy(shortCandle)}px * var(--scale))`;
      shortCandle.style.zIndex = itemLayerZ(shortCandle, row); // normal item tier, glow on the same layer
      placeCandleGlow(shortCandle, left, row, 21);
    }

    function shortCandleSpotFree(left, row, exceptShortCandle) {
      return shelfSpotFree(SHORT_CANDLE_INK, left, row, exceptShortCandle);
    }

    // Resolve a shortCandle drop like a clock drop: the point
    // itself if free, else the nearest free spot on the
    // row, else null (row full — the shortCandle snaps back).
    function resolveShortCandleDrop(left, row, shortCandle) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(left)));
      if (shortCandleSpotFree(lo, row, shortCandle)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && shortCandleSpotFree(lo - d, row, shortCandle)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && shortCandleSpotFree(lo + d, row, shortCandle)) return { left: lo + d, row };
      }
      return null;
    }

    // The first free designed slot, then the nearest free
    // spot to the first slot — the clocks' search, with
    // the shortCandle's own blocking.
    function findShortCandleSpot() {
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (shortCandleSpotFree(left, row)) return { left, row };
        }
      }
      for (const row of ['top', 'bottom']) {
        const lo = SLOT_COL_LEFT[0];
        for (let d = 0; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
          if (lo - d >= POT_MIN_LEFT && shortCandleSpotFree(lo - d, row)) return { left: lo - d, row };
          if (lo + d <= POT_MAX_LEFT && shortCandleSpotFree(lo + d, row)) return { left: lo + d, row };
        }
      }
      return null; // both shelves are full
    }

    // Presses and clicks count only on the shortCandle's
    // artwork, like the clock's face — the rest of the
    // box is clear canvas and lets whatever is beneath
    // take the press.
    function pointInShortCandleInk(shortCandle, designX, designY) {
      const pos = getShortCandlePos(shortCandle);
      const x = designX - pos.left;
      const y = designY - (SLOT_ROW_TOP[pos.row] + effectiveStackDy(shortCandle));
      return x >= SHORT_CANDLE_INK.x && x <= SHORT_CANDLE_INK.x + SHORT_CANDLE_INK.w && y >= SHORT_CANDLE_INK.y && y <= SHORT_CANDLE_INK.y + SHORT_CANDLE_INK.h;
    }

    // The topmost shortCandle whose artwork contains the
    // client point, or null. Later shortCandles paint above
    // earlier ones.
    function shortCandleAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = shortCandles.length - 1; i >= 0; i--) {
        if (pointInShortCandleInk(shortCandles[i], designX, designY)) return shortCandles[i];
      }
      return null;
    }

    function createShortCandle(left, row) {
      const shortCandle = document.createElement('button');
      shortCandle.classList.add('candle-short');
      shortCandle.setAttribute('type', 'button');
      setShortCandlePos(shortCandle, left, row);
      shortCandle.setAttribute('aria-label', 'Short candle');
      shortCandle.addEventListener('click', (e) => {
        if (suppressShortCandleClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail
        if (isKeyboard) return; // a shortCandle is just decoration
        // Route the click to whatever's artwork was
        // actually clicked, like the clocks do: the shortCandle
        // itself does nothing, a can, bin or plant under
        // the shortCandle's clear canvas takes the click instead.
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return;
        if (clockAtPoint(e.clientX, e.clientY)) return;
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (hangingAtPoint(e.clientX, e.clientY)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      shortCandle.appendChild(makeCandleFlame());
      shortCandle._glowEl = makeCandleGlow();
      shortCandle._glowClipEl = makeGlowClip(shortCandle._glowEl);
      stageEl.appendChild(shortCandle._glowClipEl);
      placeCandleGlow(shortCandle, left, row, 21);
      stageEl.appendChild(shortCandle);
      shortCandles.push(shortCandle);
      orderCandleGlowClips(); // its clip before earlier candles
      wireShortCandleDrag(shortCandle);
      return shortCandle;
    }

    function addShortCandle() {
      const spot = findShortCandleSpot();
      if (!spot) return null;
      return createShortCandle(spot.left, spot.row);
    }

    function removeShortCandle(shortCandle) {
      const i = shortCandles.indexOf(shortCandle);
      if (i >= 0) shortCandles.splice(i, 1);
      if (shortCandle._glowClipEl) shortCandle._glowClipEl.remove();
      shortCandle.remove();
    }

    // Removes a shortCandle from the shelf for good. Only
    // called from a drop on the delete marker. Its price
    // is refunded into today's tally (at his word).
    function deleteShortCandle(shortCandle) {
      refundShopPrice('candleshort', shortCandle);
      removeShortCandle(shortCandle);
      updateDewDrops(); // the pill count rises at once
      saveGarden();
    }

    // ---------- Drag-and-drop shortCandles (like the clocks) ----------
    let shortCandleDragState = null;
    let suppressShortCandleClick = false;
    function armShortCandleClickSuppression() {
      suppressShortCandleClick = true;
    }

    function shortCandleDesignDelta(e) {
      const w = shortCandleDragState.stageRect.width || 1;
      const h = shortCandleDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - shortCandleDragState.startClientX) * (256 / w),
        dy: (e.clientY - shortCandleDragState.startClientY) * (144 / h),
      };
    }

    function beginShortCandleDrag(shortCandle, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(shortCandle, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressShortCandleClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      shortCandleDragState = {
        shortCandle,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getShortCandlePos(shortCandle),
        wasStackedOn: shortCandle.dataset.stackedOn || null,
        wasUnderShelf: shortCandle.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(shortCandle),
        stageRect,
      };
      try { shortCandle.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function moveShortCandleDrag(e) {
      if (!shortCandleDragState) return;
      const { dx, dy } = shortCandleDesignDelta(e);
      if (!shortCandleDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const shortCandle = shortCandleDragState.shortCandle;
      const orig = shortCandleDragState.origPos;
      if (!shortCandleDragState.moved) {
        shortCandleDragState.moved = true;
        armShortCandleClickSuppression();
        closePlantDetailsModal();
        shortCandle.classList.add('is-dragging');
        shortCandle.style.zIndex = 50;
        // Same rule as the pots: no delete marker during
        // the intro tutorial.
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(shortCandleDragState) + SHORT_CANDLE_INK.y);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          shortCandleDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const left = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(orig.left + dx)));
      const row = dragRow(getShortCandlePos(shortCandle).row, shortCandleDragState.startDesignY + dy);
      applyDragStackSnap(shortCandle, left, row, setShortCandlePos, shortCandleSpotFree, shortCandleDragState.startDesignY + dy);
      if (shortCandleDragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(shortCandleDragState) + SHORT_CANDLE_INK.y);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = shortCandleDragState.startDesignX + dx;
        const py = shortCandleDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        shortCandleDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endShortCandleDrag(cancelled, e) {
      if (!shortCandleDragState) return;
      const state = shortCandleDragState;
      shortCandleDragState = null;
      const shortCandle = state.shortCandle;
      // The bins' fast-flick case: no pointermove events,
      // but the release landed far from the press.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      shortCandle.classList.remove('is-dragging', 'is-blocked');
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) restoreDragOrigin(shortCandle, state, setShortCandlePos);
        return; // plain click — a shortCandle is just decoration
      }
      armShortCandleClickSuppression();
      if (state.deleteArmed) {
        deleteShortCandle(shortCandle);
        return;
      }
      const pos = getShortCandlePos(shortCandle);
      const target = shortCandle.dataset.stackedOn ? pos
        : tryStackOnCarrier(shortCandle, pos.left, pos.row) || resolveShortCandleDrop(pos.left, pos.row, shortCandle);
      if (!target) {
        restoreDragOrigin(shortCandle, state, setShortCandlePos); // row full — snap back
        return;
      }
      setShortCandlePos(shortCandle, target.left, target.row);
      if (shortCandle.dataset.stackedOn) shortCandle.style.zIndex = stackedZ(shortCandle, target.row);
      bringGlowSourceFront(shortCandle); // just moved: front of its tier
      recordMove('shortCandle', shortCandle, state.origPos, target);
      saveGarden();
    }

    function wireShortCandleDrag(shortCandle) {
      shortCandle.addEventListener('pointerdown', (e) => {
        // Only a press on a shortCandle's artwork starts a
        // shortCandle drag — routed to the shortCandle actually
        // under the pointer.
        const target = shortCandleAtPoint(e.clientX, e.clientY);
        if (target) { beginShortCandleDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there — dew first, then a can, a
        // clock, a bin or a pot, exactly like pressing
        // the shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const banner = bannerAtPoint(e.clientX, e.clientY);
        if (banner) { beginBannerDrag(banner, e); return; }
        const hanging = hangingAtPoint(e.clientX, e.clientY);
        if (hanging) { beginHangingDrag(hanging, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      shortCandle.addEventListener('pointermove', (e) => {
        if (shortCandleDragState && shortCandleDragState.shortCandle === shortCandle) moveShortCandleDrag(e);
      });
      shortCandle.addEventListener('pointerup', (e) => {
        if (shortCandleDragState && shortCandleDragState.shortCandle === shortCandle) endShortCandleDrag(false, e);
      });
      shortCandle.addEventListener('pointercancel', () => {
        if (shortCandleDragState && shortCandleDragState.shortCandle === shortCandle) endShortCandleDrag(true);
      });
      shortCandle.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getShortCandlePos(shortCandle);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(POT_MAX_LEFT, pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        if (row !== pos.row) {
          const target = resolveShortCandleDrop(left, row, shortCandle);
          if (!target) return;
          setShortCandlePos(shortCandle, target.left, target.row);
        } else {
          if (!shortCandleSpotFree(left, row, shortCandle)) return;
          setShortCandlePos(shortCandle, left, row);
        }
        bringGlowSourceFront(shortCandle); // just moved
        saveGarden();
      });
    }



    // ---------- Dried flowers: wall decoration ----------
    // Bought in the shop for 7 of today's dew drops. The
    // dried flowers hang anywhere on the wall (his
    // word), like the triangle banner: no shelf snap,
    // no blocking either way — they drag freely in both
    // directions and stay where they are dropped,
    // behind the pots. His dried-flowers.png is a 32x48
    // sprite (ink 21x29 at (6,18)) shown at x1; the ink
    // is kept on the stage.
    const DRIED_FLOWERS_INK = { x: 6, y: 18, w: 21, h: 29 };
    const DRIED_FLOWERS_MIN_LEFT = -DRIED_FLOWERS_INK.x;
    const DRIED_FLOWERS_MAX_LEFT = 256 - DRIED_FLOWERS_INK.x - DRIED_FLOWERS_INK.w;
    const DRIED_FLOWERS_MIN_TOP = -DRIED_FLOWERS_INK.y;
    const DRIED_FLOWERS_MAX_TOP = 144 - DRIED_FLOWERS_INK.y - DRIED_FLOWERS_INK.h;

    function getDriedFlowersPos(flowers) {
      return {
        left: Number(flowers.dataset.driedFlowersLeft),
        top: Number(flowers.dataset.driedFlowersTop),
      };
    }

    function setDriedFlowersPos(flowers, left, top) {
      flowers.dataset.driedFlowersLeft = String(left);
      flowers.dataset.driedFlowersTop = String(top);
      flowers.style.left = `calc(${left}px * var(--scale))`;
      flowers.style.top = `calc(${top}px * var(--scale))`;
    }

    function clampDriedFlowersPos(left, top) {
      return {
        left: Math.max(DRIED_FLOWERS_MIN_LEFT, Math.min(DRIED_FLOWERS_MAX_LEFT, Math.round(left))),
        top: Math.max(DRIED_FLOWERS_MIN_TOP, Math.min(DRIED_FLOWERS_MAX_TOP, Math.round(top))),
      };
    }

    // Presses and clicks count only on the dried
    // flowers' artwork, like the banner's — the rest of
    // the box is clear canvas and lets whatever is
    // beneath take the press.
    function pointInDriedFlowersInk(flowers, designX, designY) {
      const pos = getDriedFlowersPos(flowers);
      return designX >= pos.left + DRIED_FLOWERS_INK.x && designX < pos.left + DRIED_FLOWERS_INK.x + DRIED_FLOWERS_INK.w &&
        designY >= pos.top + DRIED_FLOWERS_INK.y && designY < pos.top + DRIED_FLOWERS_INK.y + DRIED_FLOWERS_INK.h;
    }

    // The topmost dried flowers whose artwork contains
    // the client point, or null. Later ones paint above
    // earlier ones.
    function driedFlowersAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = driedFlowers.length - 1; i >= 0; i--) {
        if (pointInDriedFlowersInk(driedFlowers[i], designX, designY)) return driedFlowers[i];
      }
      return null;
    }

    let driedFlowersDragState = null;
    let suppressDriedFlowersClick = false;

    function armDriedFlowersClickSuppression() {
      suppressDriedFlowersClick = true;
      setTimeout(() => { suppressDriedFlowersClick = false; }, 350);
    }

    function beginDriedFlowersDrag(flowers, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(flowers, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressCandleClick = false;
      suppressShortCandleClick = false;
      suppressBannerClick = false;
      suppressDriedFlowersClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      driedFlowersDragState = {
        flowers,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getDriedFlowersPos(flowers),
        stageRect,
      };
      try { flowers.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function driedFlowersDesignDelta(e) {
      const w = driedFlowersDragState.stageRect.width || 1;
      const h = driedFlowersDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - driedFlowersDragState.startClientX) * (256 / w),
        dy: (e.clientY - driedFlowersDragState.startClientY) * (144 / h),
      };
    }

    // The delete X floats 8 units above the dried
    // flowers' ink, like every item — unless they hang
    // too high for that (ink top under 14), when it
    // mirrors below them instead of off the stage, like
    // the banner's.
    function driedFlowersDeleteBox(orig) {
      const inkTop = orig.top + DRIED_FLOWERS_INK.y;
      if (inkTop >= 14) return deleteXBox({ left: orig.left }, inkTop);
      const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
      return {
        left: orig.left + 16 - DELETE_X_SIZE / 2,
        top: inkTop + DRIED_FLOWERS_INK.h + 8 - ink,
      };
    }

    function moveDriedFlowersDrag(e) {
      if (!driedFlowersDragState) return;
      const { dx, dy } = driedFlowersDesignDelta(e);
      if (!driedFlowersDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const flowers = driedFlowersDragState.flowers;
      const orig = driedFlowersDragState.origPos;
      if (!driedFlowersDragState.moved) {
        driedFlowersDragState.moved = true;
        armDriedFlowersClickSuppression();
        closePlantDetailsModal();
        flowers.classList.add('is-dragging');
        if (deleteXEl && hasMovedFirstPot) {
          const box = driedFlowersDeleteBox(orig);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          driedFlowersDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const pos = clampDriedFlowersPos(orig.left + dx, orig.top + dy);
      setDriedFlowersPos(flowers, pos.left, pos.top);
      if (driedFlowersDragState.deleteShown) {
        const box = driedFlowersDeleteBox(orig);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = driedFlowersDragState.startDesignX + dx;
        const py = driedFlowersDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        driedFlowersDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endDriedFlowersDrag(cancelled, e) {
      if (!driedFlowersDragState) return;
      const state = driedFlowersDragState;
      driedFlowersDragState = null;
      const flowers = state.flowers;
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      flowers.classList.remove('is-dragging');
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) setDriedFlowersPos(flowers, state.origPos.left, state.origPos.top);
        return; // plain click — dried flowers are just decoration
      }
      armDriedFlowersClickSuppression();
      if (state.deleteArmed) {
        deleteDriedFlowers(flowers);
        return;
      }
      recordMove('driedFlowers', flowers, state.origPos, getDriedFlowersPos(flowers));
      saveGarden(); // they stay where they were dropped
    }

    function wireDriedFlowersDrag(flowers) {
      flowers.addEventListener('pointerdown', (e) => {
        // Only a press on the dried flowers' artwork
        // starts their drag — routed to the ones
        // actually under the pointer.
        const target = driedFlowersAtPoint(e.clientX, e.clientY);
        if (target) { beginDriedFlowersDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there — dew first, then a can, a
        // clock, a bin or a pot, exactly like pressing
        // the shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const lamp = lampAtPoint(e.clientX, e.clientY);
        if (lamp) { beginLampDrag(lamp, e); return; }
        const shelf = shelfAtPoint(e.clientX, e.clientY);
        if (shelf) { beginShelfDrag(shelf, e); return; }
        const banner = bannerAtPoint(e.clientX, e.clientY);
        if (banner) { beginBannerDrag(banner, e); return; }
        const hanging = hangingAtPoint(e.clientX, e.clientY);
        if (hanging) { beginHangingDrag(hanging, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      flowers.addEventListener('pointermove', (e) => {
        if (driedFlowersDragState && driedFlowersDragState.flowers === flowers) moveDriedFlowersDrag(e);
      });
      flowers.addEventListener('pointerup', (e) => {
        if (driedFlowersDragState && driedFlowersDragState.flowers === flowers) endDriedFlowersDrag(false, e);
      });
      flowers.addEventListener('pointercancel', () => {
        if (driedFlowersDragState && driedFlowersDragState.flowers === flowers) endDriedFlowersDrag(true);
      });
      flowers.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getDriedFlowersPos(flowers);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let top = pos.top;
        if (e.key === 'ArrowLeft') left -= step;
        if (e.key === 'ArrowRight') left += step;
        if (e.key === 'ArrowUp') top -= step;
        if (e.key === 'ArrowDown') top += step;
        const clamped = clampDriedFlowersPos(left, top);
        if (clamped.left === pos.left && clamped.top === pos.top) return;
        setDriedFlowersPos(flowers, clamped.left, clamped.top);
        saveGarden();
      });
    }

    function createDriedFlowers(left, top) {
      const flowers = document.createElement('button');
      flowers.classList.add('dried-flowers');
      flowers.setAttribute('type', 'button');
      setDriedFlowersPos(flowers, left, top);
      flowers.setAttribute('aria-label', 'Dried flowers');
      flowers.addEventListener('click', (e) => {
        if (suppressDriedFlowersClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail
        if (isKeyboard) return; // dried flowers are just decoration
        // Route the click to whatever's artwork was
        // actually clicked, like the banner does: the
        // dried flowers themselves do nothing, a can,
        // bin or plant under their clear canvas takes
        // the click instead.
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (clockAtPoint(e.clientX, e.clientY)) return;
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (hangingAtPoint(e.clientX, e.clientY)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      stageEl.appendChild(flowers);
      driedFlowers.push(flowers);
      wireDriedFlowersDrag(flowers);
      return flowers;
    }

    function addDriedFlowers() {
      // Hung centred above the top shelf; drag them anywhere.
      const flowers = createDriedFlowers(112, -10);
      saveGarden();
      return flowers;
    }

    function removeDriedFlowers(flowers) {
      const i = driedFlowers.indexOf(flowers);
      if (i >= 0) driedFlowers.splice(i, 1);
      flowers.remove();
    }

    // Removes the dried flowers from the wall for
    // good. Only called from a drop on the delete
    // marker. Their price is refunded into today's
    // tally (at his word).
    function deleteDriedFlowers(flowers) {
      refundShopPrice('driedflowers', flowers);
      removeDriedFlowers(flowers);
      updateDewDrops(); // the pill count rises at once
      saveGarden();
    }


    // ---------- Triangle banners: wall decoration ----------
    // Bought in the shop for 6 of today's dew drops. A
    // banner hangs anywhere on the wall (his word): no
    // shelf snap, no blocking either way — it drags
    // freely in both directions and stays where it is
    // dropped, behind the pots. His triangle-bannar.png
    // is a 96x48 sprite (ink 85x17 at (6,24)) shown at
    // x1; the ink is kept on the stage.
    const BANNER_INK = { x: 6, y: 24, w: 85, h: 17 };
    const BANNER_MIN_LEFT = -BANNER_INK.x;
    const BANNER_MAX_LEFT = 256 - BANNER_INK.x - BANNER_INK.w;
    const BANNER_MIN_TOP = -BANNER_INK.y;
    const BANNER_MAX_TOP = 144 - BANNER_INK.y - BANNER_INK.h;

    function getBannerPos(banner) {
      return {
        left: Number(banner.dataset.bannerLeft),
        top: Number(banner.dataset.bannerTop),
      };
    }

    function setBannerPos(banner, left, top) {
      banner.dataset.bannerLeft = String(left);
      banner.dataset.bannerTop = String(top);
      banner.style.left = `calc(${left}px * var(--scale))`;
      banner.style.top = `calc(${top}px * var(--scale))`;
    }

    function clampBannerPos(left, top) {
      return {
        left: Math.max(BANNER_MIN_LEFT, Math.min(BANNER_MAX_LEFT, Math.round(left))),
        top: Math.max(BANNER_MIN_TOP, Math.min(BANNER_MAX_TOP, Math.round(top))),
      };
    }

    function pointInBannerInk(banner, designX, designY) {
      const pos = getBannerPos(banner);
      return designX >= pos.left + BANNER_INK.x && designX < pos.left + BANNER_INK.x + BANNER_INK.w &&
        designY >= pos.top + BANNER_INK.y && designY < pos.top + BANNER_INK.y + BANNER_INK.h;
    }

    function bannerAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = banners.length - 1; i >= 0; i--) {
        if (pointInBannerInk(banners[i], designX, designY)) return banners[i];
      }
      return null;
    }

    let bannerDragState = null;
    let suppressBannerClick = false;

    function armBannerClickSuppression() {
      suppressBannerClick = true;
      setTimeout(() => { suppressBannerClick = false; }, 350);
    }

    function beginBannerDrag(banner, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(banner, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressCandleClick = false;
      suppressShortCandleClick = false;
      suppressBannerClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      bannerDragState = {
        banner,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getBannerPos(banner),
        stageRect,
      };
      try { banner.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function bannerDesignDelta(e) {
      const w = bannerDragState.stageRect.width || 1;
      const h = bannerDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - bannerDragState.startClientX) * (256 / w),
        dy: (e.clientY - bannerDragState.startClientY) * (144 / h),
      };
    }

    // The delete X floats 8 units above the banner's
    // ink, like every item — unless the banner hangs too
    // high for that (ink top under 14), when it mirrors
    // below the banner instead of off the stage.
    function bannerDeleteBox(orig) {
      const inkTop = orig.top + BANNER_INK.y;
      if (inkTop >= 14) return deleteXBox({ left: orig.left + 32.5 }, inkTop);
      const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
      return {
        left: orig.left + 32.5 + 16 - DELETE_X_SIZE / 2,
        top: inkTop + BANNER_INK.h + 8 - ink,
      };
    }

    function moveBannerDrag(e) {
      if (!bannerDragState) return;
      const { dx, dy } = bannerDesignDelta(e);
      if (!bannerDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const banner = bannerDragState.banner;
      const orig = bannerDragState.origPos;
      if (!bannerDragState.moved) {
        bannerDragState.moved = true;
        armBannerClickSuppression();
        closePlantDetailsModal();
        banner.classList.add('is-dragging');
        if (deleteXEl && hasMovedFirstPot) {
          const box = bannerDeleteBox(orig);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          bannerDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const pos = clampBannerPos(orig.left + dx, orig.top + dy);
      setBannerPos(banner, pos.left, pos.top);
      if (bannerDragState.deleteShown) {
        const box = bannerDeleteBox(orig);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = bannerDragState.startDesignX + dx;
        const py = bannerDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        bannerDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endBannerDrag(cancelled, e) {
      if (!bannerDragState) return;
      const state = bannerDragState;
      bannerDragState = null;
      const banner = state.banner;
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      banner.classList.remove('is-dragging');
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) setBannerPos(banner, state.origPos.left, state.origPos.top);
        return; // plain click — a banner is just decoration
      }
      armBannerClickSuppression();
      if (state.deleteArmed) {
        deleteBanner(banner);
        return;
      }
      recordMove('banner', banner, state.origPos, getBannerPos(banner));
      saveGarden(); // it stays where it was dropped
    }

    function wireBannerDrag(banner) {
      banner.addEventListener('pointerdown', (e) => {
        const target = bannerAtPoint(e.clientX, e.clientY);
        if (target) { beginBannerDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there, exactly like pressing the
        // shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const lamp = lampAtPoint(e.clientX, e.clientY);
        if (lamp) { beginLampDrag(lamp, e); return; }
        const shelf = shelfAtPoint(e.clientX, e.clientY);
        if (shelf) { beginShelfDrag(shelf, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      banner.addEventListener('pointermove', (e) => {
        if (bannerDragState && bannerDragState.banner === banner) moveBannerDrag(e);
      });
      banner.addEventListener('pointerup', (e) => {
        if (bannerDragState && bannerDragState.banner === banner) endBannerDrag(false, e);
      });
      banner.addEventListener('pointercancel', () => {
        if (bannerDragState && bannerDragState.banner === banner) endBannerDrag(true);
      });
      banner.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getBannerPos(banner);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let top = pos.top;
        if (e.key === 'ArrowLeft') left -= step;
        if (e.key === 'ArrowRight') left += step;
        if (e.key === 'ArrowUp') top -= step;
        if (e.key === 'ArrowDown') top += step;
        const clamped = clampBannerPos(left, top);
        if (clamped.left === pos.left && clamped.top === pos.top) return;
        setBannerPos(banner, clamped.left, clamped.top);
        saveGarden();
      });
    }

    function createBanner(left, top) {
      const banner = document.createElement('button');
      banner.classList.add('banner');
      banner.setAttribute('type', 'button');
      setBannerPos(banner, left, top);
      banner.setAttribute('aria-label', 'Triangle banner');
      banner.addEventListener('click', (e) => {
        if (suppressBannerClick) return;
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return;
        if (isKeyboard) return;
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (clockAtPoint(e.clientX, e.clientY)) return;
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      stageEl.appendChild(banner);
      banners.push(banner);
      wireBannerDrag(banner);
      return banner;
    }

    function addBanner() {
      // Hung centred above the top shelf; drag it anywhere.
      const banner = createBanner(80, -16);
      saveGarden();
      return banner;
    }

    function removeBanner(banner) {
      const i = banners.indexOf(banner);
      if (i >= 0) banners.splice(i, 1);
      banner.remove();
    }

    function deleteBanner(banner) {
      refundShopPrice('banner', banner);
      removeBanner(banner);
      updateDewDrops();
      saveGarden();
    }


    // ---------- Hanging plants: wall decoration ----------
    // Bought in the shop for 10 of today's dew drops. A
    // hanging plant hangs anywhere on the wall (his
    // word, like the banner): no shelf snap, no blocking
    // either way — it drags freely in both directions
    // and stays where it is dropped, behind the pots.
    // His hanging-plant1.png is a 32x72 sprite (ink
    // 23x62 at (5,5)) shown at x1; the ink is kept on
    // the stage.
    const HANGING_INK = { x: 5, y: 5, w: 23, h: 62 };
    const HANGING_MIN_LEFT = -HANGING_INK.x;
    const HANGING_MAX_LEFT = 256 - HANGING_INK.x - HANGING_INK.w;
    const HANGING_MIN_TOP = -HANGING_INK.y;
    const HANGING_MAX_TOP = 144 - HANGING_INK.y - HANGING_INK.h;

    function getHangingPos(hanging) {
      return {
        left: Number(hanging.dataset.hangingLeft),
        top: Number(hanging.dataset.hangingTop),
      };
    }

    function setHangingPos(hanging, left, top) {
      hanging.dataset.hangingLeft = String(left);
      hanging.dataset.hangingTop = String(top);
      hanging.style.left = `calc(${left}px * var(--scale))`;
      hanging.style.top = `calc(${top}px * var(--scale))`;
    }

    function clampHangingPos(left, top) {
      return {
        left: Math.max(HANGING_MIN_LEFT, Math.min(HANGING_MAX_LEFT, Math.round(left))),
        top: Math.max(HANGING_MIN_TOP, Math.min(HANGING_MAX_TOP, Math.round(top))),
      };
    }

    // The sprite's opaque pixels inside its ink box
    // (23x62), so presses through the see-through gaps
    // reach whatever is behind it (his word) — only
    // grabbing actual pixels drags the plant.
    const HANGING_ALPHA = [
      '..........###..........',
      '..........###..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........###.........',
      '..........####.........',
      '..........##...........',
      '...........###.........',
      '............##.........',
      '..........####.........',
      '..........###..........',
      '...........##..........',
      '..........####.........',
      '..........####.........',
      '.........##..##........',
      '.........##..##........',
      '........##....##.......',
      '........##....##.......',
      '.......##......##......',
      '.......##......##......',
      '......##........##.....',
      '.....####...###.##.....',
      '....###########..###...',
      '...##################..',
      '.#####################.',
      '######################.',
      '#######################',
      '###################.###',
      '.######################',
      '#######################',
      '####.##############.##.',
      '.#####################.',
      '.######################',
      '..################.####',
      '.######################',
      '.####..##########.###..',
      '..####..########.#####.',
      '..#####...####...#####.',
      '.#######...##....#####.',
      '.#######...##......##..',
      '.######....##.....##...',
      '..##.##....##....##....',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
      '...........##..........',
    ];

    function pointInHangingInk(hanging, designX, designY) {
      const pos = getHangingPos(hanging);
      const x = Math.floor(designX - pos.left - HANGING_INK.x);
      const y = Math.floor(designY - pos.top - HANGING_INK.y);
      if (x < 0 || x >= HANGING_INK.w || y < 0 || y >= HANGING_INK.h) return false;
      return HANGING_ALPHA[y][x] === '#';
    }

    function hangingAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = hangings.length - 1; i >= 0; i--) {
        if (pointInHangingInk(hangings[i], designX, designY)) return hangings[i];
      }
      return null;
    }

    let hangingDragState = null;
    let suppressHangingClick = false;

    function armHangingClickSuppression() {
      suppressHangingClick = true;
      setTimeout(() => { suppressHangingClick = false; }, 350);
    }

    function beginHangingDrag(hanging, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(hanging, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressCandleClick = false;
      suppressShortCandleClick = false;
      suppressBannerClick = false;
      suppressHangingClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      hangingDragState = {
        hanging,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getHangingPos(hanging),
        stageRect,
      };
      try { hanging.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function hangingDesignDelta(e) {
      const w = hangingDragState.stageRect.width || 1;
      const h = hangingDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - hangingDragState.startClientX) * (256 / w),
        dy: (e.clientY - hangingDragState.startClientY) * (144 / h),
      };
    }

    // The delete X floats 8 units above the hanging's
    // ink, like every item — unless the hanging hangs too
    // high for that (ink top under 14), when it mirrors
    // below the plant instead of off the stage.
    function hangingDeleteBox(orig) {
      const inkTop = orig.top + HANGING_INK.y;
      if (inkTop >= 14) return deleteXBox({ left: orig.left }, inkTop);
      const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
      return {
        left: orig.left + 16 - DELETE_X_SIZE / 2,
        top: inkTop + HANGING_INK.h + 8 - ink,
      };
    }

    function moveHangingDrag(e) {
      if (!hangingDragState) return;
      const { dx, dy } = hangingDesignDelta(e);
      if (!hangingDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const hanging = hangingDragState.hanging;
      const orig = hangingDragState.origPos;
      if (!hangingDragState.moved) {
        hangingDragState.moved = true;
        armHangingClickSuppression();
        closePlantDetailsModal();
        hanging.classList.add('is-dragging');
        if (deleteXEl && hasMovedFirstPot) {
          const box = hangingDeleteBox(orig);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          hangingDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const pos = clampHangingPos(orig.left + dx, orig.top + dy);
      setHangingPos(hanging, pos.left, pos.top);
      if (hangingDragState.deleteShown) {
        const box = hangingDeleteBox(orig);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = hangingDragState.startDesignX + dx;
        const py = hangingDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        hangingDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endHangingDrag(cancelled, e) {
      if (!hangingDragState) return;
      const state = hangingDragState;
      hangingDragState = null;
      const hanging = state.hanging;
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      hanging.classList.remove('is-dragging');
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) setHangingPos(hanging, state.origPos.left, state.origPos.top);
        return; // plain click — a hanging is just decoration
      }
      armHangingClickSuppression();
      if (state.deleteArmed) {
        deleteHanging(hanging);
        return;
      }
      recordMove('hanging', hanging, state.origPos, getHangingPos(hanging));
      saveGarden(); // it stays where it was dropped
    }

    function wireHangingDrag(hanging) {
      hanging.addEventListener('pointerdown', (e) => {
        const target = hangingAtPoint(e.clientX, e.clientY);
        if (target) { beginHangingDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there, exactly like pressing the
        // shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const lamp = lampAtPoint(e.clientX, e.clientY);
        if (lamp) { beginLampDrag(lamp, e); return; }
        const shelf = shelfAtPoint(e.clientX, e.clientY);
        if (shelf) { beginShelfDrag(shelf, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      hanging.addEventListener('pointermove', (e) => {
        if (hangingDragState && hangingDragState.hanging === hanging) moveHangingDrag(e);
      });
      hanging.addEventListener('pointerup', (e) => {
        if (hangingDragState && hangingDragState.hanging === hanging) endHangingDrag(false, e);
      });
      hanging.addEventListener('pointercancel', () => {
        if (hangingDragState && hangingDragState.hanging === hanging) endHangingDrag(true);
      });
      hanging.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getHangingPos(hanging);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let top = pos.top;
        if (e.key === 'ArrowLeft') left -= step;
        if (e.key === 'ArrowRight') left += step;
        if (e.key === 'ArrowUp') top -= step;
        if (e.key === 'ArrowDown') top += step;
        const clamped = clampHangingPos(left, top);
        if (clamped.left === pos.left && clamped.top === pos.top) return;
        setHangingPos(hanging, clamped.left, clamped.top);
        saveGarden();
      });
    }

    function createHanging(left, top) {
      const hanging = document.createElement('button');
      hanging.classList.add('hanging');
      hanging.setAttribute('type', 'button');
      setHangingPos(hanging, left, top);
      hanging.setAttribute('aria-label', 'Hanging plant');
      hanging.addEventListener('click', (e) => {
        if (suppressHangingClick) return;
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return;
        if (isKeyboard) return;
        if (hangingAtPoint(e.clientX, e.clientY)) return;
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (clockAtPoint(e.clientX, e.clientY)) return;
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      stageEl.appendChild(hanging);
      hangings.push(hanging);
      wireHangingDrag(hanging);
      return hanging;
    }

    function addHanging() {
      // Hung centred at the top of the wall; drag it anywhere.
      const hanging = createHanging(112, 0);
      saveGarden();
      return hanging;
    }

    function removeHanging(hanging) {
      const i = hangings.indexOf(hanging);
      if (i >= 0) hangings.splice(i, 1);
      hanging.remove();
    }

    function deleteHanging(hanging) {
      refundShopPrice('hanging', hanging);
      removeHanging(hanging);
      updateDewDrops();
      saveGarden();
    }


    // ---------- Lamps: a shelf item ----------
    // Bought in the shop for 3 of today's dew drops. A
    // lamp is a shelf item exactly like a lamp: it
    // sits on a shelf row, drags with the same rules
    // (delete X included), blocks and is blocked by
    // everything else, and rides the garden bundle.
    // His lamp1.png is a 32x32 sprite (ink 14x19 at
    // (9,13)) shown at x1.
    // A cone of light falls downward from the bulb
    // (shelf only, in the background).
    const LAMP_INK = { x: 14, y: 7, w: 10, h: 25 }; // his red box: x14-24, base going up

    function getLampPos(lamp) {
      return { left: Number(lamp.dataset.lampLeft) || 0, row: lamp.dataset.lampRow || 'top' };
    }

    function setLampPos(lamp, left, row) {
      lamp.dataset.lampLeft = String(left);
      syncStackDx(lamp, left);
      validateUnder(lamp, left, row);
      lamp.dataset.lampRow = row;
      lamp.style.left = `calc(${left}px * var(--scale))`;
      lamp.style.top = `calc(${SLOT_ROW_TOP[row] + effectiveStackDy(lamp)}px * var(--scale))`;
      lamp.style.zIndex = itemLayerZ(lamp, row); // normal item tier, glow on the same layer
      placeLampGlow(lamp, left, row);
    }

    function lampSpotFree(left, row, exceptLamp) {
      return shelfSpotFree(lampBlockInk(exceptLamp), left, row, exceptLamp);
    }

    // Resolve a lamp drop like a clock drop: the point
    // itself if free, else the nearest free spot on the
    // row, else null (row full — the lamp snaps back).
    function resolveLampDrop(left, row, lamp) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(left)));
      if (lampSpotFree(lo, row, lamp)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && lampSpotFree(lo - d, row, lamp)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && lampSpotFree(lo + d, row, lamp)) return { left: lo + d, row };
      }
      return null;
    }

    // The first free designed slot, then the nearest free
    // spot to the first slot — the clocks' search, with
    // the lamp's own blocking.
    function findLampSpot() {
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (lampSpotFree(left, row)) return { left, row };
        }
      }
      for (const row of ['top', 'bottom']) {
        const lo = SLOT_COL_LEFT[0];
        for (let d = 0; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
          if (lo - d >= POT_MIN_LEFT && lampSpotFree(lo - d, row)) return { left: lo - d, row };
          if (lo + d <= POT_MAX_LEFT && lampSpotFree(lo + d, row)) return { left: lo + d, row };
        }
      }
      return null; // both shelves are full
    }

    // Presses and clicks count only on the lamp's
    // artwork, like the clock's face — the rest of the
    // box is clear canvas and lets whatever is beneath
    // take the press.
    function pointInLampInk(lamp, designX, designY) {
      const pos = getLampPos(lamp);
      const x = designX - pos.left;
      const y = designY - (SLOT_ROW_TOP[pos.row] + effectiveStackDy(lamp));
      const inkX = lamp.dataset.facing === 'right' ? 11 : LAMP_INK.x; // red box mirrored: x10-20
      return x >= inkX && x <= inkX + LAMP_INK.w && y >= LAMP_INK.y && y <= LAMP_INK.y + LAMP_INK.h;
    }

    // The topmost lamp whose artwork contains the
    // client point, or null. Later lamps paint above
    // earlier ones.
    function lampAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      for (let i = lamps.length - 1; i >= 0; i--) {
        if (pointInLampInk(lamps[i], designX, designY)) return lamps[i];
      }
      return null;
    }

    // The lamp's light cone: its own element over the
    // items, widening downward from the bulb,
    // following the lamp.
    function makeLampGlow() {
      const glow = document.createElement('div');
      glow.className = 'lamp-glow';
      return glow;
    }

    function placeLampGlow(lamp, left, row) {
      if (!lamp._glowEl) return;
      placeGlowClip(lamp._glowClipEl, row);
      const dy = effectiveStackDy(lamp);
      lamp._glowEl.style.left = `calc(${left + (lamp.dataset.facing === 'right' ? 26.5 : 8.5)}px * var(--scale))`;
      lamp._glowEl.style.top = `calc(${SLOT_ROW_TOP[row] + dy + 17}px * var(--scale))`;
      syncGlowLayer(lamp);
    }

    function createLamp(left, row) {
      const lamp = document.createElement('button');
      lamp.classList.add('lamp');
      lamp.setAttribute('type', 'button');
      setLampPos(lamp, left, row);
      lamp.setAttribute('aria-label', 'Lamp');
      lamp.addEventListener('click', (e) => {
        if (suppressLampClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail
        if (isKeyboard) return; // a lamp is just decoration
        // Route the click to whatever's artwork was
        // actually clicked, like the clocks do: the lamp
        // itself does nothing, a can, bin or plant under
        // the lamp's clear canvas takes the click instead.
        const stageRect = stageEl.getBoundingClientRect();
        const designX = (e.clientX - stageRect.left) * (256 / (stageRect.width || 1));
        const designY = (e.clientY - stageRect.top) * (144 / (stageRect.height || 1));
        const lp = getLampPos(lamp);
        const inkLeft = lp.left + (lamp.dataset.facing === 'right' ? 8 : 6);
        if (designX >= inkLeft && designX <= inkLeft + 18 &&
            designY >= SLOT_ROW_TOP[lp.row] + 7 && designY <= SLOT_ROW_TOP[lp.row] + 32) {
          // Clicking the lamp flips it (his word); the
          // glow mirrors with it.
          lamp.dataset.facing = lamp.dataset.facing === 'right' ? 'left' : 'right';
          lamp.classList.toggle('is-right', lamp.dataset.facing === 'right');
          const p = getLampPos(lamp);
          placeLampGlow(lamp, p.left, p.row);
          saveGarden();
          return;
        }
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (clockAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (selectShelfForAdjust(e)) return;
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (hangingAtPoint(e.clientX, e.clientY)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      lamp._glowEl = makeLampGlow();
      lamp._glowClipEl = makeGlowClip(lamp._glowEl);
      stageEl.appendChild(lamp._glowClipEl);
      placeLampGlow(lamp, left, row);
      stageEl.appendChild(lamp);
      lamps.push(lamp);
      wireLampDrag(lamp);
      return lamp;
    }

    function addLamp() {
      const spot = findLampSpot();
      if (!spot) return null;
      return createLamp(spot.left, spot.row);
    }

    function removeLamp(lamp) {
      const i = lamps.indexOf(lamp);
      if (i >= 0) lamps.splice(i, 1);
      if (lamp._glowClipEl) lamp._glowClipEl.remove();
      lamp.remove();
    }

    // Removes a lamp from the shelf for good. Only
    // called from a drop on the delete marker. Its price
    // is refunded into today's tally (at his word).
    function deleteLamp(lamp) {
      refundShopPrice('lamp', lamp);
      removeLamp(lamp);
      updateDewDrops(); // the pill count rises at once
      saveGarden();
    }

    // ---------- Drag-and-drop lamps (like the clocks) ----------
    let lampDragState = null;
    let suppressLampClick = false;
    function armLampClickSuppression() {
      suppressLampClick = true;
    }

    function lampDesignDelta(e) {
      const w = lampDragState.stageRect.width || 1;
      const h = lampDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - lampDragState.startClientX) * (256 / w),
        dy: (e.clientY - lampDragState.startClientY) * (144 / h),
      };
    }

    function beginLampDrag(lamp, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(lamp, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressLampClick = false;
      suppressShortCandleClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      lampDragState = {
        lamp,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getLampPos(lamp),
        wasStackedOn: lamp.dataset.stackedOn || null,
        wasUnderShelf: lamp.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(lamp),
        stageRect,
      };
      try { lamp.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function moveLampDrag(e) {
      if (!lampDragState) return;
      const { dx, dy } = lampDesignDelta(e);
      if (!lampDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const lamp = lampDragState.lamp;
      const orig = lampDragState.origPos;
      if (!lampDragState.moved) {
        lampDragState.moved = true;
        armLampClickSuppression();
        closePlantDetailsModal();
        lamp.classList.add('is-dragging');
        if (lamp._glowEl) lamp._glowEl.style.display = 'none';
        lamp.style.zIndex = 50;
        // Same rule as the pots: no delete marker during
        // the intro tutorial.
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(lampDragState) + LAMP_INK.y);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          lampDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const left = Math.max(POT_MIN_LEFT, Math.min(POT_MAX_LEFT, Math.round(orig.left + dx)));
      const row = dragRow(getLampPos(lamp).row, lampDragState.startDesignY + dy);
      applyDragStackSnap(lamp, left, row, setLampPos, lampSpotFree, lampDragState.startDesignY + dy);
      if (lampDragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + deleteXDy(lampDragState) + LAMP_INK.y);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = lampDragState.startDesignX + dx;
        const py = lampDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        lampDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endLampDrag(cancelled, e) {
      if (!lampDragState) return;
      const state = lampDragState;
      lampDragState = null;
      const lamp = state.lamp;
      // The bins' fast-flick case: no pointermove events,
      // but the release landed far from the press.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      lamp.classList.remove('is-dragging', 'is-blocked');
      if (lamp._glowEl) lamp._glowEl.style.display = '';
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) restoreDragOrigin(lamp, state, setLampPos);
        return; // plain click — a lamp is just decoration
      }
      armLampClickSuppression();
      if (state.deleteArmed) {
        deleteLamp(lamp);
        return;
      }
      const pos = getLampPos(lamp);
      const target = lamp.dataset.stackedOn ? pos
        : tryStackOnCarrier(lamp, pos.left, pos.row) || resolveLampDrop(pos.left, pos.row, lamp);
      if (!target) {
        restoreDragOrigin(lamp, state, setLampPos); // row full — snap back
        return;
      }
      setLampPos(lamp, target.left, target.row);
      if (lamp.dataset.stackedOn) lamp.style.zIndex = stackedZ(lamp, target.row);
      bringGlowSourceFront(lamp); // just moved: front of its tier
      recordMove('lamp', lamp, state.origPos, target);
      saveGarden();
    }

    function wireLampDrag(lamp) {
      lamp.addEventListener('pointerdown', (e) => {
        // Only a press on a lamp's artwork starts a
        // lamp drag — routed to the lamp actually
        // under the pointer.
        const target = lampAtPoint(e.clientX, e.clientY);
        if (target) { beginLampDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there — dew first, then a can, a
        // clock, a bin or a pot, exactly like pressing
        // the shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const banner = bannerAtPoint(e.clientX, e.clientY);
        if (banner) { beginBannerDrag(banner, e); return; }
        const hanging = hangingAtPoint(e.clientX, e.clientY);
        if (hanging) { beginHangingDrag(hanging, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      lamp.addEventListener('pointermove', (e) => {
        if (lampDragState && lampDragState.lamp === lamp) moveLampDrag(e);
      });
      lamp.addEventListener('pointerup', (e) => {
        if (lampDragState && lampDragState.lamp === lamp) endLampDrag(false, e);
      });
      lamp.addEventListener('pointercancel', () => {
        if (lampDragState && lampDragState.lamp === lamp) endLampDrag(true);
      });
      lamp.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getLampPos(lamp);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(POT_MAX_LEFT, pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        if (row !== pos.row) {
          const target = resolveLampDrop(left, row, lamp);
          if (!target) return;
          setLampPos(lamp, target.left, target.row);
        } else {
          if (!lampSpotFree(left, row, lamp)) return;
          setLampPos(lamp, left, row);
        }
        bringGlowSourceFront(lamp); // just moved
        saveGarden();
      });
    }

    // ---------- Shelves: a stackable shelf item ----------
    // Bought in the shop for 7 of today's dew drops (his
    // word). A shelf is a shelf item exactly like a
    // clock, minus the function — a plain click does
    // nothing — and stackable like the clock: items
    // dropped on it sit on top and slide along it. His
    // shelf-shelf.png is a 48x32 sprite (ink 28x6 at
    // (10,26)) shown at x1; shelf-shelf2.png likewise
    // 48x32 (ink 20x14 at (14,18)).
    const SHELF_INK = { x: 10, y: 26, w: 28, h: 6 };
    const SHELF2_INK = { x: 14, y: 18, w: 20, h: 14 };
    // A shelf's size is adjustable (his word): marquee-
    // select one shelf alone and drag its edges.
    // Horizontally only the centre 4 units of the
    // sprite grow/shrink (his word) — the ends keep
    // natural width. Shrinking goes past the centre
    // slice vanishing: the ends then overlap (the
    // right end paints over the left; the board is
    // one colour and the legs layer is transparent
    // between the legs, so the overlap is invisible)
    // until the legs' inner edges are 2 units apart
    // (his word). Height
    // grows/shrinks only the legs (his word) — the
    // board keeps its natural 3-unit thickness and
    // rises as the legs lengthen, riders with it.
    // Anchored at the row's bottom. Size persists in
    // the bundle (shelfW/shelfH, absent = natural).
    const SHELF_MAX_W = 96;
    const SHELF_MAX_H = 96;
    // Narrowest a shelf gets: legs' inner edges 2
    // units apart (his word). Shelf1 legs x13-16 and
    // x32-35 (inner gap 16) shrink 14 to 34 wide;
    // shelf2 legs x17-20 and x28-31 (inner gap 8)
    // shrink 6 to 42 wide.
    function shelfMinW(shelf) {
      return shelf && shelf.dataset.shelfVariant === '2' ? 42 : 34;
    }
    function clampShelfW(w, shelf) {
      return Math.max(shelfMinW(shelf),
        Math.min(SHELF_MAX_W, Math.round(Number(w) || shelfBaseW(shelf))));
    }
    // The three horizontal slices of a shelf sprite:
    // left end, centre 4 units stretched to absorb
    // the whole width change, right end. Shrunk past
    // the centre vanishing, centreW goes negative:
    // the centre slice renders 0 wide and the right
    // end slides left over the left end, legs moving
    // closer until their inner edges are 2 apart.
    function shelfSlices(shelf) {
      const baseW = shelfBaseW(shelf);
      const centreX = baseW / 2 - 2;
      const centreW = shelfW(shelf) - (baseW - 4);
      return [
        { srcX: 0, srcW: centreX, dstX: 0, dstW: centreX },
        { srcX: centreX, srcW: 4, dstX: centreX, dstW: Math.max(0, centreW) },
        { srcX: centreX + 4, srcW: baseW - centreX - 4,
          dstX: centreX + centreW, dstW: baseW - centreX - 4 },
      ];
    }
    // Both sprites are 48 wide; an unresized shelf is
    // that wide.
    function shelfBaseW(shelf) {
      return 48;
    }
    // Shortest a shelf can be: legs shrunk to nothing,
    // board resting on the row (29 / 21 by variant).
    function shelfMinH(shelf) {
      return (shelf && shelf.dataset.shelfVariant === '2' ? SHELF2_INK : SHELF_INK).y + 3;
    }
    function clampShelfH(h, shelf) {
      return Math.max(shelfMinH(shelf), Math.min(SHELF_MAX_H, Math.round(Number(h) || 32)));
    }
    function shelfW(shelf) { return clampShelfW(shelf && shelf.dataset.shelfW, shelf); }
    function shelfH(shelf) { return clampShelfH(shelf && shelf.dataset.shelfH, shelf); }
    // The widest left a shelf may take: its box's right
    // edge stays on the shelf (215 = 183 + 32).
    function shelfMaxLeft(shelf) { return 215 - shelfW(shelf); }
    // Leg length at the shelf's current height: the
    // natural legs plus/minus the height change.
    function shelfLegH(shelf) {
      const base = shelf && shelf.dataset.shelfVariant === '2' ? SHELF2_INK : SHELF_INK;
      return Math.max(0, shelfH(shelf) - base.y - 3);
    }
    function shelfInk(shelf) {
      const base = shelf && shelf.dataset.shelfVariant === '2' ? SHELF2_INK : SHELF_INK;
      if (!shelf) return base;
      // Left end keeps its natural place; the centre
      // slice absorbs the whole width change. Board
      // top stays at its sprite y in box coords; only
      // the legs below it lengthen.
      return { x: base.x, y: base.y,
        w: base.w + shelfW(shelf) - shelfBaseW(shelf), h: 3 + shelfLegH(shelf) };
    }
    // A rider's stack dy on this carrier: its box
    // bottom rests on the board top.
    function carrierStackDy(carrier) {
      const boxH = carrier.classList.contains('clock') ? 32 : shelfH(carrier);
      return carrierInk(carrier).y - boxH;
    }

    function getShelfPos(shelf) {
      return { left: Number(shelf.dataset.shelfLeft) || 0, row: shelf.dataset.shelfRow || 'top' };
    }

    function setShelfPos(shelf, left, row) {
      shelf.dataset.shelfLeft = String(left);
      shelf.dataset.shelfRow = row;
      syncStackDx(shelf, left);
      validateUnder(shelf, left, row);
      const ink = shelfInk(shelf);
      shelf.style.width = `calc(${shelfW(shelf)}px * var(--scale))`;
      shelf.style.height = `calc(${shelfH(shelf)}px * var(--scale))`;
      // Board layer: natural thickness. Legs layer:
      // stretched to the current leg length. Each is
      // three horizontal slices — only the centre 4
      // sprite units stretch (his word).
      const baseInk = shelf.dataset.shelfVariant === '2' ? SHELF2_INK : SHELF_INK;
      const legH = shelfLegH(shelf);
      const legNat = 32 - baseInk.y - 3;
      const legScale = legH / legNat;
      const slices = shelfSlices(shelf);
      const placeSlices = (els, bgH, bgY) => {
        if (!els) return;
        els.forEach((el, i) => {
          const s = slices[i];
          const ratio = s.dstW / s.srcW;
          el.style.left = `calc(${s.dstX}px * var(--scale))`;
          el.style.width = `calc(${s.dstW}px * var(--scale))`;
          el.style.backgroundSize =
            `calc(${shelfBaseW(shelf) * ratio}px * var(--scale)) calc(${bgH}px * var(--scale))`;
          el.style.backgroundPosition =
            `calc(${-s.srcX * ratio}px * var(--scale)) calc(${bgY}px * var(--scale))`;
        });
      };
      if (shelf._boardEl) {
        shelf._boardEl.style.top = `calc(${baseInk.y}px * var(--scale))`;
        shelf._boardEl.style.width = `calc(${shelfW(shelf)}px * var(--scale))`;
        shelf._boardEl.style.height = `calc(3px * var(--scale))`;
        placeSlices(shelf._boardSlices, 32, -baseInk.y);
      }
      if (shelf._legsEl) {
        shelf._legsEl.style.top = `calc(${baseInk.y + 3}px * var(--scale))`;
        shelf._legsEl.style.width = `calc(${shelfW(shelf)}px * var(--scale))`;
        shelf._legsEl.style.height = `calc(${legH}px * var(--scale))`;
        placeSlices(shelf._legsSlices, 32 * legScale, -(baseInk.y + 3) * legScale);
      }
      shelf.style.setProperty('--shelf-ink-x', ink.x + 'px');
      shelf.style.setProperty('--shelf-ink-w', ink.w + 'px');
      shelf.style.setProperty('--shelf-ink-h', ink.h + 'px');
      shelf.style.left = `calc(${left}px * var(--scale))`;
      shelf.style.top = `calc(${SLOT_ROW_TOP[row] + 32 - shelfH(shelf) + effectiveStackDy(shelf)}px * var(--scale))`;
      // Every shelf paints at the row tier, stacked
      // or in front or not: shelf against shelf is
      // decided by recency (DOM order, his word —
      // the last moved shelf in front), and a higher
      // structural tier for front/rider shelves would
      // cover a moved host/carrier however recent it
      // is, since overlapping shelves always differ
      // structurally. Riders share their carrier's
      // layer; front items keep a tier above.
      shelf.style.zIndex = row === 'top' ? '3' : '13';
      // Riders stacked on top ride along at their
      // slide offsets (his word).
      for (const rider of ridersOf(shelf)) {
        setShelfItemPos(rider, left + (Number(rider.dataset.stackDx) || 0), row);
        rider.style.zIndex = stackedZ(rider, row); // carrier's layer
        syncGlowLayer(rider);
      }
    }

    function shelfUnitSpotFree(left, row, exceptShelf, ink) {
      return shelfSpotFree(ink || shelfInk(exceptShelf), left, row, exceptShelf);
    }

    // Resolve a shelf drop like a clock drop: the point
    // itself if free, else the nearest free spot on the
    // row, else null (row full — the shelf snaps back).
    function resolveShelfDrop(left, row, shelf) {
      const lo = Math.max(POT_MIN_LEFT, Math.min(shelfMaxLeft(shelf), Math.round(left)));
      if (shelfDropFree(lo, row, shelf)) return { left: lo, row };
      for (let d = 1; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
        if (lo - d >= POT_MIN_LEFT && shelfDropFree(lo - d, row, shelf)) return { left: lo - d, row };
        if (lo + d <= POT_MAX_LEFT && shelfDropFree(lo + d, row, shelf)) return { left: lo + d, row };
      }
      return null;
    }

    // The first free designed slot, then the nearest
    // free spot to the first slot — the clocks' search,
    // with the shelf's own blocking.
    function findShelfSpot(variant) {
      const ink = variant === '2' ? SHELF2_INK : SHELF_INK;
      for (const row of ['top', 'bottom']) {
        for (const left of SLOT_COL_LEFT) {
          if (shelfUnitSpotFree(left, row, null, ink)) return { left, row };
        }
      }
      for (const row of ['top', 'bottom']) {
        const lo = SLOT_COL_LEFT[0];
        for (let d = 0; d <= POT_MAX_LEFT - POT_MIN_LEFT; d++) {
          if (lo - d >= POT_MIN_LEFT && shelfUnitSpotFree(lo - d, row, null, ink)) return { left: lo - d, row };
          if (lo + d <= POT_MAX_LEFT && shelfUnitSpotFree(lo + d, row, null, ink)) return { left: lo + d, row };
        }
      }
      return null; // both shelves are full
    }

    // Presses and clicks count on the shelf's artwork
    // plus the area inside it between the legs (his
    // word) — the rest of the box is clear canvas and
    // lets whatever is beneath take the press. An item
    // standing in front still wins on its own artwork:
    // its element paints above the shelf, and the
    // shelf is only consulted on clear canvas.
    function pointInShelfInk(shelf, designX, designY) {
      const pos = getShelfPos(shelf);
      // X in unscaled sprite coordinates: the ends map
      // 1:1, only the centre 4 units stretch. Shrunk
      // past the centre vanishing the ends overlap;
      // the shifted right-end mapping then covers the
      // right leg/board edge, and the leg-to-leg and
      // board ranges below still bound the hitbox to
      // the shrunken ink.
      const boxX = designX - pos.left;
      const centreX = shelfBaseW(shelf) / 2 - 2;
      const centreW = shelfW(shelf) - (shelfBaseW(shelf) - 4);
      const x = boxX < centreX ? boxX
        : boxX < centreX + centreW
          ? centreX + (boxX - centreX) * 4 / centreW
          : boxX - (shelfW(shelf) - shelfBaseW(shelf));
      // Y is in box units: the board sits at its sprite
      // y however tall the legs are.
      const y = designY - (SLOT_ROW_TOP[pos.row] + 32 - shelfH(shelf)
        + effectiveStackDy(shelf));
      // Board, legs, and the hollow between the legs
      // (his word): below the board the hitbox spans
      // leg to leg. The board's overhangs stay clear
      // canvas below board level.
      if (shelf.dataset.shelfVariant === '2') {
        if (y >= 18 && y <= 21) return x >= 14 && x <= 34;
        return y > 21 && y <= shelfH(shelf) && x >= 17 && x <= 31;
      }
      if (y >= 26 && y <= 29) return x >= 10 && x <= 38;
      return y > 29 && y <= shelfH(shelf) && x >= 13 && x <= 35;
    }

    // The topmost shelf whose artwork contains the
    // client point, or null: the one that paints in
    // front — row z tier first (bottom row over top
    // row, like everything else), then recency (the
    // last moved shelf wins, his word).
    function shelfAtPoint(clientX, clientY) {
      const stageRect = stageEl.getBoundingClientRect();
      const designX = (clientX - stageRect.left) * (256 / (stageRect.width || 1));
      const designY = (clientY - stageRect.top) * (144 / (stageRect.height || 1));
      const hits = shelfs.filter(sh => pointInShelfInk(sh, designX, designY));
      if (!hits.length) return null;
      return hits.reduce((best, sh) => {
        const z = parseInt(sh.style.zIndex, 10) || 0;
        const bz = parseInt(best.style.zIndex, 10) || 0;
        return z > bz || (z === bz && shelfZ(sh) >= shelfZ(best)) ? sh : best;
      });
    }
    // The last moved shelf comes to the front (his
    // word): among shelves, the most recently moved,
    // resized or placed one paints in front of the
    // others. Recency is a stamp (dataset.shelfZ,
    // saved in the bundle as a rank); every shelf
    // paints at its row's z tier (see setShelfPos),
    // so painting among shelves is DOM order and
    // bringing a shelf to the front re-appends it
    // to the stage. Its non-shelf riders and front
    // items are re-appended after it (recursively)
    // and keep their tier above it; shelf riders /
    // front shelves are NOT re-appended — their own
    // recency decides, so a moved host/carrier
    // covers the shelf standing in front of / on it
    // until that shelf moves. The shelfs array
    // itself never reorders: bundle indices into it
    // (stackedOnShelf / underShelf) stay put.
    function shelfZ(shelf) { return Number(shelf.dataset.shelfZ) || 0; }
    function paintShelfFront(shelf) {
      const seen = new Set();
      const active = document.activeElement;
      const paint = (el) => {
        if (!el || seen.has(el)) return;
        seen.add(el);
        if (el._glowClipEl) stageEl.appendChild(el._glowClipEl);
        stageEl.appendChild(el);
        if (el.classList.contains('clock') || el.classList.contains('shelf-item')) {
          for (const rider of ridersOf(el)) {
            // Glow sources keep the order their own
            // last move gave them (his word): a shelf
            // or carrier moving must not push a candle
            // or lamp back to the front.
            if (!rider.classList.contains('shelf-item') && !rider._glowClipEl) paint(rider);
          }
        }
        if (el.classList.contains('shelf-item')) {
          for (const item of underItemsOf(el)) {
            if (!item.classList.contains('shelf-item') && !item._glowClipEl) paint(item);
          }
        }
      };
      paint(shelf);
      // Re-appending a focused shelf (arrow-key moves)
      // can drop focus in the browser; put it back.
      if (active && seen.has(active) && document.activeElement !== active
        && active.focus) active.focus();
    }
    function bringShelfToFront(shelf) {
      shelf.dataset.shelfZ = String(++shelfZSeq);
      paintShelfFront(shelf);
    }

    function createShelf(left, row, variant) {
      const shelf = document.createElement('button');
      shelf.classList.add('shelf-item');
      if (variant === '2') {
        shelf.dataset.shelfVariant = '2';
        shelf.classList.add('is-variant2');
      }
      shelf.dataset.shelfId = 's' + (++shelfIdSeq);
      shelf.dataset.shelfZ = String(++shelfZSeq); // placed last, paints in front
      shelf.setAttribute('type', 'button');
      shelf._boardEl = document.createElement('span');
      shelf._boardEl.className = 'shelf-board';
      shelf._legsEl = document.createElement('span');
      shelf._legsEl.className = 'shelf-legs';
      const makeSlices = (parent) => [0, 1, 2].map(() => {
        const slice = document.createElement('span');
        slice.className = 'shelf-slice';
        parent.appendChild(slice);
        return slice;
      });
      shelf._boardSlices = makeSlices(shelf._boardEl);
      shelf._legsSlices = makeSlices(shelf._legsEl);
      shelf.appendChild(shelf._legsEl);
      shelf.appendChild(shelf._boardEl);
      setShelfPos(shelf, left, row);
      shelf.setAttribute('aria-label', 'Shelf');
      shelf.addEventListener('click', (e) => {
        if (suppressShelfClick) return; // the tail of a drag, not a click
        const isKeyboard = (!e.clientX && !e.clientY);
        if (!isKeyboard && clickWasDrag(e)) return; // a drag gesture's tail
        if (isKeyboard) { setMarqueeSelection([shelf]); return; }
        // Route the click to whatever's artwork was
        // actually clicked, like the clocks do: the
        // shelf itself does nothing, a can, bin or plant
        // under the shelf's clear canvas takes the click
        // instead.
        if (selectShelfForAdjust(e)) return;
        if (candleAtPoint(e.clientX, e.clientY)) return;
        if (shortCandleAtPoint(e.clientX, e.clientY)) return;
        if (clockAtPoint(e.clientX, e.clientY)) return;
        if (lampAtPoint(e.clientX, e.clientY)) return;
        if (driedFlowersAtPoint(e.clientX, e.clientY)) return;
        if (bannerAtPoint(e.clientX, e.clientY)) return;
        if (hangingAtPoint(e.clientX, e.clientY)) return;
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanTarget(can); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { openBin(bin); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (pot) handlePotClick(pot, e);
      });
      stageEl.appendChild(shelf);
      shelfs.push(shelf);
      wireShelfDrag(shelf);
      return shelf;
    }

    function addShelf(variant) {
      const spot = findShelfSpot(variant);
      if (!spot) return null;
      return createShelf(spot.left, spot.row, variant);
    }

    function removeShelf(shelf) {
      for (const rider of ridersOf(shelf)) unstackItem(rider); // stand where they were
      for (const el of underItemsOf(shelf)) clearUnder(el); // stand where they were
      const i = shelfs.indexOf(shelf);
      if (i >= 0) shelfs.splice(i, 1);
      shelf.remove();
    }

    // Removes a shelf from the shelf for good. Only
    // called from a drop on the delete marker. Its
    // price is refunded into today's tally (at his
    // word).
    function deleteShelf(shelf) {
      refundShopPrice(shelf.dataset.shelfVariant === '2' ? 'shelf2' : 'shelf', shelf);
      removeShelf(shelf);
      updateDewDrops(); // the pill count rises at once
      saveGarden();
    }

    // ---------- Drag-and-drop shelves (like the clocks) ----------
    let shelfDragState = null;
    let suppressShelfClick = false;
    function armShelfClickSuppression() {
      suppressShelfClick = true;
    }

    function shelfDesignDelta(e) {
      const w = shelfDragState.stageRect.width || 1;
      const h = shelfDragState.stageRect.height || 1;
      return {
        dx: (e.clientX - shelfDragState.startClientX) * (256 / w),
        dy: (e.clientY - shelfDragState.startClientY) * (144 / h),
      };
    }

    function beginShelfDrag(shelf, e) {
      if (dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState) return;
      if (e.button !== undefined && e.button !== 0) return; // primary pointer only
      if (marqueeBeginGuard(shelf, e)) return; // group drag, or selection cleared
      lastPressPoint = { x: e.clientX, y: e.clientY };
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressLampClick = false;
      suppressShelfClick = false;
      suppressShortCandleClick = false;
      const stageRect = stageEl.getBoundingClientRect();
      shelfDragState = {
        shelf,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startDesignX: (e.clientX - stageRect.left) * (256 / (stageRect.width || 1)),
        startDesignY: (e.clientY - stageRect.top) * (144 / (stageRect.height || 1)),
        moved: false,
        deleteShown: false,
        deleteArmed: false,
        origPos: getShelfPos(shelf),
        wasStackedOn: shelf.dataset.stackedOn || null,
        wasUnderShelf: shelf.dataset.underShelf || null,
        wasStackDy: effectiveStackDy(shelf),
        stageRect,
      };
      try { shelf.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }

    function moveShelfDrag(e) {
      if (!shelfDragState) return;
      const { dx, dy } = shelfDesignDelta(e);
      if (!shelfDragState.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      const shelf = shelfDragState.shelf;
      const orig = shelfDragState.origPos;
      if (!shelfDragState.moved) {
        shelfDragState.moved = true;
        armShelfClickSuppression();
        closePlantDetailsModal();
        shelf.classList.add('is-dragging');
        shelf.style.zIndex = 50;
        // Same rule as the pots: no delete marker during
        // the intro tutorial.
        if (deleteXEl && hasMovedFirstPot) {
          const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + 32 - shelfH(shelf) + deleteXDy(shelfDragState) + shelfInk(shelf).y, orig.left + shelfW(shelf) / 2);
          deleteXEl.style.left = `calc(${box.left}px * var(--scale))`;
          deleteXEl.style.top = `calc(${box.top}px * var(--scale))`;
          deleteXEl.classList.add('is-visible');
          shelfDragState.deleteShown = true;
        }
      }
      e.preventDefault();
      const left = Math.max(POT_MIN_LEFT, Math.min(shelfMaxLeft(shelf), Math.round(orig.left + dx)));
      const row = dragRow(getShelfPos(shelf).row, shelfDragState.startDesignY + dy);
      // Slides along / snaps onto a carrier like any
      // rider; its own rider stays glued on top.
      applyDragStackSnap(shelf, left, row, setShelfPos, shelfDropFree, shelfDragState.startDesignY + dy);
      liftRiderChain(shelf);
      if (shelfDragState.deleteShown) {
        const box = deleteXBox(orig, SLOT_ROW_TOP[orig.row] + 32 - shelfH(shelf) + deleteXDy(shelfDragState) + shelfInk(shelf).y, orig.left + shelfW(shelf) / 2);
        const ink = (DELETE_X_SIZE - DELETE_X_INK) / 2;
        const px = shelfDragState.startDesignX + dx;
        const py = shelfDragState.startDesignY + dy;
        const armed =
          px >= box.left + ink - 4 && px <= box.left + DELETE_X_SIZE - ink + 4 &&
          py >= box.top + ink - 4 && py <= box.top + DELETE_X_SIZE - ink + 4;
        shelfDragState.deleteArmed = armed;
        deleteXEl.classList.toggle('is-armed', armed);
      }
    }

    function endShelfDrag(cancelled, e) {
      if (!shelfDragState) return;
      const state = shelfDragState;
      shelfDragState = null;
      const shelf = state.shelf;
      // The bins' fast-flick case: no pointermove
      // events, but the release landed far from the
      // press.
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number' && state.stageRect) {
        const dx = (e.clientX - state.startClientX) * (256 / (state.stageRect.width || 1));
        const dy = (e.clientY - state.startClientY) * (144 / (state.stageRect.height || 1));
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) state.moved = true;
        if (state.moved) closePlantDetailsModal();
      }
      shelf.classList.remove('is-dragging', 'is-blocked');
      unliftRiders();
      if (deleteXEl) deleteXEl.classList.remove('is-visible', 'is-armed');
      if (cancelled || !state.moved) {
        if (state.moved) restoreDragOrigin(shelf, state, setShelfPos);
        return; // plain click — a shelf is just decoration
      }
      armShelfClickSuppression();
      if (state.deleteArmed) {
        deleteShelf(shelf);
        return;
      }
      const pos = getShelfPos(shelf);
      const target = shelf.dataset.stackedOn ? pos
        : tryStackOnCarrier(shelf, pos.left, pos.row) || resolveShelfDrop(pos.left, pos.row, shelf);
      if (!target) {
        restoreDragOrigin(shelf, state, setShelfPos); // row full — snap back
        return;
      }
      setShelfPos(shelf, target.left, target.row);
      if (target.left !== state.origPos.left || target.row !== state.origPos.row) {
        for (const el of underItemsOf(shelf)) clearUnder(el); // shelf left them behind
      }
      adoptUnderItems(shelf);
      bringShelfToFront(shelf); // last moved, in front
      recordMove('shelf', shelf, state.origPos, target);
      saveGarden();
    }

    function wireShelfDrag(shelf) {
      shelf.addEventListener('pointerdown', (e) => {
        // Only a press on a shelf's artwork starts a
        // shelf drag — routed to the shelf actually
        // under the pointer.
        const target = shelfAtPoint(e.clientX, e.clientY);
        if (target) { beginShelfDrag(target, e); return; }
        // Clear canvas: the press belongs to whatever's
        // artwork is there — dew first, then a can, a
        // clock, a bin or a pot, exactly like pressing
        // the shelf itself.
        const dewTarget = dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          dewSwallowPot = dewTarget;
          collectDew(dewTarget);
          return;
        }
        const can = canAtPoint(e.clientX, e.clientY);
        if (can) { beginCanDrag(can, e); return; }
        const clock = clockAtPoint(e.clientX, e.clientY);
        if (clock) { beginClockDrag(clock, e); return; }
        const candle = candleAtPoint(e.clientX, e.clientY);
        if (candle) { beginCandleDrag(candle, e); return; }
        const shortCandle = shortCandleAtPoint(e.clientX, e.clientY);
        if (shortCandle) { beginShortCandleDrag(shortCandle, e); return; }
        const lamp = lampAtPoint(e.clientX, e.clientY);
        if (lamp) { beginLampDrag(lamp, e); return; }
        const driedFlowersEl = driedFlowersAtPoint(e.clientX, e.clientY);
        if (driedFlowersEl) { beginDriedFlowersDrag(driedFlowersEl, e); return; }
        const banner = bannerAtPoint(e.clientX, e.clientY);
        if (banner) { beginBannerDrag(banner, e); return; }
        const hanging = hangingAtPoint(e.clientX, e.clientY);
        if (hanging) { beginHangingDrag(hanging, e); return; }
        const bin = binAtPoint(e.clientX, e.clientY);
        if (bin) { beginBinDrag(bin, e); return; }
        const pot = potAtPoint(e.clientX, e.clientY, isInDragZone);
        if (pot) beginPotDrag(pot, e);
      });
      shelf.addEventListener('pointermove', (e) => {
        if (shelfDragState && shelfDragState.shelf === shelf) moveShelfDrag(e);
      });
      shelf.addEventListener('pointerup', (e) => {
        if (shelfDragState && shelfDragState.shelf === shelf) endShelfDrag(false, e);
      });
      shelf.addEventListener('pointercancel', () => {
        if (shelfDragState && shelfDragState.shelf === shelf) endShelfDrag(true);
      });
      shelf.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight' && e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
        // Don't hijack arrows while a modal is open.
        if (modal.classList.contains('is-open') || pdModal.classList.contains('is-open') || flowerModal.classList.contains('is-open') || binPage.classList.contains('is-open') || shopModal.classList.contains('is-open')) return;
        e.preventDefault();
        const pos = getShelfPos(shelf);
        const step = e.shiftKey ? 10 : 2;
        let left = pos.left;
        let row = pos.row;
        if (e.key === 'ArrowLeft') left = Math.max(POT_MIN_LEFT, pos.left - step);
        if (e.key === 'ArrowRight') left = Math.min(shelfMaxLeft(shelf), pos.left + step);
        if (e.key === 'ArrowUp') row = 'top';
        if (e.key === 'ArrowDown') row = 'bottom';
        if (left === pos.left && row === pos.row) return;
        for (const el of underItemsOf(shelf)) clearUnder(el);
        if (row !== pos.row) {
          const target = resolveShelfDrop(left, row, shelf);
          if (!target) return;
          setShelfPos(shelf, target.left, target.row);
        } else {
          if (!shelfDropFree(left, row, shelf)) return;
          setShelfPos(shelf, left, row);
        }
        adoptUnderItems(shelf);
        bringShelfToFront(shelf); // last moved, in front
        saveGarden();
      });
    }




    // Drag safety net: if a pointerup is ever lost — the
    // element removed mid-drag by a cloud restore, the
    // release landing outside the window — the drag state
    // would stick, the delete X would stay up and nothing
    // could be dragged again. A document-level release
    // ends whichever drag is active; the element's own
    // handler running first makes this a no-op.
    function endAnyDrag(e, cancelled) {
      if (shelfResizeState) endShelfResize(e, cancelled);
      else if (groupDragState) endGroupDrag(e, cancelled);
      else if (marqueeState) endMarquee(e, cancelled);
      else if (dragState) endPotDrag(e, cancelled);
      else if (binDragState) endBinDrag(cancelled, e);
      else if (canDragState) endCanDrag(cancelled, e);
      else if (clockDragState) endClockDrag(cancelled, e);
      else if (candleDragState) endCandleDrag(cancelled, e);
      else if (shortCandleDragState) endShortCandleDrag(cancelled, e);
      else if (bannerDragState) endBannerDrag(cancelled, e);
      else if (lampDragState) endLampDrag(cancelled, e);
      else if (shelfDragState) endShelfDrag(cancelled, e);
      else if (hangingDragState) endHangingDrag(cancelled, e);
      else if (driedFlowersDragState) endDriedFlowersDrag(cancelled, e);
    }
    document.addEventListener('pointerup', (e) => endAnyDrag(e, false));
    document.addEventListener('pointercancel', (e) => endAnyDrag(e, true));
    window.addEventListener('blur', () => endAnyDrag(null, true));


    // ---------- Stacking on a carrier (his word) ----------
    // A shelf item dropped on a stackable carrier (the
    // clock, the shelf) sits on top of it: its box
    // bottom rests on the carrier ink's top, and
    // several riders can share one carrier (his word)
    // so long as they don't overlap each other. The
    // rider may slide sideways along
    // the carrier (his word) so long as at least half
    // its hitbox width stays over the carrier's hitbox;
    // past that it unstacks and drags normally. The
    // slide offset (dataset.stackDx, from the carrier's
    // left) persists in the bundle. Moving the carrier
    // carries every rider at its offset; deleting the
    // carrier leaves the riders standing in place. The
    // rider keeps the carrier's row plus a vertical
    // offset (dataset.stackDy) applied in its set*Pos.
    // A carrier can itself ride another carrier (a
    // clock on a shelf, a shelf on a shelf); a shelf's
    // 28-wide hitbox can never be half over a clock's
    // 13-wide face, so a shelf does not stack on a
    // clock.
    let clockIdSeq = 0;
    let shelfIdSeq = 0;
    function shelfLists() { return [pots, bins, cans, clocks, candles, shortCandles, lamps, shelfs]; }
    function carrierId(carrier) {
      if (carrier.classList.contains('clock')) {
        if (!carrier.dataset.clockId) carrier.dataset.clockId = 'c' + (++clockIdSeq);
        return carrier.dataset.clockId;
      }
      if (!carrier.dataset.shelfId) carrier.dataset.shelfId = 's' + (++shelfIdSeq);
      return carrier.dataset.shelfId;
    }
    function carrierById(id) {
      return clocks.find(c => c.dataset.clockId === id)
        || shelfs.find(sh => sh.dataset.shelfId === id) || null;
    }
    // A rider's vertical offset is relative to its
    // carrier, so a carrier riding a carrier raises
    // its riders by both offsets: sum stackDy up the
    // whole chain (pot on shelf on clock sits at
    // both offsets, not just its own).
    function effectiveStackDy(el) {
      let dy = 0;
      let cur = el;
      const seen = new Set();
      while (cur && !seen.has(cur)) {
        seen.add(cur);
        dy += Number(cur.dataset.stackDy) || 0;
        cur = cur.dataset.stackedOn ? carrierById(cur.dataset.stackedOn) : null;
      }
      return dy;
    }
    function carrierInk(carrier) {
      return carrier.classList.contains('clock') ? CLOCK_INK : shelfInk(carrier);
    }
    function carrierPos(carrier) {
      return carrier.classList.contains('clock') ? getClockPos(carrier) : getShelfPos(carrier);
    }
    function ridersOf(carrier) {
      const id = carrier.classList.contains('clock')
        ? carrier.dataset.clockId : carrier.dataset.shelfId;
      if (!id) return [];
      const out = [];
      for (const list of shelfLists()) {
        for (const el of list) if (el.dataset.stackedOn === id) out.push(el);
      }
      return out;
    }
    function riderOf(carrier) {
      return ridersOf(carrier)[0] || null;
    }
    // Does the item at this left overlap a sibling rider
    // already on the carrier? Intervals shrunk 1 unit
    // per side, the blocking convention.
    function riderOverlapsSibling(el, left, carrier) {
      const ri = riderInk(el);
      const a0 = left + ri.x + 1;
      const a1 = left + ri.x + ri.w - 1;
      for (const sib of ridersOf(carrier)) {
        if (sib === el) continue;
        const sp = shelfItemPos(sib);
        const si = riderInk(sib);
        if (a0 < sp.left + si.x + si.w - 1 && sp.left + si.x + 1 < a1) return true;
      }
      return false;
    }
    // The nearest left to the desired one where the item
    // sits on the carrier without overlapping a sibling
    // rider — sliding stops at the sibling instead of
    // passing through it, so the boundary on the side
    // the item came from wins. Null when the carrier
    // has no room for it at all.
    function clampRiderLeft(el, left, row, carrier) {
      if (!riderOverlapsSibling(el, left, carrier)) return left;
      const ri = riderInk(el);
      const from = shelfItemPos(el).left;
      const candidates = [];
      for (const sib of ridersOf(carrier)) {
        if (sib === el) continue;
        const sp = shelfItemPos(sib);
        const si = riderInk(sib);
        candidates.push(sp.left + si.x + 1 - (ri.x + ri.w - 1)); // just left of sib
        candidates.push(sp.left + si.x + si.w - 1 - (ri.x + 1)); // just right of sib
      }
      const ok = candidates.filter(c =>
        stackQualifies(el, c, row, carrier) && !riderOverlapsSibling(el, c, carrier));
      if (!ok.length) return null;
      ok.sort((a, b) => {
        const sideA = (a - from) * (left - from) < 0 ? 1 : 0;
        const sideB = (b - from) * (left - from) < 0 ? 1 : 0;
        return sideA - sideB || Math.abs(a - left) - Math.abs(b - left);
      });
      return ok[0];
    }
    // The rider's grab hitbox (x/w inside its box).
    function riderInk(el) {
      if (el.classList.contains('pot')) { const b = potInkBox(el); return { x: b.left, w: b.w }; }
      if (el.classList.contains('bin')) { const b = binInkBox(el); return { x: b.x, w: b.w }; }
      if (el.classList.contains('can')) return CAN_INK;
      if (el.classList.contains('clock')) return CLOCK_INK;
      if (el.classList.contains('candle-short')) return SHORT_CANDLE_INK;
      if (el.classList.contains('candle')) return CANDLE_INK;
      if (el.classList.contains('lamp')) {
        return { x: el.dataset.facing === 'right' ? 11 : LAMP_INK.x, w: LAMP_INK.w };
      }
      return shelfInk(el);
    }
    // At least half the rider's hitbox over the
    // carrier's hitbox, on the carrier's row (his word).
    function stackQualifies(el, left, row, carrier) {
      const cp = carrierPos(carrier);
      if (cp.row !== row) return false;
      const ri = riderInk(el);
      const ci = carrierInk(carrier);
      const overlap = Math.min(left + ri.x + ri.w, cp.left + ci.x + ci.w)
        - Math.max(left + ri.x, cp.left + ci.x);
      return overlap * 2 >= ri.w;
    }
    function setShelfItemPos(el, left, row) {
      if (el.classList.contains('pot')) setPotPos(el, left, row);
      else if (el.classList.contains('bin')) setBinPos(el, left, row);
      else if (el.classList.contains('can')) setCanPos(el, left, row);
      else if (el.classList.contains('clock')) setClockPos(el, left, row);
      else if (el.classList.contains('candle-short')) setShortCandlePos(el, left, row);
      else if (el.classList.contains('candle')) setCandlePos(el, left, row);
      else if (el.classList.contains('lamp')) setLampPos(el, left, row);
      else if (el.classList.contains('shelf-item')) setShelfPos(el, left, row);
    }
    function shelfItemPos(el) {
      if (el.classList.contains('pot')) return getPotPos(el);
      if (el.classList.contains('bin')) return getBinPos(el);
      if (el.classList.contains('can')) return getCanPos(el);
      if (el.classList.contains('clock')) return getClockPos(el);
      if (el.classList.contains('candle-short')) return getShortCandlePos(el);
      if (el.classList.contains('candle')) return getCandlePos(el);
      if (el.classList.contains('lamp')) return getLampPos(el);
      return getShelfPos(el);
    }
    // A carrier's board top on the stage, cumulative
    // through any carrier it rides: pointer height
    // against this line chooses on-top vs in-front,
    // level by level for stacked shelves.
    function carrierBoardTop(carrier) {
      const cp = carrierPos(carrier);
      const boxH = carrier.classList.contains('clock') ? 32 : shelfH(carrier);
      return SLOT_ROW_TOP[cp.row] + 32 - boxH + carrierInk(carrier).y
        + effectiveStackDy(carrier);
    }
    // Paint tier for a rider: its carrier's layer
    // (his word) — recursively, so a whole stack
    // chain shares the base carrier's tier and DOM
    // order within the tier puts each rider above
    // its carrier. A shelf itself stays at the row
    // tier: recency (DOM order) decides shelf
    // against shelf, last moved in front. Front
    // items keep one tier above their shelf (he
    // said on a carrier, not in front of one).
    // Candle / short candle / lamp take these tiers
    // like everything else, glow included.
    function carrierLayerZ(carrier, row) {
      const seen = new Set();
      let cur = carrier;
      while (cur && cur.dataset.stackedOn && !seen.has(cur)) {
        seen.add(cur);
        cur = carrierById(cur.dataset.stackedOn);
      }
      if (!cur) return row === 'top' ? '3' : '13';
      if (cur.classList.contains('shelf-item')) return row === 'top' ? '3' : '13';
      if (cur.dataset.underShelf) return underZ(cur, row);
      return row === 'top' ? '3' : '13';
    }
    function stackedZ(el, row) {
      if (el.classList.contains('shelf-item')) return row === 'top' ? '3' : '13';
      const carrier = el.dataset.stackedOn ? carrierById(el.dataset.stackedOn) : null;
      return carrier ? carrierLayerZ(carrier, row) : (row === 'top' ? '3' : '13');
    }
    function underZ(el, row) {
      if (el.classList.contains('shelf-item')) return row === 'top' ? '3' : '13';
      const shelf = el.dataset.underShelf
        ? shelfs.find(sh => sh.dataset.shelfId === el.dataset.underShelf) : null;
      const base = shelf && (shelf.dataset.stackedOn || shelf.dataset.underShelf) ? 5 : 4;
      return String(row === 'top' ? base : base + 10);
    }
    // Stand el in front of shelf: its feet rest on
    // whatever surface the shelf stands on, so a
    // shelf stacked on a shelf gets front items at
    // the host board's height (stackDy carries it;
    // the bundle only needs the underShelf index,
    // the height is re-derived on restore).
    function setUnderShelf(el, shelf) {
      el.dataset.underShelf = carrierId(shelf);
      const dy = effectiveStackDy(shelf);
      if (dy) el.dataset.stackDy = String(dy);
      else delete el.dataset.stackDy;
    }
    function stackOnCarrier(el, carrier, dx) {
      delete el.dataset.underShelf;
      el.dataset.stackedOn = carrierId(carrier);
      el.dataset.stackDx = String(dx || 0);
      el.dataset.stackDy = String(carrierStackDy(carrier));
      const cp = carrierPos(carrier);
      setShelfItemPos(el, cp.left + (dx || 0), cp.row);
      el.style.zIndex = stackedZ(el, cp.row);
      // Same layer as the carrier, so DOM order is
      // what puts the rider above it: re-append on
      // stacking (glow clip just before its source),
      // then its own riders above it. Carrier moves
      // don't re-append non-glow riders, so a moved
      // host still covers a rider shelf by recency.
      const active = document.activeElement;
      const paintRider = (item) => {
        if (item._glowClipEl) stageEl.appendChild(item._glowClipEl);
        stageEl.appendChild(item);
        for (const grand of ridersOf(item)) paintRider(grand);
      };
      paintRider(el);
      orderCandleGlowClips(); // rider clip before earlier candles
      if (active === el && document.activeElement !== el && el.focus) el.focus();
      for (const grand of ridersOf(el)) { // a carrier riding a carrier
        grand.style.zIndex = stackedZ(grand, cp.row);
        syncGlowLayer(grand);
      }
    }
    function unstackItem(el) {
      if (!el.dataset.stackedOn) return;
      delete el.dataset.stackedOn;
      delete el.dataset.stackDx;
      delete el.dataset.stackDy;
      const pos = shelfItemPos(el);
      setShelfItemPos(el, pos.left, pos.row);
    }
    // Keep a rider's slide offset true to its left
    // however it was moved (arrows, undo, carrier drag).
    function syncStackDx(el, left) {
      if (!el.dataset.stackedOn) return;
      const carrier = carrierById(el.dataset.stackedOn);
      if (carrier && carrier !== el) {
        el.dataset.stackDx = String(left - carrierPos(carrier).left);
      }
    }
    // The stackable carrier the item could stack on at
    // this spot, or null. Several riders can share a
    // carrier, but they may not overlap each other, so
    // a spot over a sibling rider doesn't count (the
    // item itself is not its own sibling). Nested
    // carriers (a shelf on a shelf) both qualify at
    // the same spot, so pointer height picks the
    // level: the highest board the pointer is still
    // above — above the upper shelf's board stacks
    // on it, not on its host (the old first-match
    // always took the host, so nothing could be put
    // on a stacked shelf). Without a pointer (the
    // drop) the highest board wins. Ties keep the
    // item's own carrier, then the last moved shelf.
    // With ignoreOverlap the geometric carrier is
    // returned anyway, so the drag can clamp beside
    // the sibling or show blocked.
    function stackSnapCarrier(el, left, row, ignoreOverlap, pointerY) {
      let best = null;
      let bestTop = Infinity;
      const consider = (carrier, kind) => {
        if (carrier === el || !isStackable(kind)) return;
        // A carrier riding (transitively) on the dragged
        // item can't take it on top — that would cycle.
        let cur = carrier;
        const seen = new Set();
        while (cur && cur.dataset.stackedOn && !seen.has(cur)) {
          seen.add(cur);
          cur = carrierById(cur.dataset.stackedOn);
          if (cur === el) return;
        }
        if (!stackQualifies(el, left, row, carrier)) return;
        if (!ignoreOverlap && riderOverlapsSibling(el, left, carrier)) return;
        const top = carrierBoardTop(carrier);
        if (pointerY !== undefined && pointerY >= top) return;
        if (top < bestTop
          || (top === bestTop && el.dataset.stackedOn
            && carrierId(carrier) === el.dataset.stackedOn)
          || (top === bestTop && carrier.classList.contains('shelf-item')
            && best && best.classList.contains('shelf-item')
            && shelfZ(carrier) > shelfZ(best)
            && !(el.dataset.stackedOn
              && carrierId(best) === el.dataset.stackedOn))) {
          best = carrier;
          bestTop = top;
        }
      };
      for (const clock of clocks) consider(clock, 'clock');
      for (const shelf of shelfs) consider(shelf, 'shelf');
      return best;
    }
    // Called from each shelf item's drop: if the item
    // qualifies over a free stackable carrier on the
    // same row, stack it there (at its slide offset)
    // and return the spot.
    function tryStackOnCarrier(el, left, row) {
      if (el.dataset.underShelf) {
        const shelf = shelfs.find(sh => sh.dataset.shelfId === el.dataset.underShelf);
        if (shelf && underQualifies(el, left, row, shelf)) {
          setUnderShelf(el, shelf);
          setShelfItemPos(el, left, row);
          applyUnderZ(el, row);
          return { left, row };
        }
        delete el.dataset.underShelf;
      }
      const carrier = stackSnapCarrier(el, left, row);
      if (!carrier) {
        if (!el.dataset.stackedOn) delete el.dataset.stackDy;
        return null;
      }
      const cp = carrierPos(carrier);
      stackOnCarrier(el, carrier, left - cp.left);
      return { left, row: cp.row };
    }
    // While dragging (his word): over a carrier the
    // item snaps onto its top, like it snaps to a
    // shelf, and slides along it while at least half
    // its hitbox stays over the carrier's; past that
    // it unstacks and follows the pointer normally.
    // For an item not yet stacked the snap is visual
    // only — stackedOn is set on drop by
    // tryStackOnCarrier; stackDy alone carries the
    // raised rendering, and the drop reads the snapped
    // left, so it lands stacked at that offset.
    // In front of a shelf (his word): the shelf is
    // short now (board y27-29), so an item stands in
    // front of it when at least half its hitbox is
    // over the shelf's footprint, on the
    // shelf's row — it stands at the shelf's own
    // surface height (the host board, for a shelf
    // stacked on a shelf),
    // renders in front of the shelf, and neither
    // blocks nor is blocked by its shelf (other
    // items block it as usual, so several fit side
    // by side). Internal field stays underShelf.
    function frontSpace(shelf) { const i = shelfInk(shelf); return { x: i.x, w: i.w }; }
    // A shelf can stand in front of a shelf (his word),
    // but not in a cycle: not in front of itself, nor
    // in front of a shelf that is (transitively) in
    // front of it or riding on it.
    function frontWouldCycle(el, shelf) {
      if (el === shelf) return true;
      const elId = el.dataset.shelfId || el.dataset.clockId;
      if (!elId) return false;
      let cur = shelf;
      const seen = new Set();
      while (cur && !seen.has(cur)) {
        seen.add(cur);
        if (cur.dataset.shelfId === elId) return true;
        if (cur.dataset.stackedOn === elId) return true;
        cur = cur.dataset.underShelf
          ? shelfs.find(sh => sh.dataset.shelfId === cur.dataset.underShelf) : null;
      }
      return false;
    }
    function underQualifies(el, left, row, shelf) {
      if (frontWouldCycle(el, shelf)) return false;
      const sp = getShelfPos(shelf);
      if (sp.row !== row) return false;
      const ri = riderInk(el);
      const fs = frontSpace(shelf);
      const overlap = Math.min(left + ri.x + ri.w, sp.left + fs.x + fs.w)
        - Math.max(left + ri.x, sp.left + fs.x);
      return overlap * 2 >= ri.w;
    }
    function underItemsOf(shelf) {
      const out = [];
      if (!shelf.dataset.shelfId) return out;
      for (const list of shelfLists()) {
        for (const el of list) if (el.dataset.underShelf === shelf.dataset.shelfId) out.push(el);
      }
      return out;
    }
    function clearUnder(el) {
      if (!el.dataset.underShelf) return;
      delete el.dataset.underShelf;
      if (!el.dataset.stackedOn) delete el.dataset.stackDy;
      const pos = shelfItemPos(el);
      setShelfItemPos(el, pos.left, pos.row); // restore normal z
      if (el.classList.contains('pot')) updatePotZOrder(el);
    }
    // Keep under-state true to position however the
    // item moved (arrows, undo, group): slid out from
    // in front of its shelf, it is just a normal item.
    function validateUnder(el, left, row) {
      if (!el.dataset.underShelf) return;
      if (el.dataset.stackedOn) { delete el.dataset.underShelf; return; }
      const shelf = shelfs.find(sh => sh.dataset.shelfId === el.dataset.underShelf);
      if (!shelf || !underQualifies(el, left, row, shelf)) {
        delete el.dataset.underShelf;
        delete el.dataset.stackDy;
      } else {
        // Keep the front height true to the shelf's
        // surface however the stack under it changed.
        setUnderShelf(el, shelf);
      }
    }
    function applyUnderZ(el, row) {
      if (!el.dataset.underShelf) return;
      el.style.zIndex = underZ(el, row);
      syncGlowLayer(el);
    }
    // A shelf landing over items puts them in front
    // of it (his description), so its drop is free
    // when every item it overlaps can stand in front —
    // otherwise the wide shelf could never land on
    // a row that already has plants on it.
    function shelfDropFree(left, row, shelf) {
      if (shelfUnitSpotFree(left, row, shelf)) return true;
      if (!shelf || shelf.dataset.stackedOn) return false;
      const si = shelfInk(shelf);
      const a0 = left + si.x + 1;
      const a1 = left + si.x + si.w - 1;
      for (const list of shelfLists()) {
        for (const el of list) {
          if (el === shelf || el.dataset.stackedOn) continue;
          // Other layers never block the shelf: a
          // front item of another shelf stands over
          // it, a rider above it. Only same-layer
          // items must be adoptable in front.
          if (blockLevel(el) !== blockLevel(shelf)) continue;
          const pos = shelfItemPos(el);
          if (pos.row !== row) continue;
          const ri = riderInk(el);
          const overlap = a0 < pos.left + ri.x + ri.w - 1
            && pos.left + ri.x + 1 < a1;
          if (!overlap) continue;
          const fs = frontSpace(shelf);
          const underOverlap = Math.min(pos.left + ri.x + ri.w, left + fs.x + fs.w)
            - Math.max(pos.left + ri.x, left + fs.x);
          const canGoUnder = !frontWouldCycle(el, shelf)
            && underOverlap * 2 >= ri.w
            && (!el.dataset.underShelf || el.dataset.underShelf === shelf.dataset.shelfId);
          if (!canGoUnder) return false;
        }
      }
      return true;
    }
    // After a shelf lands, the items in front of it
    // become its front-items.
    function adoptUnderItems(shelf) {
      const sp = getShelfPos(shelf);
      for (const list of shelfLists()) {
        for (const el of list) {
          if (el === shelf || el.dataset.stackedOn || el.dataset.underShelf) continue;
          // Only items already standing at this shelf's
          // surface level are adopted: a stacked shelf
          // landing over row items must not lift them
          // to its host board.
          if (effectiveStackDy(el) !== effectiveStackDy(shelf)) continue;
          const pos = shelfItemPos(el);
          if (pos.row === sp.row && underQualifies(el, pos.left, pos.row, shelf)) {
            setUnderShelf(el, shelf);
            // A shelf adopted in front renders in front
            // with its own riders above it.
            if (el.classList.contains('shelf-item')) setShelfPos(el, pos.left, pos.row);
            else applyUnderZ(el, pos.row);
          }
        }
      }
    }
    // The shelf this item could stand in front of at
    // this spot, given the pointer is below the board
    // top — pointer height is how top vs front is
    // chosen while dragging.
    function underSnapShelf(el, left, row, pointerY) {
      if (pointerY === undefined) return null;
      // The deepest shelf whose board the pointer has
      // reached: between a stacked shelf's board and
      // its host's, that is the stacked shelf (front
      // of it, on the host board); below the host's
      // board, the host. Ties: last moved in front.
      let best = null;
      let bestTop = -Infinity;
      for (const shelf of shelfs) {
        const top = carrierBoardTop(shelf);
        if (pointerY < top) continue;
        if (!underQualifies(el, left, row, shelf)) continue;
        if (top > bestTop || (top === bestTop && shelfZ(shelf) > shelfZ(best))) {
          best = shelf;
          bestTop = top;
        }
      }
      return best;
    }
    // Is a in b's carrier chain (b rides on a, directly
    // or through other carriers)?
    function carrierAncestor(a, b) {
      let cur = b;
      const seen = new Set();
      while (cur && cur.dataset.stackedOn && !seen.has(cur)) {
        seen.add(cur);
        cur = carrierById(cur.dataset.stackedOn);
        if (cur === a) return true;
      }
      return false;
    }
    function applyDragStackSnap(el, left, row, setPos, spotFree, pointerY) {
      const own = el.dataset.stackedOn ? carrierById(el.dataset.stackedOn) : null;
      const under = underSnapShelf(el, left, row, pointerY);
      // Pointer height chooses the level, even for an
      // item already placed: dragged down past its
      // carrier's board it goes in front of that shelf;
      // between a stacked shelf's board and its host's
      // it stands in front of the stacked shelf (on the
      // host board) whether it came from the host's top
      // or the stacked shelf's; below the host's board
      // it stands in front of the host. A rider on an
      // unrelated carrier keeps sliding on it instead.
      if (under && (!own || under === own
        || carrierAncestor(own, under) || carrierAncestor(under, own))) {
        if (own) unstackItem(el);
        // Tentative until drop; spotFree exempts this
        // shelf and its host chain, so a clear front
        // space shows unblocked.
        setUnderShelf(el, under);
        setPos(el, left, row);
        el.classList.toggle('is-blocked', !spotFree(left, row, el));
        if (el.classList.contains('is-blocked')) {
          delete el.dataset.underShelf;
          delete el.dataset.stackDy;
        }
        el.style.zIndex = 50;
        return;
      }
      const carrier = stackSnapCarrier(el, left, row, true, pointerY);
      if (carrier === own && own) {
        // Sliding along its own carrier stops at a
        // sibling rider instead of overlapping it.
        const clamped = clampRiderLeft(el, left, row, own);
        const slideLeft = clamped === null ? shelfItemPos(el).left : clamped;
        el.dataset.stackDx = String(slideLeft - carrierPos(own).left);
        el.dataset.stackDy = String(carrierStackDy(own));
        delete el.dataset.underShelf;
        setPos(el, slideLeft, row);
        el.classList.remove('is-blocked');
      } else if (carrier) {
        // Onto a (possibly higher, nested) carrier:
        // snap beside any riders already up there; a
        // carrier with no room shows blocked instead.
        // Tentative until drop — stackDy alone carries
        // the cumulative height, stackedOn is set by
        // tryStackOnCarrier. Any front state is over:
        // dragging a front item up past the board puts
        // it on top, not back in front.
        if (own) unstackItem(el);
        delete el.dataset.underShelf;
        const clamped = clampRiderLeft(el, left, row, carrier);
        el.dataset.stackDy = String(carrierStackDy(carrier) + effectiveStackDy(carrier));
        setPos(el, clamped === null ? left : clamped, row);
        el.classList.toggle('is-blocked', clamped === null);
      } else {
        if (own) unstackItem(el); // slid off its carrier
        delete el.dataset.underShelf;
        delete el.dataset.stackDy;
        setPos(el, left, row);
        // Blocked feedback while the drop point is occupied.
        el.classList.toggle('is-blocked', !spotFree(left, row, el));
      }
      el.style.zIndex = 50; // setPos restores the row z; keep the drag lift
    }
    // A cancelled drag, or a drop with nowhere to land,
    // puts the item back where the drag started — back
    // on its carrier, at its old offset, if it was a
    // rider.
    function restoreDragOrigin(el, state, setPos) {
      if (state.wasUnderShelf) {
        delete el.dataset.stackedOn;
        el.dataset.underShelf = state.wasUnderShelf;
        setPos(el, state.origPos.left, state.origPos.row);
        applyUnderZ(el, state.origPos.row);
        return;
      }
      if (state.wasStackedOn) {
        const carrier = carrierById(state.wasStackedOn);
        if (carrier) {
          stackOnCarrier(el, carrier, state.origPos.left - carrierPos(carrier).left);
          return;
        }
      }
      unstackItem(el);
      delete el.dataset.stackDy;
      setPos(el, state.origPos.left, state.origPos.row);
    }
    // The bundle fields for a rider: the carrier's
    // index (clocks keep the old stackedOn field, so
    // older bundles still read) plus the slide offset.
    function stackEntryFields(el) {
      if (el.dataset.underShelf) {
        const ui = shelfs.findIndex(sh => sh.dataset.shelfId === el.dataset.underShelf);
        if (ui >= 0) return { underShelf: ui };
      }
      if (!el.dataset.stackedOn) return {};
      const dx = Number(el.dataset.stackDx) || 0;
      const ci = clocks.findIndex(c => c.dataset.clockId === el.dataset.stackedOn);
      if (ci >= 0) return { stackedOn: ci, stackDx: dx };
      const si = shelfs.findIndex(sh => sh.dataset.shelfId === el.dataset.stackedOn);
      if (si >= 0) return { stackedOnShelf: si, stackDx: dx };
      return {};
    }
    // Lift a carrier's riders (and theirs, recursively)
    // with it while it drags (glued on top, his word).
    function liftRiderChain(carrier) {
      let z = 51;
      const lift = (el) => {
        for (const rider of ridersOf(el)) {
          rider.style.zIndex = z++;
          syncGlowLayer(rider);
          rider.classList.add('is-rider-lifted');
          lift(rider);
        }
      };
      lift(carrier);
    }
    function unliftRiders() {
      for (const list of shelfLists()) {
        for (const el of list) el.classList.remove('is-rider-lifted');
      }
    }


    // ---------- Marquee multi-move (his word) ----------
    // Dragging on empty space draws a marquee; releasing
    // selects every item whose grab hitbox intersects it.
    // Dragging any selected item then moves the whole
    // group together, relative positions preserved:
    // shelf items keep their row offsets and clamp to
    // the shelf, wall items move freely. A plain click
    // on empty space (or Escape) clears the selection.
    // The marquee only starts where a press grabs
    // nothing — item presses, dew collecting, the can /
    // link picks, open panels and the intro tutorial
    // all keep their existing behaviour. There is no
    // group delete X: deleting stays one item at a time.
    function marqueeItemLists() {
      return {
        pot: pots, bin: bins, can: cans, clock: clocks,
        candle: candles, shortCandle: shortCandles,
        lamp: lamps, shelf: shelfs, driedFlowers, banner: banners, hanging: hangings,
      };
    }
    function marqueeKindOf(el) {
      if (!el || !el.classList) return null;
      if (el.classList.contains('candle-short')) return 'shortCandle';
      if (el.classList.contains('pot')) return 'pot';
      if (el.classList.contains('bin')) return 'bin';
      if (el.classList.contains('can')) return 'can';
      if (el.classList.contains('clock')) return 'clock';
      if (el.classList.contains('candle')) return 'candle';
      if (el.classList.contains('lamp')) return 'lamp';
      if (el.classList.contains('dried-flowers')) return 'driedFlowers';
      if (el.classList.contains('shelf-item')) return 'shelf';
      if (el.classList.contains('banner')) return 'banner';
      if (el.classList.contains('hanging')) return 'hanging';
      return null;
    }
    function marqueeIsWall(kind) { return kind === 'banner' || kind === 'hanging' || kind === 'driedFlowers'; }
    function marqueePosOf(kind, el) {
      if (kind === 'pot') return getPotPos(el);
      if (kind === 'bin') return getBinPos(el);
      if (kind === 'can') return getCanPos(el);
      if (kind === 'clock') return getClockPos(el);
      if (kind === 'candle') return getCandlePos(el);
      if (kind === 'shortCandle') return getShortCandlePos(el);
      if (kind === 'lamp') return getLampPos(el);
      if (kind === 'driedFlowers') return getDriedFlowersPos(el);
      if (kind === 'shelf') return getShelfPos(el);
      if (kind === 'banner') return getBannerPos(el);
      return getHangingPos(el);
    }
    function marqueeSetPos(kind, el, pos) {
      if (kind === 'pot') setPotPos(el, pos.left, pos.row);
      else if (kind === 'bin') setBinPos(el, pos.left, pos.row);
      else if (kind === 'can') setCanPos(el, pos.left, pos.row);
      else if (kind === 'clock') setClockPos(el, pos.left, pos.row);
      else if (kind === 'candle') setCandlePos(el, pos.left, pos.row);
      else if (kind === 'shortCandle') setShortCandlePos(el, pos.left, pos.row);
      else if (kind === 'lamp') setLampPos(el, pos.left, pos.row);
      else if (kind === 'driedFlowers') setDriedFlowersPos(el, pos.left, pos.top);
      else if (kind === 'shelf') setShelfPos(el, pos.left, pos.row);
      else if (kind === 'banner') setBannerPos(el, pos.left, pos.top);
      else setHangingPos(el, pos.left, pos.top);
    }
    // The grab hitbox as an offset inside the item's box
    // (for a bin, y is measured from the shelf row top,
    // its box starting 16 above the row).
    function marqueeInkOffset(kind, el) {
      if (kind === 'pot') { const b = potInkBox(el); return { x: b.left, y: b.top, w: b.w, h: b.h }; }
      if (kind === 'bin') { const b = binInkBox(el); return { x: b.x, y: b.y - 16, w: b.w, h: b.h }; }
      if (kind === 'can') return CAN_INK;
      if (kind === 'clock') return CLOCK_INK;
      if (kind === 'candle') return CANDLE_INK;
      if (kind === 'shortCandle') return SHORT_CANDLE_INK;
      if (kind === 'lamp') {
        return { x: el.dataset.facing === 'right' ? 11 : LAMP_INK.x, y: LAMP_INK.y, w: LAMP_INK.w, h: LAMP_INK.h };
      }
      if (kind === 'driedFlowers') return DRIED_FLOWERS_INK;
      if (kind === 'shelf') { const i = shelfInk(el); return { x: i.x, y: 32 - shelfH(el) + i.y, w: i.w, h: i.h }; }
      if (kind === 'banner') return BANNER_INK;
      return HANGING_INK;
    }
    function marqueeHitboxRect(kind, el, pos) {
      const ink = marqueeInkOffset(kind, el);
      const p = pos || marqueePosOf(kind, el);
      const top = marqueeIsWall(kind)
        ? p.top + ink.y
        : SLOT_ROW_TOP[p.row] + effectiveStackDy(el) + ink.y;
      return { left: p.left + ink.x, top, w: ink.w, h: ink.h };
    }
    function marqueeAllItems() {
      const lists = marqueeItemLists();
      const out = [];
      for (const kind of Object.keys(lists)) {
        for (const el of lists[kind]) out.push({ kind, el });
      }
      return out;
    }
    function pruneMarqueeSelection() {
      if (!marqueeSelection.size) return 0;
      const valid = new Set(marqueeAllItems().map(it => it.el));
      for (const el of [...marqueeSelection]) {
        if (!valid.has(el)) {
          el.classList.remove('is-marquee-selected');
          marqueeSelection.delete(el);
        }
      }
      return marqueeSelection.size;
    }
    function refreshMarqueeSelectionVisual(lift) {
      if (!marqueeSelection.size && !marqueeOverlayEls.length) return;
      pruneMarqueeSelection();
      // Overlay elements are reused by role and only
      // repositioned: tearing the box/handles down and
      // recreating them on every resize move churns
      // the paint layer under the shelf and can leave
      // a ghost copy of it behind (his report).
      const wanted = [];
      for (const el of marqueeSelection) {
        const kind = marqueeKindOf(el);
        if (!kind) continue;
        const r = marqueeHitboxRect(kind, el);
        wanted.push({
          role: 'box:' + wanted.length,
          cls: 'marquee-selected-box',
          left: r.left, top: r.top - (lift && !marqueeIsWall(kind) ? 2 : 0),
          w: r.w, h: r.h,
        });
      }
      // A lone selected shelf wears resize handles on
      // its hitbox edges (his word): dragging one
      // stretches the shelf.
      if (marqueeSelection.size === 1 && (!marqueeAnyDragActive() || shelfResizeState)) {
        const el = [...marqueeSelection][0];
        if (marqueeKindOf(el) === 'shelf') {
          const r = marqueeHitboxRect('shelf', el);
          const cx = r.left + r.w / 2;
          const cy = r.top + r.h / 2;
          const spots = {
            nw: [r.left, r.top], n: [cx, r.top], ne: [r.left + r.w, r.top],
            e: [r.left + r.w, cy], se: [r.left + r.w, r.top + r.h],
            s: [cx, r.top + r.h], sw: [r.left, r.top + r.h], w: [r.left, cy],
          };
          for (const name of Object.keys(spots)) {
            wanted.push({
              role: 'handle:' + name, cls: 'marquee-resize-handle', handle: name,
              left: spots[name][0] - 1.25, top: spots[name][1] - 1.25,
            });
          }
        }
      }
      const pool = new Map(marqueeOverlayEls.map(el => [el.dataset.overlayRole, el]));
      const next = [];
      for (const spec of wanted) {
        let el = pool.get(spec.role);
        if (el) pool.delete(spec.role);
        else {
          el = document.createElement('div');
          el.classList.add(spec.cls);
          el.dataset.overlayRole = spec.role;
          if (spec.handle) el.dataset.handle = spec.handle;
          stageEl.appendChild(el);
        }
        el.style.left = `calc(${spec.left}px * var(--scale))`;
        el.style.top = `calc(${spec.top}px * var(--scale))`;
        if (spec.w !== undefined) {
          el.style.width = `calc(${spec.w}px * var(--scale))`;
          el.style.height = `calc(${spec.h}px * var(--scale))`;
        }
        next.push(el);
      }
      pool.forEach(el => el.remove());
      marqueeOverlayEls = next;
    }
    function setMarqueeSelection(els) {
      for (const el of marqueeSelection) el.classList.remove('is-marquee-selected');
      marqueeSelection.clear();
      for (const el of els) {
        marqueeSelection.add(el);
        el.classList.add('is-marquee-selected');
      }
      refreshMarqueeSelectionVisual();
    }
    function clearMarqueeSelection() {
      if (!marqueeSelection.size && !marqueeOverlayEls.length) return;
      setMarqueeSelection([]);
    }
    // Clicking a shelf selects it alone (his word), so
    // its resize handles appear without a marquee drag.
    function selectShelfForAdjust(e) {
      const shelf = shelfAtPoint(e.clientX, e.clientY);
      if (!shelf) return false;
      setMarqueeSelection([shelf]);
      return true;
    }
    function marqueeSelectRect(rect) {
      const hits = marqueeAllItems()
        .filter(({ kind, el }) => {
          const r = marqueeHitboxRect(kind, el);
          return r.left < rect.left + rect.w && rect.left < r.left + r.w
            && r.top < rect.top + rect.h && rect.top < r.top + r.h;
        })
        .map(it => it.el);
      setMarqueeSelection(hits);
      return hits;
    }
    function marqueeDesignPoint(e, stageRect) {
      const rect = stageRect || stageEl.getBoundingClientRect();
      return {
        x: (e.clientX - rect.left) * (256 / (rect.width || 1)),
        y: (e.clientY - rect.top) * (144 / (rect.height || 1)),
        rect,
      };
    }
    function marqueeRectFrom(a, b) {
      return {
        left: Math.min(a.x, b.x), top: Math.min(a.y, b.y),
        w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y),
      };
    }
    // A panel owns the screen (the details popup is the
    // exception: it is click-through, and a marquee drag
    // closes it like an item drag does, while a plain
    // empty click still closes it as before).
    function marqueePanelOpen() {
      return modal.classList.contains('is-open')
        || shopModal.classList.contains('is-open')
        || flowerModal.classList.contains('is-open')
        || binPage.classList.contains('is-open')
        || (dewModal && dewModal.classList.contains('is-open'))
        || (cnModal && cnModal.classList.contains('is-open'))
        || (signInModal && signInModal.classList.contains('is-open'));
    }
    function marqueeAnyDragActive() {
      return !!(dragState || binDragState || canDragState || clockDragState
        || candleDragState || shortCandleDragState || lampDragState || shelfDragState
        || bannerDragState || hangingDragState || driedFlowersDragState || shelfResizeState);
    }
    // Does this press grab an item (or collect dew)?
    // The plant artwork counts: a press there is the
    // plant's click, not empty space.
    function marqueePressHitsItem(e) {
      return !!(dewPotAtPoint(e.clientX, e.clientY)
        || potAtPoint(e.clientX, e.clientY, isInPlantZone)
        || binAtPoint(e.clientX, e.clientY)
        || canAtPoint(e.clientX, e.clientY)
        || clockAtPoint(e.clientX, e.clientY)
        || candleAtPoint(e.clientX, e.clientY)
        || shortCandleAtPoint(e.clientX, e.clientY)
        || lampAtPoint(e.clientX, e.clientY)
        || shelfAtPoint(e.clientX, e.clientY)
        || bannerAtPoint(e.clientX, e.clientY)
        || driedFlowersAtPoint(e.clientX, e.clientY)
        || hangingAtPoint(e.clientX, e.clientY));
    }
    function beginMarquee(e) {
      if (e.button !== undefined && e.button !== 0) return;
      // A resize handle press wins over everything
      // beneath it.
      const handleEl = e.target && e.target.closest
        ? e.target.closest('.marquee-resize-handle') : null;
      if (handleEl && handleEl.dataset && handleEl.dataset.handle) {
        beginShelfResize(handleEl.dataset.handle, e);
        return;
      }
      if (marqueeState || groupDragState || marqueeAnyDragActive()) return;
      if (!hasMovedFirstPot) return; // the intro tutorial owns the shelf
      if (canTargetState || linkPickState) return; // a pick owns the mouse
      if (marqueePanelOpen()) return;
      // Presses on UI buttons, encounter visitors and
      // panel controls are not empty space; presses on
      // an item's clear canvas fall through to the hit
      // test below, like every other press routing.
      const btn = e.target && e.target.closest
        ? e.target.closest('button, a, input, select, textarea, [role="dialog"]')
        : null;
      if (btn && !marqueeKindOf(btn)) return;
      if (marqueePressHitsItem(e)) return;
      pruneMarqueeSelection();
      const pt = marqueeDesignPoint(e);
      lastPressPoint = { x: e.clientX, y: e.clientY };
      marqueeState = {
        startClientX: e.clientX, startClientY: e.clientY,
        start: { x: pt.x, y: pt.y }, current: { x: pt.x, y: pt.y },
        moved: false, el: null, stageRect: pt.rect,
      };
      try { stageEl.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      e.preventDefault(); // no image drag / text selection
    }
    function moveMarquee(e) {
      if (!marqueeState) return;
      const pt = marqueeDesignPoint(e, marqueeState.stageRect);
      marqueeState.current = {
        x: Math.max(0, Math.min(256, pt.x)),
        y: Math.max(0, Math.min(144, pt.y)),
      };
      if (!marqueeState.moved
        && Math.hypot(pt.x - marqueeState.start.x, pt.y - marqueeState.start.y) < DRAG_THRESHOLD) return;
      if (!marqueeState.moved) {
        marqueeState.moved = true;
        closePlantDetailsModal();
        hideNamePopup();
        const el = document.createElement('div');
        el.classList.add('marquee-rect');
        stageEl.appendChild(el);
        marqueeState.el = el;
      }
      e.preventDefault();
      const r = marqueeRectFrom(marqueeState.start, marqueeState.current);
      marqueeState.el.style.left = `calc(${r.left}px * var(--scale))`;
      marqueeState.el.style.top = `calc(${r.top}px * var(--scale))`;
      marqueeState.el.style.width = `calc(${r.w}px * var(--scale))`;
      marqueeState.el.style.height = `calc(${r.h}px * var(--scale))`;
    }
    function endMarquee(e, cancelled) {
      if (!marqueeState) return;
      const state = marqueeState;
      marqueeState = null;
      if (state.el) state.el.remove();
      if (cancelled) return; // selection unchanged
      if (!state.moved) {
        clearMarqueeSelection(); // a plain empty click
        return;
      }
      marqueeSelectRect(marqueeRectFrom(state.start, state.current));
    }
    function cancelMarquee() { endMarquee(null, true); }

    // ---- Shelf resize (his word) ----
    // A lone marquee-selected shelf wears handles on
    // its hitbox edges; dragging one stretches the
    // shelf (bottom anchored to its row; vertical
    // resize grows only the legs). Riders stay on the
    // board at the new height, sliding in if the
    // board shrank under them; one that no longer
    // fits unstacks where it stands. Front items
    // that no longer qualify are let go, and a shelf
    // grown over items adopts them in front on
    // release, like a shelf drop. Width growth stops
    // where blocking (or front adoption) says no.
    // Nearest left where the item still qualifies on
    // the carrier (half its hitbox over the board)
    // and clears sibling riders; null if no room.
    function clampStackLeft(el, left, row, carrier) {
      const ri = riderInk(el);
      const ci = carrierInk(carrier);
      const cp = carrierPos(carrier);
      const lo = Math.ceil(cp.left + ci.x - ri.x - ri.w / 2);
      const hi = Math.floor(cp.left + ci.x + ci.w - ri.x - ri.w / 2);
      if (lo > hi) return null;
      const clamped = clampRiderLeft(el, Math.max(lo, Math.min(hi, left)), row, carrier);
      if (clamped === null || clamped < lo || clamped > hi) return null;
      return clamped;
    }
    function applyShelfSize(shelf, left, w, h) {
      const guarded = [shelf,
        ...ridersOf(shelf).filter(r => r.classList.contains('shelf-item'))]
        .filter(el => !el.classList.contains('is-resizing'));
      guarded.forEach(el => el.classList.add('is-resizing'));
      const pos = getShelfPos(shelf);
      shelf.dataset.shelfW = String(clampShelfW(w, shelf));
      shelf.dataset.shelfH = String(clampShelfH(h, shelf));
      // Riders ride at the board's new height.
      for (const rider of ridersOf(shelf)) {
        rider.dataset.stackDy = String(carrierStackDy(shelf));
      }
      // A shelf riding a carrier stays half over it.
      if (shelf.dataset.stackedOn) {
        const carrier = carrierById(shelf.dataset.stackedOn);
        if (carrier && !stackQualifies(shelf, left, pos.row, carrier)) {
          const clamped = clampStackLeft(shelf, left, pos.row, carrier);
          if (clamped !== null) left = clamped;
        }
      }
      setShelfPos(shelf, left, pos.row);
      for (const rider of ridersOf(shelf)) {
        const rp = shelfItemPos(rider);
        if (!stackQualifies(rider, rp.left, rp.row, shelf)
          || riderOverlapsSibling(rider, rp.left, shelf)) {
          const clamped = clampStackLeft(rider, rp.left, rp.row, shelf);
          if (clamped === null) unstackItem(rider); // no room left up there
          else setShelfItemPos(rider, clamped, rp.row);
        }
      }
      // Front items of this shelf, and of any shelf
      // riding it (their surface is this board, whose
      // height just changed), re-qualify and re-seat.
      const frontHosts = [shelf,
        ...ridersOf(shelf).filter(r => r.classList.contains('shelf-item'))];
      for (const host of frontHosts) {
        for (const el of underItemsOf(host)) {
          const ep = shelfItemPos(el);
          if (!underQualifies(el, ep.left, ep.row, host)) clearUnder(el);
          else {
            setUnderShelf(el, host);
            setShelfItemPos(el, ep.left, ep.row);
            applyUnderZ(el, ep.row);
          }
        }
      }
      if (guarded.length) {
        void shelf.offsetWidth; // settle before transitions return
        guarded.forEach(el => el.classList.remove('is-resizing'));
      }
    }
    function beginShelfResize(handle, e) {
      if (shelfResizeState || groupDragState || marqueeState) return;
      if (marqueePanelOpen() || canTargetState || linkPickState) return;
      if (pruneMarqueeSelection() !== 1) return;
      const shelf = [...marqueeSelection][0];
      if (marqueeKindOf(shelf) !== 'shelf') return;
      lastPressPoint = { x: e.clientX, y: e.clientY };
      clearAllClickSuppression();
      const pt = marqueeDesignPoint(e);
      shelfResizeState = {
        shelf, handle,
        startClientX: e.clientX, startClientY: e.clientY,
        stageRect: pt.rect, moved: false,
        origPos: getShelfPos(shelf),
        origW: shelfW(shelf), origH: shelfH(shelf),
      };
      shelf.classList.add('is-resizing');
      try { stageEl.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      e.preventDefault();
    }
    function moveShelfResize(e) {
      if (!shelfResizeState) return;
      const state = shelfResizeState;
      const shelf = state.shelf;
      const dx = Math.round((e.clientX - state.startClientX)
        * (256 / (state.stageRect.width || 1)));
      const dy = Math.round((e.clientY - state.startClientY)
        * (144 / (state.stageRect.height || 1)));
      if (!state.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
      if (!state.moved) bringShelfToFront(shelf); // in front while resizing too
      state.moved = true;
      e.preventDefault();
      let left = state.origPos.left;
      let w = state.origW;
      let h = state.origH;
      if (state.handle.includes('e')) w = state.origW + dx;
      if (state.handle.includes('w')) { w = state.origW - dx; left = state.origPos.left + dx; }
      if (state.handle.includes('n')) h = state.origH - dy;
      if (state.handle.includes('s')) h = state.origH + dy;
      w = clampShelfW(w, shelf);
      h = clampShelfH(h, shelf);
      // The box stays on the shelf: left edge at the
      // shelf's left, right edge at its right (215).
      if (state.handle.includes('w')) left = state.origPos.left + state.origW - w;
      if (left < POT_MIN_LEFT) { w -= POT_MIN_LEFT - left; left = POT_MIN_LEFT; }
      if (left + w > 215) w = 215 - left;
      w = clampShelfW(w, shelf);
      if (state.handle.includes('w')) left = state.origPos.left + state.origW - w;
      // Width growth stops where blocking says no:
      // step back toward the original size until the
      // spot is free (or front-adoptable).
      const row = state.origPos.row;
      let guard = 0;
      shelf.dataset.shelfW = String(w); // shelfDropFree reads the current ink
      while (guard++ < 200 && !shelfDropFree(left, row, shelf)
        && (w !== state.origW || left !== state.origPos.left)) {
        if (w > state.origW) { w--; if (state.handle.includes('w')) left++; }
        else if (left < state.origPos.left) left++;
        else break;
        shelf.dataset.shelfW = String(w);
      }
      applyShelfSize(shelf, left, w, h);
      refreshMarqueeSelectionVisual();
    }
    function endShelfResize(e, cancelled) {
      if (!shelfResizeState) return;
      const state = shelfResizeState;
      shelfResizeState = null;
      const shelf = state.shelf;
      if (cancelled) {
        applyShelfSize(shelf, state.origPos.left, state.origW, state.origH);
      } else if (state.moved) {
        adoptUnderItems(shelf);
        bringShelfToFront(shelf); // last resized, in front
        recordMove('shelf', shelf,
          { ...state.origPos, w: state.origW, h: state.origH },
          { ...getShelfPos(shelf), w: shelfW(shelf), h: shelfH(shelf) });
        saveGarden();
      }
      void shelf.offsetWidth; // settle before transitions return
      shelf.classList.remove('is-resizing');
      refreshMarqueeSelectionVisual();
    }
    // Double-clicking a shelf resets its size to
    // natural (his word). Growing back respects
    // blocking like a shelf drop: the shelf slides to
    // the nearest free spot on its row (items it lands
    // over stand in front of it), and if the row has
    // no room at natural size nothing changes. A
    // shelf riding a carrier slides along the board
    // instead; no room there also leaves it as is.
    // Riders stay on the board and front items
    // re-qualify through applyShelfSize; Ctrl+Z
    // undoes it like a resize.
    function resetShelfSize(shelf) {
      const orig = { ...getShelfPos(shelf), w: shelfW(shelf), h: shelfH(shelf) };
      const natW = shelfBaseW(shelf);
      if (orig.w === natW && orig.h === 32) return false;
      // Tentative natural size: the blocking tests
      // read the current ink.
      shelf.dataset.shelfW = String(natW);
      shelf.dataset.shelfH = '32';
      let left = orig.left;
      if (shelf.dataset.stackedOn) {
        const carrier = carrierById(shelf.dataset.stackedOn);
        if (carrier && (!stackQualifies(shelf, left, orig.row, carrier)
          || riderOverlapsSibling(shelf, left, carrier))) {
          const clamped = clampStackLeft(shelf, left, orig.row, carrier);
          if (clamped === null) {
            shelf.dataset.shelfW = String(orig.w);
            shelf.dataset.shelfH = String(orig.h);
            return false; // no room on the carrier
          }
          left = clamped;
        }
      } else {
        const target = resolveShelfDrop(left, orig.row, shelf);
        if (!target) {
          shelf.dataset.shelfW = String(orig.w);
          shelf.dataset.shelfH = String(orig.h);
          return false; // row full at natural size
        }
        left = target.left;
      }
      applyShelfSize(shelf, left, natW, 32);
      adoptUnderItems(shelf);
      bringShelfToFront(shelf); // last resized, in front
      recordMove('shelf', shelf, orig,
        { ...getShelfPos(shelf), w: shelfW(shelf), h: shelfH(shelf) });
      saveGarden();
      refreshMarqueeSelectionVisual();
      return true;
    }
    function handleShelfDoubleClick(e) {
      if (marqueePanelOpen() || canTargetState || linkPickState) return;
      if (marqueeAnyDragActive() || groupDragState || marqueeState) return;
      const shelf = shelfAtPoint(e.clientX, e.clientY);
      if (!shelf) return;
      setMarqueeSelection([shelf]); // handles stay up, at natural size
      resetShelfSize(shelf);
    }


    // ---- Group drag ----
    function armAllClickSuppression() {
      armPotClickSuppression();
      armBinClickSuppression();
      armCanClickSuppression();
      armClockClickSuppression();
      armCandleClickSuppression();
      armShortCandleClickSuppression();
      armLampClickSuppression();
      armShelfClickSuppression();
      armBannerClickSuppression();
      armHangingClickSuppression();
      armDriedFlowersClickSuppression();
    }
    function clearAllClickSuppression() {
      suppressNextPotClick = false;
      suppressPotClickFor = null;
      suppressBinClick = false;
      suppressCanClick = false;
      suppressClockClick = false;
      suppressCandleClick = false;
      suppressShortCandleClick = false;
      suppressLampClick = false;
      suppressShelfClick = false;
      suppressBannerClick = false;
      suppressHangingClick = false;
      suppressDriedFlowersClick = false;
    }
    // Called at the top of every begin*Drag: a press on
    // a selected item (with company) starts a group
    // drag instead of the single drag; a press on an
    // unselected item clears the selection and drags
    // alone. Returns true when the single drag must
    // not start.
    function marqueeBeginGuard(el, e) {
      if (groupDragState || marqueeState || shelfResizeState) return true;
      if (pruneMarqueeSelection() > 1 && marqueeSelection.has(el)) {
        beginGroupDrag(el, e);
        return true;
      }
      if (marqueeSelection.size && !marqueeSelection.has(el)) clearMarqueeSelection();
      return false;
    }
    function beginGroupDrag(anchor, e) {
      if (groupDragState || marqueeAnyDragActive()) return;
      if (e.button !== undefined && e.button !== 0) return;
      lastPressPoint = { x: e.clientX, y: e.clientY };
      clearAllClickSuppression();
      const items = marqueeAllItems()
        .filter(it => marqueeSelection.has(it.el))
        .map(it => ({
          kind: it.kind, el: it.el,
          orig: marqueePosOf(it.kind, it.el),
          wasStackedOn: it.el.dataset.stackedOn || null,
          wasUnderShelf: it.el.dataset.underShelf || null,
        wasUnderShelf: it.el.dataset.underShelf || null,
        }));
      const pt = marqueeDesignPoint(e);
      groupDragState = {
        anchor, items,
        startClientX: e.clientX, startClientY: e.clientY,
        startDesignY: pt.y, stageRect: pt.rect,
        moved: false, dx: 0, dy: 0, rowDelta: 0,
      };
      try { anchor.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
    }
    // A rider whose carrier is in the group rides the
    // carrier (setClockPos / setShelfPos carries it)
    // and is not moved directly — moving both would
    // move it twice.
    function groupCarriedRider(state, item) {
      if (!item.wasStackedOn) return false;
      return state.items.some(it => (it.kind === 'clock' || it.kind === 'shelf')
        && (it.el.dataset.clockId === item.wasStackedOn
          || it.el.dataset.shelfId === item.wasStackedOn));
    }
    function groupTargetPos(state, item, dx, dy, rowDelta) {
      if (marqueeIsWall(item.kind)) {
        return { left: item.orig.left + dx, top: item.orig.top + dy };
      }
      const rowIdx = (item.orig.row === 'bottom' ? 1 : 0) + rowDelta;
      return { left: item.orig.left + dx, row: rowIdx === 1 ? 'bottom' : 'top' };
    }
    function applyGroupPositions(state, dx, dy, rowDelta) {
      // Carriers first, so a carried rider lands with
      // its carrier before anything else reads
      // positions.
      const ordered = [...state.items].sort((a, b) =>
        ((a.kind === 'clock' || a.kind === 'shelf') ? 0 : 1)
        - ((b.kind === 'clock' || b.kind === 'shelf') ? 0 : 1));
      for (const item of ordered) {
        if (groupCarriedRider(state, item)) continue;
        marqueeSetPos(item.kind, item.el, groupTargetPos(state, item, dx, dy, rowDelta));
      }
      for (const item of state.items) {
        if (groupCarriedRider(state, item)) item.el.style.zIndex = 51;
        else if (!marqueeIsWall(item.kind)) item.el.style.zIndex = 50;
        if (item.kind === 'clock' || item.kind === 'shelf') liftRiderChain(item.el);
      }
    }
    // Could el stand in front of this shelf at the
    // given hypothetical spots? The group version of
    // underQualifies / shelfDropFree's canGoUnder: at
    // least half the item's hitbox over the shelf's
    // footprint, the shelf itself not stacked, and
    // the item not already in front of another shelf.
    function groupCanGoUnder(el, left, shelf, shelfLeft) {
      if (!shelf) return false;
      if (frontWouldCycle(el, shelf)) return false;
      if (el.dataset.underShelf && el.dataset.underShelf !== shelf.dataset.shelfId) return false;
      const ri = riderInk(el);
      const fs = frontSpace(shelf);
      const overlap = Math.min(left + ri.x + ri.w, shelfLeft + fs.x + fs.w)
        - Math.max(left + ri.x, shelfLeft + fs.x);
      return overlap * 2 >= ri.w;
    }
    // Blocking at a hypothetical group delta: each shelf
    // member's hitbox interval (shrunk 1 per side, the
    // shelfSpotFree convention) against every shelf item
    // outside the group. Group members keep their
    // relative spots, so they never block each other;
    // riders block nothing, as on the shelf. Below-shelf
    // placement works like single drags, both ways (his
    // word): a group shelf landing over an item that
    // can stand in front of it adopts it in front
    // instead of blocking, and a group item dragged
    // in front of an unselected shelf stands there
    // instead of blocking.
    function groupBlockedAt(state, dx, dy, rowDelta) {
      const inGroup = new Set(state.items.map(it => it.el));
      const others = marqueeAllItems().filter(it =>
        !marqueeIsWall(it.kind) && !inGroup.has(it.el));
      for (const item of state.items) {
        if (marqueeIsWall(item.kind) || groupCarriedRider(state, item)) continue;
        const pos = groupTargetPos(state, item, dx, dy, rowDelta);
        const ink = marqueeInkOffset(item.kind, item.el);
        const a0 = pos.left + ink.x + 1;
        const a1 = pos.left + ink.x + ink.w - 1;
        for (const other of others) {
          // Different layers never block (his word):
          // row, on-carrier and front items overlap
          // freely across layers, as in shelfSpotFree.
          if (blockLevel(other.el) !== blockLevel(item.el)) continue;
          if (item.el.dataset.underShelf
            && other.el.dataset.shelfId === item.el.dataset.underShelf) continue;
          if (other.el.dataset.underShelf
            && item.el.dataset.shelfId === other.el.dataset.underShelf) continue;
          const op = marqueePosOf(other.kind, other.el);
          if (op.row !== pos.row) continue;
          const oi = marqueeInkOffset(other.kind, other.el);
          if (a0 < op.left + oi.x + oi.w - 1 && op.left + oi.x + 1 < a1) {
            if (item.kind === 'shelf'
              && groupCanGoUnder(other.el, op.left, item.el, pos.left)) continue;
            if (other.kind === 'shelf'
              && groupCanGoUnder(item.el, pos.left, other.el, op.left)) continue;
            return true;
          }
        }
      }
      return false;
    }
    function groupClampDelta(state, rawDx, rawDy, pointerY) {
      let minDx = -Infinity, maxDx = Infinity;
      let minDy = -Infinity, maxDy = Infinity;
      let minRow = 1, maxRow = 0, hasShelf = false;
      for (const item of state.items) {
        if (item.kind === 'banner') {
          minDx = Math.max(minDx, BANNER_MIN_LEFT - item.orig.left);
          maxDx = Math.min(maxDx, BANNER_MAX_LEFT - item.orig.left);
          minDy = Math.max(minDy, BANNER_MIN_TOP - item.orig.top);
          maxDy = Math.min(maxDy, BANNER_MAX_TOP - item.orig.top);
        } else if (item.kind === 'driedFlowers') {
          minDx = Math.max(minDx, DRIED_FLOWERS_MIN_LEFT - item.orig.left);
          maxDx = Math.min(maxDx, DRIED_FLOWERS_MAX_LEFT - item.orig.left);
          minDy = Math.max(minDy, DRIED_FLOWERS_MIN_TOP - item.orig.top);
          maxDy = Math.min(maxDy, DRIED_FLOWERS_MAX_TOP - item.orig.top);
        } else if (item.kind === 'hanging') {
          minDx = Math.max(minDx, HANGING_MIN_LEFT - item.orig.left);
          maxDx = Math.min(maxDx, HANGING_MAX_LEFT - item.orig.left);
          minDy = Math.max(minDy, HANGING_MIN_TOP - item.orig.top);
          maxDy = Math.min(maxDy, HANGING_MAX_TOP - item.orig.top);
        } else {
          hasShelf = true;
          minDx = Math.max(minDx, POT_MIN_LEFT - item.orig.left);
          maxDx = Math.min(maxDx, (item.kind === 'shelf' ? shelfMaxLeft(item.el) : POT_MAX_LEFT) - item.orig.left);
          const idx = item.orig.row === 'bottom' ? 1 : 0;
          minRow = Math.min(minRow, idx);
          maxRow = Math.max(maxRow, idx);
        }
      }
      const dx = Math.max(minDx, Math.min(maxDx, Math.round(rawDx)));
      const dy = Math.max(minDy, Math.min(maxDy, Math.round(rawDy)));
      let rowDelta = 0;
      if (hasShelf) {
        const anchorItem = state.items.find(it => it.el === state.anchor);
        let desired;
        if (anchorItem && !marqueeIsWall(anchorItem.kind)) {
          const anchorIdx = anchorItem.orig.row === 'bottom' ? 1 : 0;
          const currentRow = (anchorIdx + state.rowDelta) === 1 ? 'bottom' : 'top';
          desired = (dragRow(currentRow, pointerY) === 'bottom' ? 1 : 0) - anchorIdx;
        } else if (pointerY >= BOTTOM_SNAP_POINTER_Y) desired = 1 - minRow;
        else if (pointerY <= TOP_SNAP_POINTER_Y) desired = -maxRow;
        else desired = state.rowDelta;
        rowDelta = Math.max(-minRow, Math.min(1 - maxRow, desired));
      }
      return { dx, dy, rowDelta, minDx, maxDx };
    }
    function moveGroupDrag(e) {
      if (!groupDragState) return;
      const state = groupDragState;
      const w = state.stageRect.width || 1;
      const h = state.stageRect.height || 1;
      const rawDx = (e.clientX - state.startClientX) * (256 / w);
      const rawDy = (e.clientY - state.startClientY) * (144 / h);
      if (!state.moved && Math.hypot(rawDx, rawDy) < DRAG_THRESHOLD) return;
      if (!state.moved) {
        state.moved = true;
        armAllClickSuppression();
        closePlantDetailsModal();
        hideNamePopup();
        for (const item of state.items) {
          // A rider dragged without its carrier
          // unstacks, exactly like a single rider drag.
          if (item.wasStackedOn && !groupCarriedRider(state, item)) unstackItem(item.el);
          if (item.wasUnderShelf
            && !state.items.some(it => it.el.dataset.shelfId === item.wasUnderShelf)) {
            delete item.el.dataset.underShelf;
          }
          if (item.kind === 'shelf') {
            for (const el of underItemsOf(item.el)) {
              if (!state.items.some(it => it.el === el)) clearUnder(el);
            }
          }
          item.el.classList.add('is-dragging');
          if (item.kind === 'pot') notePotDragged(item.el);
          if (item.kind === 'lamp' && item.el._glowEl) item.el._glowEl.style.display = 'none';
          if (groupCarriedRider(state, item)) item.el.classList.add('is-rider-lifted');
        }
      }
      e.preventDefault();
      const pointerY = state.startDesignY + rawDy;
      const clamped = groupClampDelta(state, rawDx, rawDy, pointerY);
      state.dx = clamped.dx;
      state.dy = clamped.dy;
      state.rowDelta = clamped.rowDelta;
      applyGroupPositions(state, state.dx, state.dy, state.rowDelta);
      const blocked = groupBlockedAt(state, state.dx, state.dy, state.rowDelta);
      for (const item of state.items) {
        if (!marqueeIsWall(item.kind)) item.el.classList.toggle('is-blocked', blocked);
      }
      refreshMarqueeSelectionVisual(true);
    }
    // After a group drop lands, front-of-shelf
    // placement settles like a single drop: each group
    // shelf adopts the items in front of it, and each
    // group item standing in front of an unselected
    // shelf becomes that shelf's front-item.
    function groupAdoptUnder(state) {
      const inGroup = new Set(state.items.map(it => it.el));
      // Group items in front of unselected shelves
      // settle first, so a group shelf that was in
      // front of its host goes back in front of it
      // instead of adopting the host in front of
      // itself. A group shelf with no such history
      // landing over a shelf adopts it, like a single
      // shelf drop — group drags have no pointer-height
      // top/front signal to choose by.
      for (const item of state.items) {
        if (marqueeIsWall(item.kind) || groupCarriedRider(state, item)) continue;
        if (item.el.dataset.underShelf || item.el.dataset.stackedOn) continue;
        const pos = marqueePosOf(item.kind, item.el);
        // Prefer the shelf whose surface the item is
        // already standing at (front of a stacked
        // shelf keeps its host-board height), then
        // the deepest board.
        const hosts = [...shelfs].sort((a, b) =>
          Math.abs(effectiveStackDy(a) - effectiveStackDy(item.el))
          - Math.abs(effectiveStackDy(b) - effectiveStackDy(item.el))
          || carrierBoardTop(b) - carrierBoardTop(a));
        for (const shelf of hosts) {
          if (inGroup.has(shelf)) continue;
          if (item.kind === 'shelf'
            && shelf.dataset.shelfId !== item.wasUnderShelf) continue;
          if (underQualifies(item.el, pos.left, pos.row, shelf)) {
            setUnderShelf(item.el, shelf);
            if (item.kind === 'shelf') setShelfPos(item.el, pos.left, pos.row);
            else {
              setShelfItemPos(item.el, pos.left, pos.row);
              applyUnderZ(item.el, pos.row);
            }
            break;
          }
        }
      }
      for (const item of state.items) {
        if (item.kind === 'shelf') adoptUnderItems(item.el);
      }
      // Anything left with a front height but no shelf
      // in front of it drops back to the row.
      for (const item of state.items) {
        if (marqueeIsWall(item.kind) || groupCarriedRider(state, item)) continue;
        if (!item.el.dataset.stackedOn && !item.el.dataset.underShelf
          && item.el.dataset.stackDy) {
          delete item.el.dataset.stackDy;
          marqueeSetPos(item.kind, item.el, marqueePosOf(item.kind, item.el));
        }
      }
    }
    function restoreGroupOrigin(state) {
      const ordered = [...state.items].sort((a, b) =>
        ((a.kind === 'clock' || a.kind === 'shelf') ? 0 : 1)
        - ((b.kind === 'clock' || b.kind === 'shelf') ? 0 : 1));
      for (const item of ordered) {
        if (groupCarriedRider(state, item)) continue; // the carrier carries it back
        if (item.wasStackedOn && !marqueeIsWall(item.kind)) {
          const carrier = carrierById(item.wasStackedOn);
          if (carrier) {
            stackOnCarrier(item.el, carrier, item.orig.left - carrierPos(carrier).left);
            continue;
          }
        }
        unstackItem(item.el);
        delete item.el.dataset.stackDy;
        if (item.wasUnderShelf) item.el.dataset.underShelf = item.wasUnderShelf;
        marqueeSetPos(item.kind, item.el, item.orig);
        if (item.wasUnderShelf) applyUnderZ(item.el, item.orig.row);
      }
      // The shelf is back where it started: items that
      // were in front of it (cleared when the drag
      // began) are in front of it again.
      for (const item of state.items) {
        if (item.kind === 'shelf') adoptUnderItems(item.el);
      }
    }
    function endGroupDrag(e, cancelled) {
      if (!groupDragState) return;
      const state = groupDragState;
      groupDragState = null;
      if (!state.moved && !cancelled && e && typeof e.clientX === 'number') {
        // Fast flick with no move events: a drag, not a
        // click — swallow the click, move nothing (the
        // single-item drags behave the same way).
        const w = state.stageRect.width || 1;
        const h = state.stageRect.height || 1;
        const dx = (e.clientX - state.startClientX) * (256 / w);
        const dy = (e.clientY - state.startClientY) * (144 / h);
        if (Math.hypot(dx, dy) >= DRAG_THRESHOLD) {
          state.moved = true;
          armAllClickSuppression();
          closePlantDetailsModal();
          return;
        }
      }
      if (!state.moved) return; // plain click on a selected item
      armAllClickSuppression();
      unliftRiders();
      for (const item of state.items) {
        item.el.classList.remove('is-dragging', 'is-blocked', 'is-rider-lifted');
        if (item.kind === 'lamp' && item.el._glowEl) item.el._glowEl.style.display = '';
      }
      if (cancelled) {
        restoreGroupOrigin(state);
      } else {
        // Resolve like a single drop: the spot itself if
        // free, else slide the whole group sideways to
        // the nearest free delta (left first), else the
        // whole group snaps back.
        const { minDx, maxDx } = groupClampDelta(state, state.dx, state.dy, state.startDesignY);
        let chosen = null;
        if (!groupBlockedAt(state, state.dx, state.dy, state.rowDelta)) {
          chosen = state.dx;
        } else {
          for (let d = 1; d <= maxDx - minDx && chosen === null; d++) {
            if (state.dx - d >= minDx
              && !groupBlockedAt(state, state.dx - d, state.dy, state.rowDelta)) chosen = state.dx - d;
            else if (state.dx + d <= maxDx
              && !groupBlockedAt(state, state.dx + d, state.dy, state.rowDelta)) chosen = state.dx + d;
          }
        }
        if (chosen === null) {
          restoreGroupOrigin(state);
        } else {
          applyGroupPositions(state, chosen, state.dy, state.rowDelta);
          groupAdoptUnder(state);
          // Group shelves were just moved: in front,
          // their relative order kept.
          for (const item of state.items.filter(it => it.kind === 'shelf')
            .sort((a, b) => shelfZ(a.el) - shelfZ(b.el))) {
            bringShelfToFront(item.el);
          }
          for (const item of state.items) bringGlowSourceFront(item.el);
          recordGroupMove(state);
          if (state.items.some(it => it.kind === 'pot')) {
            noteFirstPotMoved();
            playSfx('potplace');
          }
        }
      }
      // Restore paint order the drag lift overrode.
      for (const item of state.items) {
        if (groupCarriedRider(state, item)) {
          const pos = marqueePosOf(item.kind, item.el);
          item.el.style.zIndex = stackedZ(item.el, pos.row);
          syncGlowLayer(item.el);
        } else if (item.kind === 'pot') updatePotZOrder(item.el);
        else if (!marqueeIsWall(item.kind)) {
          marqueeSetPos(item.kind, item.el, marqueePosOf(item.kind, item.el));
        }
      }
      refreshMarqueeSelectionVisual();
      saveGarden();
    }
    // One undo entry for the whole group (Ctrl+Z puts
    // every item back where the group drag started).
    function recordGroupMove(state) {
      const changed = state.items.some(item => {
        const now = marqueePosOf(item.kind, item.el);
        return now.left !== item.orig.left || now.row !== item.orig.row || now.top !== item.orig.top;
      });
      if (!changed) return;
      moveUndoStack.push({
        kind: 'group',
        items: state.items.map(it => ({ kind: it.kind, el: it.el, from: { ...it.orig } })),
      });
      if (moveUndoStack.length > 10) moveUndoStack.shift();
    }

    stageEl.addEventListener('pointerdown', beginMarquee);
    stageEl.addEventListener('dblclick', handleShelfDoubleClick);
    stageEl.addEventListener('pointermove', (e) => {
      if (shelfResizeState) moveShelfResize(e);
      else if (groupDragState) moveGroupDrag(e);
      else if (marqueeState) moveMarquee(e);
      else if (marqueeSelection.size && marqueeAnyDragActive()) refreshMarqueeSelectionVisual(true);
    });
    stageEl.addEventListener('pointerup', (e) => {
      if (shelfResizeState) endShelfResize(e, false);
      else if (groupDragState) endGroupDrag(e, false);
      else if (marqueeState) endMarquee(e, false);
    });
    stageEl.addEventListener('pointercancel', (e) => {
      if (shelfResizeState) endShelfResize(e, true);
      else if (groupDragState) endGroupDrag(e, true);
      else if (marqueeState) endMarquee(e, true);
    });
    // Releases outside the stage still end the gesture
    // (the element handlers above run first when the
    // release lands on the stage, making these no-ops).
    document.addEventListener('pointermove', (e) => {
      // Inside the stage the stage handler above has
      // already run for this event.
      if (e.target && e.target.closest && e.target.closest('.home-screen')) return;
      if (shelfResizeState) moveShelfResize(e);
      else if (groupDragState) moveGroupDrag(e);
      else if (marqueeState) moveMarquee(e);
    });

    // ---------- Clock notifications (his word) ----------
    // Clicking a clock opens "Set Alarm", styled
    // like the add-plant page. Each clock holds 3 alarms;
    // an alarm is a time plus either a Repeat rule (the
    // add-plant page's) or a linked plant — it fires at
    // that time on the plant's due days. The two are
    // mutually exclusive. Firing shows a browser
    // notification (the site must be open in a tab).
    const cnModal = document.getElementById('clock-notify-modal');
    let cnClock = null;
    let cnAlarmIndex = 0;
    let cnDraft = null; // the alarm being edited (not yet saved)
    let cnEditing = false; // false: empty slot, only Add alarm shows
    let linkPickState = null;

    function defaultAlarm() {
      return {
        time: '09:00', mode: 'repeat', repeatType: 'daily',
        repeatDays: ['sun', 'mon'], repeatDayNum: 1, repeatMonth: 0,
        plantName: '',
      };
    }
    function clockAlarms(clock) {
      if (!clock._alarms) clock._alarms = [null, null, null];
      return clock._alarms;
    }
    function cnEl(id) { return document.getElementById(id); }
    function pad2(n) { return String(n).padStart(2, '0'); }

    function renderClockMenu() {
      if (!cnModal || !cnDraft) return;
      cnModal.querySelectorAll('.cn-alarm-tab').forEach((tab, i) => {
        tab.classList.toggle('is-active', i === cnAlarmIndex);
        tab.style.color = i === cnAlarmIndex ? '#000' : '';
      });
      const linked = cnDraft.mode === 'plant';
      cnEl('cn-add').hidden = cnEditing;
      cnEl('cn-mode-row').hidden = !cnEditing;
      cnEl('cn-mode-val').textContent = linked ? 'Link plant' : 'Set time';
      const [hh, mm] = cnDraft.time.split(':');
      cnEl('cn-hour-val').textContent = hh;
      cnEl('cn-min-val').textContent = mm;
      cnEl('cn-repeat-row').hidden = linked || !cnEditing;
      // No time until a plant is actually linked (his word).
      cnEl('cn-time-row').hidden = !cnEditing || (linked && !cnDraft.plantName);
      const linkedText = cnEl('cn-linked-text');
      linkedText.hidden = !cnEditing || !linked || !cnDraft.plantName;
      if (linked) {
        linkedText.textContent = 'On ' + cnDraft.time + ' during ' + (cnDraft.plantName || 'plant') + "'s due day";
      }
      cnEl('cn-repeat-val').textContent = cnDraft.repeatType;
      cnEl('cn-days-picker').hidden = cnDraft.repeatType !== 'weekly';
      cnEl('cn-monthly-picker').hidden = cnDraft.repeatType !== 'monthly';
      cnEl('cn-yearly-picker').hidden = cnDraft.repeatType !== 'yearly';
      cnModal.querySelectorAll('.cn-day-btn').forEach(btn => {
        btn.classList.toggle('is-active', cnDraft.repeatDays.includes(btn.dataset.day));
      });
      cnEl('cn-day-num').value = cnDraft.repeatDayNum || '';
      cnEl('cn-ordinal-suffix').textContent = getOrdinalSuffix(cnDraft.repeatDayNum || 1);
      cnEl('cn-year-month-val').textContent = monthNames[cnDraft.repeatMonth || 0];
      cnEl('cn-year-day-num').value = cnDraft.repeatDayNum || '';
      cnEl('cn-year-ordinal-suffix').textContent = getOrdinalSuffix(cnDraft.repeatDayNum || 1);
      cnEl('cn-link-btn').hidden = !cnEditing || !linked;
      cnEl('cn-link-btn').textContent = cnDraft.plantName ? 'relink' : 'click to link';
      cnEl('cn-clear').hidden = !cnEditing || !clockAlarms(cnClock)[cnAlarmIndex];
    }

    function selectCnAlarm(i) {
      cnAlarmIndex = i;
      const saved = clockAlarms(cnClock)[i];
      cnEditing = !!saved;
      cnDraft = saved ? JSON.parse(JSON.stringify(saved)) : defaultAlarm();
      renderClockMenu();
    }

    function commitCnAlarm() {
      if (!cnClock || !cnDraft) return;
      clockAlarms(cnClock)[cnAlarmIndex] = JSON.parse(JSON.stringify(cnDraft));
      // First alarm set: ask for notification permission.
      if (typeof Notification !== 'undefined' && Notification.permission === 'default'
        && Notification.requestPermission) {
        Notification.requestPermission();
      }
      saveGarden();
      renderClockMenu();
    }

    function openClockMenu(clock) {
      if (!cnModal) return;
      closeOtherPanels('clock');
      cnClock = clock;
      selectCnAlarm(0);
      cnModal.classList.remove('is-closing');
      cnModal.classList.add('is-open');
      cnModal.setAttribute('aria-hidden', 'false');
    }

    function closeClockMenu() {
      if (!cnModal || !cnModal.classList.contains('is-open') || cnModal.classList.contains('is-closing')) return;
      if (sfxSuppressNextClose) sfxSuppressNextClose = false;
      else playSfx('close');
      cnModal.classList.remove('is-open');
      cnModal.classList.add('is-closing');
      cnModal.setAttribute('aria-hidden', 'true');
      function onAnimationEnd(e) {
        if (e.animationName === 'ap-fall-fade-out') {
          cnModal.classList.remove('is-closing');
          cnModal.removeEventListener('animationend', onAnimationEnd);
        }
      }
      cnModal.addEventListener('animationend', onAnimationEnd);
    }

    // Link plant: the menu closes and down arrows point
    // at every plant (the can pick's arrows); clicking a
    // plant links it and the menu reopens.
    function beginLinkPick() {
      const clock = cnClock;
      const index = cnAlarmIndex;
      const draft = cnDraft;
      closeClockMenu();
      endLinkPick();
      const els = [];
      pots.forEach(pot => {
        if (!pot.classList.contains('has-plant') || pot.dataset.decor === 'true') return;
        const ink = plantInkBox(pot);
        const p = getPotPos(pot);
        const potInk = potInkBox(pot);
        const arrow = document.createElement('img');
        arrow.classList.add('can-arrow');
        arrow.src = 'assets/ui-arrow-down.png';
        arrow.alt = '';
        arrow.style.left = `calc(${p.left + potInk.left + potInk.w / 2 - 4.5}px * var(--scale))`;
        arrow.style.top = `calc(${SLOT_ROW_TOP[p.row] + (ink ? ink.top : 0) - 3 - 11 + effectiveStackDy(pot)}px * var(--scale))`;
        stageEl.appendChild(arrow);
        els.push(arrow);
      });
      const prompt = document.createElement('div');
      prompt.classList.add('can-prompt');
      prompt.textContent = 'choose a plant to link';
      const cp = getClockPos(clock);
      prompt.style.left = `calc(${cp.left + 16}px * var(--scale))`;
      prompt.style.top = `calc(${SLOT_ROW_TOP[cp.row] + effectiveStackDy(clock) + CLOCK_INK.y - 5}px * var(--scale))`;
      stageEl.appendChild(prompt);
      els.push(prompt);
      linkPickState = { clock, index, draft, els };
    }

    function endLinkPick() {
      if (!linkPickState) return;
      linkPickState.els.forEach(el => el.remove());
      linkPickState = null;
    }

    document.addEventListener('pointerdown', (e) => {
      if (!linkPickState) return;
      e.stopPropagation();
    }, true);
    document.addEventListener('click', (e) => {
      if (!linkPickState) return;
      e.stopPropagation();
      e.preventDefault();
      const { clock, index, draft } = linkPickState;
      endLinkPick();
      const pot = (e.clientX || e.clientY)
        ? potAtPoint(e.clientX, e.clientY, isInPlantZone) : null;
      if (!pot || !pot.classList.contains('has-plant') || pot.dataset.decor === 'true') return;
      draft.mode = 'plant';
      draft.plantName = pot.dataset.plantName || 'plant';
      cnClock = clock;
      cnAlarmIndex = index;
      cnDraft = draft;
      commitCnAlarm();
      openClockMenu(clock);
      selectCnAlarm(index);
    }, true);

    if (cnModal) {
      cnModal.querySelectorAll('.cn-alarm-tab').forEach(tab => {
        tab.addEventListener('click', () => selectCnAlarm(Number(tab.dataset.alarm)));
      });
      cnEl('cn-close').addEventListener('click', closeClockMenu);
      // Set time / Link plant scrolls like Repeat (his
      // word); scrolling to Link plant starts the pick.
      const stepMode = () => {
        if (cnDraft.mode === 'plant') {
          cnDraft.mode = 'repeat';
          commitCnAlarm();
        } else {
          // Shows the "click to link" button; the pick
          // starts when that is pressed (his word).
          cnDraft.mode = 'plant';
          renderClockMenu();
        }
      };
      cnEl('cn-link-btn').addEventListener('click', beginLinkPick);
      cnEl('cn-mode-prev').addEventListener('click', stepMode);
      cnEl('cn-mode-next').addEventListener('click', stepMode);
      const stepTime = (part, delta) => {
        let [h, m] = cnDraft.time.split(':').map(Number);
        if (part === 'h') h = (h + delta + 24) % 24;
        else m = (m + delta + 60) % 60;
        cnDraft.time = pad2(h) + ':' + pad2(m);
        commitCnAlarm();
      };
      cnEl('cn-hour-prev').addEventListener('click', () => stepTime('h', -1));
      cnEl('cn-hour-next').addEventListener('click', () => stepTime('h', 1));
      cnEl('cn-min-prev').addEventListener('click', () => stepTime('m', -1));
      cnEl('cn-min-next').addEventListener('click', () => stepTime('m', 1));
      // Double-click a number to type it in place (his
      // word): the number itself becomes editable.
      const editTimePart = (el, part) => {
        el.contentEditable = 'true';
        el.focus();
        document.execCommand && document.execCommand('selectAll', false, null);
        const done = (commit) => {
          el.contentEditable = 'false';
          el.removeEventListener('blur', onBlur);
          el.removeEventListener('keydown', onKey);
          if (commit) {
            const v = parseInt(el.textContent, 10);
            if (!isNaN(v)) {
              let [h, m] = cnDraft.time.split(':').map(Number);
              if (part === 'h') h = Math.min(23, Math.max(0, v));
              else m = Math.min(59, Math.max(0, v));
              cnDraft.time = pad2(h) + ':' + pad2(m);
              commitCnAlarm();
              return;
            }
          }
          renderClockMenu();
        };
        const onBlur = () => done(true);
        const onKey = (e) => {
          if (e.key === 'Enter') { e.preventDefault(); done(true); }
          else if (e.key === 'Escape') { e.stopPropagation(); done(false); }
        };
        el.addEventListener('blur', onBlur);
        el.addEventListener('keydown', onKey);
      };
      cnEl('cn-hour-val').addEventListener('dblclick', () => editTimePart(cnEl('cn-hour-val'), 'h'));
      cnEl('cn-min-val').addEventListener('dblclick', () => editTimePart(cnEl('cn-min-val'), 'm'));
      const stepRepeat = (delta) => {
        const i = repeatOptions.indexOf(cnDraft.repeatType);
        cnDraft.repeatType = repeatOptions[(i + delta + repeatOptions.length) % repeatOptions.length];
        commitCnAlarm();
      };
      cnEl('cn-repeat-prev').addEventListener('click', () => stepRepeat(-1));
      cnEl('cn-repeat-next').addEventListener('click', () => stepRepeat(1));
      cnModal.querySelectorAll('.cn-day-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          const day = btn.dataset.day;
          cnDraft.repeatDays = cnDraft.repeatDays.includes(day)
            ? cnDraft.repeatDays.filter(d => d !== day)
            : [...cnDraft.repeatDays, day];
          commitCnAlarm();
        });
      });
      const dayNumChanged = (input) => {
        const v = parseInt(input.value, 10);
        cnDraft.repeatDayNum = isNaN(v) ? 1 : Math.max(1, Math.min(31, v));
        commitCnAlarm();
      };
      cnEl('cn-day-num').addEventListener('change', (e) => dayNumChanged(e.target));
      cnEl('cn-year-day-num').addEventListener('change', (e) => dayNumChanged(e.target));
      const stepMonth = (delta) => {
        cnDraft.repeatMonth = ((cnDraft.repeatMonth || 0) + delta + 12) % 12;
        commitCnAlarm();
      };
      cnEl('cn-year-month-prev').addEventListener('click', () => stepMonth(-1));
      cnEl('cn-year-month-next').addEventListener('click', () => stepMonth(1));
      cnEl('cn-add').addEventListener('click', () => {
        cnEditing = true;
        cnDraft = defaultAlarm();
        commitCnAlarm();
      });
      cnEl('cn-clear').addEventListener('click', () => {
        clockAlarms(cnClock)[cnAlarmIndex] = null;
        cnEditing = false;
        cnDraft = defaultAlarm();
        saveGarden();
        renderClockMenu();
      });
    }

    // Firing: checked every 15 seconds; an alarm fires
    // once per day at its minute when its repeat rule
    // matches today, or its linked plant is due today.
    function alarmDueToday(alarm, today) {
      if (alarm.mode === 'plant') {
        const pot = pots.find(p => p.classList.contains('has-plant')
          && p.dataset.decor !== 'true'
          && (p.dataset.plantName || '') === alarm.plantName);
        return !!pot && isDueOn(pot, today);
      }
      return isDueOn({
        dataset: {
          repeatType: alarm.repeatType,
          repeatDays: JSON.stringify(alarm.repeatDays || []),
          repeatDayNum: String(alarm.repeatDayNum || 1),
          repeatMonth: String(alarm.repeatMonth || 0),
        },
      }, today);
    }

    function checkClockAlarms(now) {
      now = now || new Date();
      const hhmm = pad2(now.getHours()) + ':' + pad2(now.getMinutes());
      const dateStr = getLocalDateStr(now);
      let fired = {};
      fired = lsGet('hg.alarmFired.v1') || {};
      let changed = false;
      clocks.forEach(clock => {
        clockAlarms(clock).forEach((alarm, i) => {
          if (!alarm || !alarm.time) return;
          // Catch-up window: background tabs throttle timers,
          // so fire up to 5 minutes late rather than never.
          const [ah, am] = alarm.time.split(':').map(Number);
          const lateMin = (now.getHours() * 60 + now.getMinutes()) - (ah * 60 + am);
          if (lateMin < 0 || lateMin > 5) return;
          // Key includes the alarm's settings: editing an
          // alarm re-arms it the same day.
          const key = (clock.dataset.clockId || clocks.indexOf(clock)) + ':' + i
            + ':' + alarm.time + ':' + alarm.mode + ':' + (alarm.plantName || '');
          if (fired[key] === dateStr) return;
          if (!alarmDueToday(alarm, now)) return;
          fired[key] = dateStr;
          changed = true;
          if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
            const body = alarm.mode === 'plant'
              ? alarm.plantName + ' is due today'
              : 'Reminder for ' + alarm.time;
            new Notification('Habits Garden', { body });
          }
        });
      });
      if (changed) {
        lsSet('hg.alarmFired.v1', fired);
      }
    }
    setInterval(() => checkClockAlarms(), 15000);


    // ---------- The shop ----------
    // The stock: the pots tab sells every pot design (the
    // design's colour-major order — a colour per row, the
    // three sizes across, clay last), the bins tab the one
    // bin, the misc tab the watering can. Prices: pots and
    // bins are free; the can costs 1 of today's dew drops.
    // Clicking an item opens its info page; clicking the
    // framed item there buys the thing (an empty pot of
    // the design / a bin / a can lands on the shelf) and
    // closes the shop.
    const shopModal = document.getElementById('shop-modal');
    const shopGrid = document.getElementById('shop-grid');
    const shopInfo = document.getElementById('shop-info');
    const shopPrevBtn = document.getElementById('shop-prev');
    const shopNextBtn = document.getElementById('shop-next');
    let shopTab = 'pot';
    let shopPage = 0;
    let shopInfoItem = null; // the item on the info view, or null on the grid

    // The shop's first-visit guide, inside the shop
    // (at his word): the first time the shop opens, the
    // pointing moves in here — the misc tab, then the
    // watering can, then the framed can on its info
    // page with "click to buy!" beside the arrow.
    let shopIntroStep = 0; // 0 none, 2 misc tab, 3 the can, 4 the framed can
    const shopIntroArrow = document.getElementById('shop-intro-arrow');
    const shopIntroText = document.getElementById('shop-intro-text');

    function updateShopIntro() {
      if (!shopIntroArrow) return;
      // Where each step's arrow sits (2 units clear of
      // what it points at): below the misc tab's icon
      // (67.11, 15.35, 17x17) pointing up at it (nudged
      // up and left at his word); above the can's
      // ink on the misc page (ink centre = col 64.87 +
      // inkLeft 11.5 + 5; ink top = plank 54.84 - h 32
      // + inkTop 25) pointing down at it; right of the
      // info page's framed item (110, 39.48, 36x37)
      // pointing left at it, with the text beyond.
      let pos = null;
      if (shopIntroStep === 2 && !shopInfoItem) pos = [69.11, 31.35];
      else if (shopIntroStep === 3 && !shopInfoItem && shopTab === 'misc' && shopPage === 0) pos = [76.87, 36.84];
      else if (shopIntroStep === 4 && shopInfoItem && shopInfoItem.kind === 'can') pos = [148, 53.48];
      shopIntroArrow.classList.toggle('is-up', !!pos && shopIntroStep === 2);
      shopIntroArrow.classList.toggle('is-down', !!pos && shopIntroStep === 3);
      shopIntroArrow.classList.toggle('is-left', !!pos && shopIntroStep === 4);
      if (pos) {
        shopIntroArrow.style.left = `calc(${pos[0]}px * var(--scale))`;
        shopIntroArrow.style.top = `calc(${pos[1]}px * var(--scale))`;
        shopIntroArrow.hidden = false;
      } else {
        shopIntroArrow.hidden = true;
      }
      if (shopIntroText) {
        const showText = !!pos && shopIntroStep === 4;
        shopIntroText.hidden = !showText;
        if (showText) {
          shopIntroText.style.left = 'calc(162px * var(--scale))';
          shopIntroText.style.top = 'calc(53.78px * var(--scale))';
        }
      }
    }

    const SHOP_COL_LEFT = [64.87, 113, 159.13];
    const SHOP_PLANK_TOP = [54.84, 83.33, 112.33];
    const SHOP_PAGE_SIZE = 9;
    const SHOP_POT_ORDER = [
      'orange', 'orange-smaller', 'orange-smallest',
      'white', 'white-smaller', 'white-smallest',
      'yellow', 'yellow-smaller', 'yellow-smallest',
      'blue', 'blue-smaller', 'blue-smallest',
      'grey', 'grey-smaller', 'grey-smallest',
      'clay',
    ];
    // The "stackable" tag (his word): items tagged
    // stackable can have other items put on top of them,
    // and the top item rides along when the bottom one
    // moves. The clock and the shelf are stackable
    // (his word).
    const STACKABLE_KINDS = new Set(['clock', 'shelf']);
    function isStackable(kind) {
      return STACKABLE_KINDS.has(kind);
    }

    const SHOP_INFO_TEXT = {
      pot: 'A pot for growing your good habits.',
      bin: 'A bin for fixing your bad habits.',
      can: 'A watering can for when you forget to water your plants. Click the watering can and select a plant to mark the most recent due date as watered.',
      clock: 'An alarm clock. Click to set notifications for your plants',
      candle: 'A decorative candle',
      candleshort: 'A decorative candle',
      banner: 'A triangle banner.',
      hanging: 'A hanging plant.',
      lamp: 'A lamp.',
      shelf: 'A shelf. Items can be placed on top or in front of the shelf. Click and drag to change size.',
      shelf2: 'A shelf. Items can be placed on top or in front of the shelf. Click and drag to change size.',
      driedflowers: 'Dried flowers.',
      decor: 'A pot for decorational purposes. Plants grown in this pot do not need to be watered',
    };

    // An item: { kind, id, src, h (its box height — the box
    // is always 32 wide), inkLeft / inkTop / inkW / inkH (the
    // visible ink's box inside the item box), price (in
    // today's dew drops), priceFont (design units) }.
    // A pot's canvas is all ink, but the bin's jar is a
    // small 6x10 at the bottom of its 48-tall box and the
    // can's ink is 17x11 starting 21 down — the item's
    // hitbox is clipped to the ink (see renderShop).
    function shopItemsFor(tab) {
      if (tab === 'pot') {
        // The pots tab: every pot free for growing, then
        // every pot again as pure decoration (6 drops
        // each).
        const freePots = SHOP_POT_ORDER.map(id => {
          const opt = potOptions.find(p => p.id === id);
          const s = POT_SPRITE[id] || POT_SPRITE.clay;
          return { kind: 'pot', id, src: opt.src, h: s.h, inkLeft: (32 - s.w) / 2, inkTop: 0, inkW: s.w, inkH: s.h, price: 0, priceFont: 7 };
        });
        const decorPots = SHOP_POT_ORDER.map(id => {
          const opt = potOptions.find(p => p.id === id);
          const s = POT_SPRITE[id] || POT_SPRITE.clay;
          return { kind: 'decor', id, src: opt.src, h: s.h, inkLeft: (32 - s.w) / 2, inkTop: 0, inkW: s.w, inkH: s.h, price: 6, priceFont: 7 };
        });
        // The big clay pot sits at the very end of the tab,
        // both the real one and the decorative one (his
        // word).
        const clayFree = freePots.filter(i => i.id === 'clay');
        const clayDecor = decorPots.filter(i => i.id === 'clay');
        return [
          ...freePots.filter(i => i.id !== 'clay'),
          ...decorPots.filter(i => i.id !== 'clay'),
          ...clayFree,
          ...clayDecor,
        ];
      }
      if (tab === 'bin') {
        return [{ kind: 'bin', id: 'bin', src: 'assets/bin.png', h: 48, inkLeft: 13, inkTop: 38, inkW: 6, inkH: 10, price: 0, priceFont: 7 }];
      }
      // Misc: the watering can, the clock, the candle, the
      // short candle, the triangle banner, the hanging
      // plant, the lamp, the shelves and the dried
      // flowers.
      return [
        { kind: 'can', id: 'can', src: 'assets/watering-can2.png', h: 32, inkLeft: 11.5, inkTop: 25, inkW: 10, inkH: 7, price: 1, priceFont: 8 },
        { kind: 'clock', id: 'clock', src: 'assets/clock.png', h: 32, inkLeft: 10, inkTop: 19, inkW: 13, inkH: 13, price: 6, priceFont: 8 },
        { kind: 'candle', id: 'candle', src: 'assets/candle.png', h: 32, inkLeft: 14, inkTop: 18, inkW: 3, inkH: 14, price: 2, priceFont: 8 },
        { kind: 'candleshort', id: 'candle-short', src: 'assets/candle-short.png', h: 32, inkLeft: 13, inkTop: 21, inkW: 5, inkH: 11, price: 2, priceFont: 8 },
        { kind: 'banner', id: 'triangle-banner', src: 'assets/triangle-icon.png', infoSrc: 'assets/triangle-bannar.png', h: 32, inkLeft: 9, inkTop: 17, inkW: 14, inkH: 15, price: 6, priceFont: 8 },
        { kind: 'hanging', id: 'hanging-plant', src: 'assets/hanging-plant-shop-icon.png', infoSrc: 'assets/hanging-plant-icon.png', h: 32, inkLeft: 11, inkTop: 19, inkW: 9, inkH: 14, price: 10, priceFont: 8 },
        { kind: 'lamp', id: 'lamp', src: 'assets/lamp-icon.png', infoSrc: 'assets/lamp1.png', h: 29, inkLeft: 9, inkTop: 14, inkW: 13, inkH: 15, price: 3, priceFont: 8 },
        { kind: 'shelf', id: 'shelf', src: 'assets/shelf-shelf.png', h: 32, inkLeft: 2, inkTop: 26, inkW: 28, inkH: 6, price: 7, priceFont: 8 },
        { kind: 'shelf2', id: 'shelf2', src: 'assets/shelf-shelf2.png', h: 32, inkLeft: 6, inkTop: 18, inkW: 20, inkH: 14, price: 7, priceFont: 8 },
        { kind: 'driedflowers', id: 'dried-flowers', src: 'assets/dried-flowers-icon.png', infoSrc: 'assets/dried-flowers.png', h: 48, inkLeft: 10, inkTop: 30, inkW: 11, inkH: 16, price: 7, priceFont: 8 },
      ];
    }

    function shopPriceHTML(item) {
      if (item.price === 0) return 'FREE';
      return String(item.price) + '<img src="assets/bullet-point.png" alt="">';
    }

    function renderShop() {
      if (!shopGrid) return;
      shopGrid.innerHTML = '';
      const items = shopItemsFor(shopTab);
      const pageCount = Math.max(1, Math.ceil(items.length / SHOP_PAGE_SIZE));
      if (shopPage >= pageCount) shopPage = pageCount - 1;
      const pageItems = items.slice(shopPage * SHOP_PAGE_SIZE, (shopPage + 1) * SHOP_PAGE_SIZE);
      pageItems.forEach((item, i) => {
        if (!item) return; // an empty slot (the misc tab's first row)
        const col = i % 3;
        const row = Math.floor(i / 3);
        const left = SHOP_COL_LEFT[col];
        const plankTop = SHOP_PLANK_TOP[row];
        const plank = document.createElement('img');
        plank.classList.add('shop-plank');
        plank.src = 'assets/ui-shop-unit2.png';
        plank.alt = '';
        plank.style.left = `calc(${left - 2}px * var(--scale))`;
        plank.style.top = `calc(${plankTop}px * var(--scale))`;
        shopGrid.appendChild(plank);
        const btn = document.createElement('button');
        btn.classList.add('shop-item');
        btn.setAttribute('type', 'button');
        btn.style.left = `calc(${left}px * var(--scale))`;
        btn.style.top = `calc(${plankTop - item.h}px * var(--scale))`;
        btn.style.height = `calc(${item.h}px * var(--scale))`;
        // The clickable area is the visible sprite, not the
        // whole box — the bin's jar is only 6x12 of its 32x48
        // box, so most of the box is empty air.
        btn.style.clipPath = `inset(calc(${item.inkTop}px * var(--scale)) calc(${32 - item.inkLeft - item.inkW}px * var(--scale)) calc(${item.h - item.inkTop - item.inkH}px * var(--scale)) calc(${item.inkLeft}px * var(--scale)))`;
        const img = document.createElement('img');
        img.src = item.src;
        img.alt = '';
        // The watering can's sprite shows at x1 (17 units),
        // centred in its 32-wide box and flush with the
        // plank, not stretched across the box (at his word).
        if (item.kind === 'can') {
          img.style.width = 'calc(17px * var(--scale))';
          img.style.height = 'calc(17px * var(--scale))';
          img.style.margin = 'calc(15px * var(--scale)) auto 0';
        }
        // The clock's face likewise shows at x1 (16 units),
        // centred and flush with the plank, its hands over
        // it telling the real time even in the shop. The
        // candles' sprites show the same
        // way.
        if (item.kind === 'clock' || item.kind === 'candle' || item.kind === 'candleshort' || item.kind === 'banner') {
          img.style.width = 'calc(16px * var(--scale))';
          img.style.height = 'calc(16px * var(--scale))';
          img.style.margin = 'calc(16px * var(--scale)) auto 0';
        }
        if (item.kind === 'lamp') {
          // His icon at x1 (28x29), centred, ink flush
          // with the plank — stretching it to the 32-wide
          // box clipped its right edge.
          img.style.width = 'calc(28px * var(--scale))';
          img.style.height = 'calc(29px * var(--scale))';
          img.style.margin = '0 0 0 calc(2px * var(--scale))';
        }
        if (item.kind === 'shelf' || item.kind === 'shelf2') {
          // His sprite at x1 (48x32), centred on the
          // 32-wide box, ink flush with the plank.
          img.style.width = 'calc(48px * var(--scale))';
          img.style.height = 'calc(32px * var(--scale))';
          img.style.margin = '0 0 0 calc(-8px * var(--scale))';
        }
        if (item.kind === 'driedflowers') {
          // His icon at x1 (32x48), its ink (11x16 at
          // (10,28)) 2 units above the plank (his word).
          img.style.width = 'calc(32px * var(--scale))';
          img.style.height = 'calc(48px * var(--scale))';
          img.style.margin = 'calc(2px * var(--scale)) 0 0';
        }
        if (item.kind === 'hanging') {
          // His icon at x1, centred, its ink flush with
          // the plank.
          img.style.width = 'calc(40px * var(--scale))';
          img.style.height = 'calc(42px * var(--scale))';
          img.style.margin = 'calc(-9px * var(--scale)) 0 0 calc(-4px * var(--scale))';
        }
        btn.appendChild(img);
        if (item.kind === 'clock') makeClockHands().forEach(hand => btn.appendChild(hand));
        if (item.kind === 'candle' || item.kind === 'candleshort') {
          const flame = makeCandleFlame();
          flame.style.left = 'calc(13px * var(--scale))';
          flame.style.top = `calc(${item.kind === 'candle' ? 18 : 21}px * var(--scale))`;
          btn.appendChild(flame);
        }
        btn.addEventListener('click', () => openShopInfo(item));
        shopGrid.appendChild(btn);
        const price = document.createElement('div');
        price.classList.add('shop-price');
        price.style.left = `calc(${left - 2}px * var(--scale))`;
        price.style.top = `calc(${plankTop + 2.5}px * var(--scale))`;
        price.style.fontSize = `calc(${item.priceFont}px * var(--scale))`;
        price.innerHTML = shopPriceHTML(item);
        shopGrid.appendChild(price);
      });
      // The page arrows appear only when there is a page to
      // scroll to (at his word).
      if (shopPrevBtn) shopPrevBtn.hidden = !(shopPage > 0);
      if (shopNextBtn) shopNextBtn.hidden = !(shopPage < pageCount - 1);
      updateShopIntro();
    }

    function openShopInfo(item) {
      shopInfoItem = item;
      const img = document.getElementById('shop-info-img');
      if (img) {
        img.src = item.infoSrc || item.src;
        // Every item stands in the frame the same way (at
        // his word): its bottom 4 units above the frame's
        // bottom — the frame is 37 tall, so the item's top
        // (inside the item box) is 33 - h. The bin is taller
        // than the frame, so it sticks out above it. The
        // can is the exception: its sprite shows at x1 (17
        // units), centred, its bottom at the same line.
        if (item.kind === 'can') {
          img.style.left = 'calc(9.5px * var(--scale))';
          img.style.top = 'calc(16px * var(--scale))';
          img.style.width = 'calc(17px * var(--scale))';
          img.style.height = 'calc(17px * var(--scale))';
        } else if (item.kind === 'shelf' || item.kind === 'shelf2') {
          // The 48-wide sprite at x1, centred in the
          // frame, its bottom at the same line.
          img.style.left = 'calc(-6px * var(--scale))';
          img.style.top = 'calc(1px * var(--scale))';
          img.style.width = 'calc(48px * var(--scale))';
          img.style.height = 'calc(32px * var(--scale))';
        } else if (item.kind === 'hanging') {
          // The icon in the frame too (his word), centred,
          // its bottom at the same line as every item's.
          img.style.left = 'calc(-2px * var(--scale))';
          img.style.top = 'calc(-8px * var(--scale))';
          img.style.width = 'calc(40px * var(--scale))';
          img.style.height = 'calc(42px * var(--scale))';
        } else if (item.kind === 'banner') {
          // The whole banner in its widened frame, centred,
          // its bottom at the same line as every item's.
          img.style.left = 'calc(-8.5px * var(--scale))';
          img.style.top = 'calc(-15px * var(--scale))';
          img.style.width = 'calc(96px * var(--scale))';
          img.style.height = 'calc(48px * var(--scale))';
        } else if (item.kind === 'driedflowers') {
          // The 32x48 sprite at x1, taller than the
          // frame like the bin, its ink's bottom at the
          // same line as every item's.
          img.style.left = 'calc(2px * var(--scale))';
          img.style.top = 'calc(-14px * var(--scale))';
          img.style.width = 'calc(32px * var(--scale))';
          img.style.height = 'calc(48px * var(--scale))';
        } else if (item.kind === 'clock' || item.kind === 'candle' || item.kind === 'candleshort') {
          // The sprite at x1, centred, its bottom at the
          // same line as every item's.
          img.style.left = 'calc(10px * var(--scale))';
          img.style.top = 'calc(17px * var(--scale))';
          img.style.width = 'calc(16px * var(--scale))';
          img.style.height = 'calc(16px * var(--scale))';
        } else {
          img.style.left = 'calc(2px * var(--scale))';
          img.style.top = `calc(${33 - item.h}px * var(--scale))`;
          img.style.width = 'calc(32px * var(--scale))';
          img.style.height = `calc(${item.h}px * var(--scale))`;
        }
      }
      // The clock's hands ride in the frame too, telling
      // the real time; they hide for every other item.
      const itembox = document.getElementById('shop-info-itembox');
      if (itembox) {
        itembox.classList.toggle('is-wide', item.kind === 'banner');
        itembox.classList.toggle('is-tall', item.kind === 'hanging');
        const backBtn = document.getElementById('shop-back');
        if (backBtn) {
          backBtn.classList.toggle('is-wide', item.kind === 'banner');
          backBtn.classList.toggle('is-tall', item.kind === 'hanging');
        }
        const priceEl = document.getElementById('shop-info-price');
        if (priceEl) priceEl.classList.toggle('is-tall', item.kind === 'hanging');
        const textEl = document.querySelector ? document.querySelector('.shop-info-text') : null;
        if (textEl) textEl.classList.toggle('is-tall', item.kind === 'hanging');
        let hands = itembox.querySelectorAll ? itembox.querySelectorAll('.clock-hand') : [];
        if (!hands.length) {
          makeClockHands().forEach(hand => itembox.appendChild(hand));
          hands = itembox.querySelectorAll ? itembox.querySelectorAll('.clock-hand') : [];
        }
        hands.forEach(hand => { hand.style.display = item.kind === 'clock' ? '' : 'none'; });
        // And the candles' flame rides in the frame too.
        let flames = itembox.querySelectorAll ? itembox.querySelectorAll('.candle-flame') : [];
        if (!flames.length) {
          itembox.appendChild(makeCandleFlame());
          flames = itembox.querySelectorAll ? itembox.querySelectorAll('.candle-flame') : [];
        }
        flames.forEach(flame => {
          const lit = item.kind === 'candle' || item.kind === 'candleshort';
          flame.style.display = lit ? '' : 'none';
          if (lit) {
            flame.style.left = 'calc(15px * var(--scale))';
            flame.style.top = `calc(${item.kind === 'candle' ? 19 : 22}px * var(--scale))`;
          }
        });
      }
      const price = document.getElementById('shop-info-price');
      if (price) price.innerHTML = shopPriceHTML(item);
      const desc = document.getElementById('shop-info-desc');
      if (desc) desc.textContent = SHOP_INFO_TEXT[item.kind];
      if (shopGrid) shopGrid.hidden = true;
      if (shopPrevBtn) shopPrevBtn.hidden = true;
      if (shopNextBtn) shopNextBtn.hidden = true;
      if (shopInfo) shopInfo.hidden = false;
      if (item.kind === 'can' && shopIntroStep === 3) shopIntroStep = 4;
      updateShopIntro();
    }

    function closeShopInfo() {
      shopInfoItem = null;
      if (shopIntroStep === 4) shopIntroStep = 3; // back to pointing at the can
      if (shopInfo) shopInfo.hidden = true;
      if (shopGrid) shopGrid.hidden = false;
      renderShop(); // restores the page arrows for the grid
    }

    // Buys an item: the thing lands on the shelf. Returns
    // whether the sale went through — a full shelf or too
    // little of today's dew says no.
    function buyShopItem(item) {
      if (item.kind === 'pot') {
        const pot = addPot();
        if (!pot) return false; // both shelves are full
        if (item.id !== 'clay') applyPotType(pot, item.id);
        saveGarden();
        return true;
      } else if (item.kind === 'bin') {
        const before = bins.length;
        addBin(); // saves itself; a full shelf just says no
        return bins.length > before;
      } else if (item.kind === 'can') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        const can = addCan();
        if (!can) return false; // both shelves are full
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'clock') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        const clock = addClock();
        if (!clock) return false; // both shelves are full
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'candle') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        const candle = addCandle();
        if (!candle) return false; // both shelves are full
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'candleshort') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        const shortCandle = addShortCandle();
        if (!shortCandle) return false; // both shelves are full
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'lamp') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        const lamp = addLamp();
        if (!lamp) return false; // both shelves are full
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'shelf' || item.kind === 'shelf2') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        const shelf = addShelf(item.kind === 'shelf2' ? '2' : undefined);
        if (!shelf) return false; // both shelves are full
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'driedflowers') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        addDriedFlowers();
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'banner') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        addBanner();
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'hanging') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        addHanging();
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      } else if (item.kind === 'decor') {
        if (collectedDewTotal() < item.price) return false; // not enough of today's dew
        const pot = addPot();
        if (!pot) return false; // both shelves are full
        if (item.id !== 'clay') applyPotType(pot, item.id);
        pot.dataset.decor = 'true';
        spendDew(item.price);
        updateDewDrops(); // the pill count drops at once
        saveGarden();
        return true;
      }
      return false;
    }

    function setShopTab(tab) {
      shopTab = tab;
      shopPage = 0;
      if (shopInfoItem) closeShopInfo();
      else renderShop();
      if (tab === 'misc' && shopIntroStep === 2) shopIntroStep = 3;
      updateShopIntro();
    }

    function openShopModal() {
      if (!shopModal) return;
      closeOtherPanels('shop');
      shopTab = 'pot';
      shopPage = 0;
      shopInfoItem = null;
      if (shopInfo) shopInfo.hidden = true;
      if (shopGrid) shopGrid.hidden = false;
      // The first open spends the guide (for this
      // account — see shopIntroSpent): the pill arrow
      // goes away and the pointing moves inside.
      if (!shopIntroSpent()) {
        const email = signedInEmail || ssGet('hg.cloudEmail.v1');
        if (email) {
          lsSet(SHOP_INTRO_KEY + '.' + email, '1');
          cloudShopIntroDone = true;
          if (window.hgCloud && window.hgCloud.saveShopIntroDone) {
            try { window.hgCloud.saveShopIntroDone(); } catch (e) { }
          }
        } else {
          ssSet(SHOP_INTRO_SESSION_KEY, '1');
        }
        shopIntroStep = 2;
      }
      renderShop();
      refreshShopPillArrow();
      shopModal.classList.remove('is-closing');
      shopModal.classList.add('is-open');
      shopModal.setAttribute('aria-hidden', 'false');
    }

    function closeShopModal() {
      if (!shopModal || !shopModal.classList.contains('is-open') || shopModal.classList.contains('is-closing')) return;
      shopIntroStep = 0;
      updateShopIntro();
      if (sfxSuppressNextClose) sfxSuppressNextClose = false;
      else playSfx('close');
      shopModal.classList.remove('is-open');
      shopModal.classList.add('is-closing');
      shopModal.setAttribute('aria-hidden', 'true');
      function onAnimationEnd(e) {
        if (e.animationName === 'ap-fall-fade-out') {
          shopModal.classList.remove('is-closing');
          shopModal.removeEventListener('animationend', onAnimationEnd);
        }
      }
      shopModal.addEventListener('animationend', onAnimationEnd);
    }

    document.getElementById('ui-shop')?.addEventListener('click', openShopModal);
    document.getElementById('shop-close')?.addEventListener('click', closeShopModal);
    document.getElementById('shop-tab-pot')?.addEventListener('click', () => setShopTab('pot'));
    document.getElementById('shop-tab-bin')?.addEventListener('click', () => setShopTab('bin'));
    document.getElementById('shop-tab-misc')?.addEventListener('click', () => setShopTab('misc'));
    if (shopPrevBtn) shopPrevBtn.addEventListener('click', () => { if (shopPage > 0) { shopPage--; renderShop(); } });
    if (shopNextBtn) shopNextBtn.addEventListener('click', () => { shopPage++; renderShop(); });
    document.getElementById('shop-back')?.addEventListener('click', closeShopInfo);
    // Clicking the framed item on the info page buys it
    // and closes the shop. A refused sale (full shelf, too
    // little dew) leaves the shop open on the info page.
    document.getElementById('shop-info-itembox')?.addEventListener('click', () => {
      if (shopIntroStep === 4) shopIntroStep = 0; // the guide's last step is done either way
      if (shopInfoItem && buyShopItem(shopInfoItem)) closeShopModal();
      updateShopIntro();
    });

    // One day's drops, kept as a list of records — one per
    // fallen petal: { t, b, note }, when the petal was picked
    // (an ISO time, or null for drops recorded before times
    // were kept), whether it was a blank drop (the flower was
    // already bare), and the note written for it in the petal
    // popup. Older saves stored per-day counts ({ n, b }); they
    // become records with no time.
    function normalizeBinDrops(drops) {
      const out = {};
      if (!drops || typeof drops !== 'object') return out;
      for (const [ds, v] of Object.entries(drops)) {
        if (Array.isArray(v)) {
          out[ds] = v.map(r => ({ t: (r && r.t) || null, b: !!(r && r.b), note: (r && r.note) || '' }));
        } else if (v && typeof v === 'object') {
          const list = [];
          for (let i = 0; i < (v.n || 0); i++) list.push({ t: null, b: false, note: '' });
          for (let i = 0; i < (v.b || 0); i++) list.push({ t: null, b: true, note: '' });
          out[ds] = list;
        }
      }
      return out;
    }

    // The flower living in a bin, read from / written to the
    // bin's dataset (and so into the garden bundle). drops maps
    // a date string to that day's list of drop records.
    function getBinFlower(bin) {
      if (!bin || !bin.classList.contains('has-flower')) return null;
      let drops = {};
      try { drops = JSON.parse(bin.dataset.drops || '{}'); } catch (e) { drops = {}; }
      drops = normalizeBinDrops(drops);
      return {
        name: bin.dataset.flowerName || '',
        type: bin.dataset.flowerType || 'placeholder',
        created: bin.dataset.flowerCreated || '',
        petalsLeft: parseInt(bin.dataset.petalsLeft, 10) || 0,
        petalsDay: bin.dataset.petalsDay || '',
        example: bin.dataset.flowerExample === '1',
        drops,
      };
    }

    function setBinFlower(bin, f) {
      if (!f) {
        bin.classList.remove('has-flower');
        bin.classList.remove('is-stem');
        bin.classList.remove('is-white');
        bin.classList.remove('is-blue');
        delete bin.dataset.flowerName;
        delete bin.dataset.flowerType;
        delete bin.dataset.flowerCreated;
        delete bin.dataset.petalsLeft;
        delete bin.dataset.petalsDay;
        delete bin.dataset.flowerExample;
        delete bin.dataset.drops;
        bin.setAttribute('aria-label', 'Add a flower');
        return;
      }
      bin.classList.add('has-flower');
      // With every petal picked, the shelf shows just the
      // stem in the jar (bin-stem.png) until the petals grow
      // back at the next day start.
      bin.classList.toggle('is-stem', (parseInt(f.petalsLeft, 10) || 0) <= 0);
      // The white flower's jar sprite (the stem state above
      // is shared: with no petals left the two look alike).
      bin.classList.toggle('is-white', f.type === 'white');
      bin.classList.toggle('is-blue', f.type === 'blue');
      bin.dataset.flowerName = f.name;
      bin.dataset.flowerType = f.type;
      bin.dataset.flowerCreated = f.created;
      bin.dataset.petalsLeft = String(f.petalsLeft);
      if (f.petalsDay) bin.dataset.petalsDay = f.petalsDay;
      else delete bin.dataset.petalsDay;
      if (f.example) bin.dataset.flowerExample = '1';
      else delete bin.dataset.flowerExample;
      bin.dataset.drops = JSON.stringify(f.drops || {});
      bin.setAttribute('aria-label', `${f.name || 'Flower'} flower`);
    }

    // A new game day: every bin flower grows its petals back.
    // Each flower carries the day its petal count belongs to
    // (petalsDay — the same idea as the plants' dewDay stamp):
    // a flower stamped with an older day becomes whole again
    // and the stamp moves to today, so it happens once a day.
    // The dropped-petal history is kept.
    function resetBinPetalsForNewDay() {
      const todayStr = getLocalDateStr(getGameDate());
      let changed = false;
      bins.forEach(bin => {
        const f = getBinFlower(bin);
        if (!f || f.petalsDay === todayStr) return;
        f.petalsLeft = BIN_PETALS;
        f.petalsDay = todayStr;
        setBinFlower(bin, f);
        changed = true;
      });
      if (changed) {
        if (pageBin) renderBinPage();
        saveGarden();
      }
    }

    // ---- Add Flower menu ----
    const flowerModal = document.getElementById('add-flower-modal');
    const afTitle = document.getElementById('af-title');
    const afHowto = document.getElementById('af-howto');
    const afRemove = document.getElementById('af-remove');
    const flowerInput = document.getElementById('flower-name');
    const afCommit = document.getElementById('af-commit');
    const afTrack = document.getElementById('af-carousel-track');
    let activeBin = null;
    let selectedFlower = null;
    let flowerCarouselOffset = 0;

    // COMMIT stays greyed out until every option is chosen:
    // a flower picked from the menu and a name typed in.
    function checkFlowerCommitReady() {
      const hasName = flowerInput && flowerInput.value.trim().length > 0;
      const ready = Boolean(hasName && selectedFlower);
      if (afCommit) {
        if (ready) {
          afCommit.classList.add('is-ready');
          afCommit.removeAttribute('disabled');
        } else {
          afCommit.classList.remove('is-ready');
          afCommit.setAttribute('disabled', 'true');
        }
      }
      return ready;
    }

    function selectFlower(id) {
      selectedFlower = id;
      document.querySelectorAll('.af-flower').forEach(b => {
        b.classList.toggle('is-selected', b.dataset.flower === id);
      });
      checkFlowerCommitReady();
    }

    function updateFlowerCarousel() {
      if (afTrack) {
        afTrack.style.transform = `translateX(calc(${-flowerCarouselOffset * 36}px * var(--scale)))`;
      }
    }

    document.querySelectorAll('.af-flower').forEach(btn => {
      btn.addEventListener('click', () => selectFlower(btn.dataset.flower));
    });
    document.getElementById('af-flower-prev')?.addEventListener('click', () => {
      const count = document.querySelectorAll('.af-flower').length;
      const maxOffset = Math.max(0, count - 5);
      flowerCarouselOffset = flowerCarouselOffset > 0 ? flowerCarouselOffset - 1 : maxOffset;
      updateFlowerCarousel();
    });
    document.getElementById('af-flower-next')?.addEventListener('click', () => {
      const count = document.querySelectorAll('.af-flower').length;
      const maxOffset = Math.max(0, count - 5);
      flowerCarouselOffset = flowerCarouselOffset < maxOffset ? flowerCarouselOffset + 1 : 0;
      updateFlowerCarousel();
    });

    function openFlowerModal(bin) {
      closeOtherPanels('flower');
      activeBin = bin;
      const f = getBinFlower(bin);
      if (afTitle) afTitle.textContent = f ? 'Edit Flower' : 'Fix bad habits';
      if (afHowto) afHowto.textContent = 'How does this method work?';
      if (afRemove) {
        afRemove.hidden = !f;
        afRemove.classList.remove('is-confirming');
        afRemove.textContent = 'remove';
      }
      if (flowerInput) flowerInput.value = f ? f.name : '';
      flowerCarouselOffset = 0;
      updateFlowerCarousel();
      // Editing starts with the current flower picked; adding
      // starts with nothing picked, so COMMIT waits for a pick.
      selectFlower(f ? f.type : null);
      flowerModal.classList.remove('is-closing');
      flowerModal.classList.add('is-open');
      flowerModal.setAttribute('aria-hidden', 'false');
      setTimeout(() => flowerInput && flowerInput.focus(), 300);
    }

    function closeFlowerModal() {
      if (!flowerModal.classList.contains('is-open') || flowerModal.classList.contains('is-closing')) return;
      if (sfxSuppressNextClose) sfxSuppressNextClose = false;
      else playSfx('close');
      flowerModal.classList.remove('is-open');
      flowerModal.classList.add('is-closing');
      flowerModal.setAttribute('aria-hidden', 'true');
      if (afRemove) {
        afRemove.classList.remove('is-confirming');
        afRemove.textContent = 'remove';
      }
      function onAnimationEnd(e) {
        if (e.animationName === 'ap-fall-fade-out') {
          flowerModal.classList.remove('is-closing');
          flowerModal.removeEventListener('animationend', onAnimationEnd);
        }
      }
      flowerModal.addEventListener('animationend', onAnimationEnd);
    }

    document.getElementById('af-close')?.addEventListener('click', closeFlowerModal);
    flowerInput?.addEventListener('input', checkFlowerCommitReady);

    afRemove?.addEventListener('click', () => {
      if (!activeBin) return;
      if (!afRemove.classList.contains('is-confirming')) {
        afRemove.classList.add('is-confirming');
        afRemove.textContent = 'confirm';
        return;
      }
      setBinFlower(activeBin, null);
      saveGarden();
      closeFlowerModal();
    });

    afCommit?.addEventListener('click', () => {
      if (!activeBin || !checkFlowerCommitReady()) return;
      const typeData = binFlowerType(selectedFlower);
      const name = (flowerInput && flowerInput.value.trim()) || typeData.name;
      const existing = getBinFlower(activeBin);
      if (existing) {
        // Editing keeps the flower's history: only the name and
        // the picked flower change.
        existing.name = name;
        existing.type = selectedFlower;
        setBinFlower(activeBin, existing);
      } else {
        setBinFlower(activeBin, {
          name,
          type: selectedFlower,
          created: getLocalDateStr(getGameDate()),
          petalsLeft: BIN_PETALS,
          petalsDay: getLocalDateStr(getGameDate()),
          drops: {},
        });
      }
      saveGarden();
      sfxSuppressNextClose = true;
      closeFlowerModal();
      playSfx('commit');
    });

    // ---- Bin flower page ----
    const binPage = document.getElementById('bin-page-modal');
    const bhName = document.getElementById('bh-name');
    const bhDays = document.getElementById('bh-days');
    const bhRemove = document.getElementById('bh-remove');
    const bhPrev = document.getElementById('bh-page-prev');
    const bhNext = document.getElementById('bh-page-next');
    let pageBin = null;
    let binPageIndex = 0;
    let binPageCount = 1;
    let binAnimating = false;
    let bhDayNodes = [];
    const BH_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    function bhOrdinal(n) {
      const s = ['th', 'st', 'nd', 'rd'];
      const v = n % 100;
      return n + (s[(v - 20) % 10] || s[v] || s[0]);
    }

    // Lay the flower's days out into pages of two columns. Days
    // run from the creation day to today, downward in a column
    // until the month ends — a new month always starts a new
    // column — or the column fills up; two columns make a page.
    // A day's row is taller when its petals wrap to more lines.
    function binDayPages(f) {
      const todayStr = getLocalDateStr(getGameDate());
      let start = f.created || todayStr;
      if (start > todayStr) start = todayStr;
      const days = [];
      const cur = new Date(start + 'T12:00:00');
      const end = new Date(todayStr + 'T12:00:00');
      while (cur <= end) {
        const ds = getLocalDateStr(cur);
        const list = (f.drops && f.drops[ds]) || [];
        const n = list.filter(r => !r.b).length;
        const b = list.length - n;
        days.push({
          str: ds, month: cur.getMonth(), day: cur.getDate(), n, b, list,
          lines: Math.max(1, Math.ceil((n + b) / 7)),
        });
        cur.setDate(cur.getDate() + 1);
      }
      // One column per month, however long the month runs:
      // the column scrolls, and a new column starts only when
      // the month changes.
      const columns = [];
      let col = null;
      let cursorY = 43.17;
      for (const d of days) {
        const h = 10.6 + 8.4 * (d.lines - 1);
        if (!col || col.month !== d.month) {
          if (col) col.bottom = cursorY + 2;
          col = { month: d.month, days: [] };
          columns.push(col);
          cursorY = 43.17;
        }
        col.days.push({ ...d, y: cursorY });
        cursorY += h;
      }
      if (col) col.bottom = cursorY + 2;
      const pages = [];
      for (let i = 0; i < columns.length; i += 2) pages.push(columns.slice(i, i + 2));
      return pages.length ? pages : [[{ month: new Date(todayStr + 'T12:00:00').getMonth(), days: [] }]];
    }

    let bhNameMeasurer = null;
    function measureBinNameWidth(text) {
      if (!bhNameMeasurer) {
        bhNameMeasurer = document.createElement('span');
        bhNameMeasurer.className = 'ap-title bh-name-measure';
        document.body.appendChild(bhNameMeasurer);
      }
      bhNameMeasurer.textContent = text;
      return bhNameMeasurer.offsetWidth || 0;
    }

    function renderBinPage() {
      if (!pageBin) return;
      const f = getBinFlower(pageBin);
      if (!f) return;
      if (bhName) bhName.textContent = f.name || '';
      // The tall drawing (bin-flower-drawing-long) is used
      // whenever the name is short enough to end before the
      // drawing starts — 83 units, the boundary the name's
      // old split layout was tuned to. A longer name would
      // run into the tall flower, so the page falls back to
      // the shortened drawing, whose top sits below the
      // name. The modal class moves the petal overlays and
      // the click-pop centre to match the drawing shown.
      const stageRect = stageEl ? stageEl.getBoundingClientRect() : null;
      const nameScale = stageRect && stageRect.width ? stageRect.width / 256 : 1;
      const useLongDrawing = measureBinNameWidth(f.name || '') <= 83 * nameScale;
      const typeData = binFlowerType(f.type);
      const bhDrawing = document.getElementById('bh-drawing');
      if (bhDrawing) bhDrawing.src = useLongDrawing ? typeData.drawingLong : typeData.drawingShort;
      if (binPage) binPage.classList.toggle('bh-long-drawing', useLongDrawing);
      // The flower keeps the petals it has not lost: petal i is
      // on the flower while i <= petalsLeft (petals fall from
      // petal6 down to petal1).
      for (let i = 1; i <= BIN_PETALS; i++) {
        const img = document.getElementById('bh-petal-' + i);
        if (!img) continue;
        img.src = typeData.petal + i + '.png';
        if (img.getAnimations) img.getAnimations().forEach(a => a.cancel());
        img.style.display = i <= f.petalsLeft ? '' : 'none';
      }
      const pages = binDayPages(f);
      binPageCount = pages.length;
      if (binPageIndex > binPageCount - 1) binPageIndex = binPageCount - 1;
      if (binPageIndex < 0) binPageIndex = 0;
      const cols = pages[binPageIndex] || [];
      for (const node of bhDayNodes) node.remove();
      bhDayNodes = [];
      const COLS = [
        { monthX: 25.55, dayX: 32.3, petalX: 42.3, viewLeft: 30.3 },
        { monthX: 162.24, dayX: 168.24, petalX: 178.3, viewLeft: 166.24 },
      ];
      // Each month's days live in their own scroll viewport
      // under the month label: the whole month is one column,
      // and it scrolls to reach the month's end. The top of
      // the scroll matches the top of the first date (43.17):
      // the viewport starts there, and the content is measured
      // from there, so a column scrolled to its top shows its
      // first date flush with the top, just under the month
      // name.
      const COL_TOP = 43.17;
      const VIEW_TOP = 43.17;
      const todayStr = getLocalDateStr(getGameDate());
      let todayLastPetal = null;
      cols.forEach((col, ci) => {
        const C = COLS[ci];
        const m = document.createElement('p');
        m.className = 'bh-t';
        m.textContent = BH_MONTHS[col.month];
        m.style.left = `calc(${C.monthX}px * var(--scale))`;
        m.style.top = 'calc(34.77px * var(--scale))';
        bhDays.appendChild(m);
        bhDayNodes.push(m);
        const view = document.createElement('div');
        view.className = 'bh-col';
        view.style.left = `calc(${C.viewLeft}px * var(--scale))`;
        view.style.top = `calc(${VIEW_TOP}px * var(--scale))`;
        const inner = document.createElement('div');
        inner.className = 'bh-col-inner';
        inner.style.height = `calc(${(col.bottom || 42) - COL_TOP}px * var(--scale))`;
        view.appendChild(inner);
        bhDays.appendChild(view);
        bhDayNodes.push(view);
        for (const d of col.days) {
          const label = document.createElement('p');
          label.className = 'bh-t';
          label.textContent = bhOrdinal(d.day);
          label.style.left = `calc(${C.dayX - C.viewLeft}px * var(--scale))`;
          label.style.top = `calc(${d.y - COL_TOP}px * var(--scale))`;
          inner.appendChild(label);
          (d.list || []).forEach((rec, j) => {
            const img = document.createElement('img');
            img.className = 'bh-petal';
            img.src = rec.b ? 'assets/petal-icon2.png' : typeData.icon;
            img.alt = '';
            img.style.left = `calc(${C.petalX + (j % 7) * 8 - C.viewLeft}px * var(--scale))`;
            img.style.top = `calc(${d.y - 4 + Math.floor(j / 7) * 8.4 - COL_TOP}px * var(--scale))`;
            // Hovering over a fallen petal opens its card
            // below the petal (when it was picked, its note,
            // an undo button); moving off the petal closes
            // it again, unless the pointer moves onto the
            // card itself (see the petal popup code below).
            img.addEventListener('mouseenter', () => {
              petalPopupPetalHovered = true;
              cancelPetalPopupHoverClose();
              if (binTutorial) return; // the tutorial opens the card itself
              openPetalPopup(d.str, j, img);
            });
            img.addEventListener('mouseleave', () => {
              petalPopupPetalHovered = false;
              schedulePetalPopupHoverClose();
            });
            inner.appendChild(img);
            if (d.str === todayStr) todayLastPetal = img;
          });
        }
        // Start at the month's end: the newest days.
        view.scrollTop = view.scrollHeight;
      });
      binPage._todayPetalEl = todayLastPetal;
      if (bhPrev) bhPrev.style.display = binPageIndex > 0 ? '' : 'none';
      if (bhNext) bhNext.style.display = binPageIndex < binPageCount - 1 ? '' : 'none';
    }

    function openBinPage(bin) {
      closeOtherPanels('bin');
      pageBin = bin;
      binPageIndex = 999; // opens on the last page: today's page
      if (bhRemove) {
        bhRemove.classList.remove('is-confirming');
        bhRemove.textContent = 'remove';
      }
      renderBinPage();
      binPage.classList.remove('is-closing');
      binPage.classList.add('is-open');
      binPage.setAttribute('aria-hidden', 'false');
      // The bin tutorial starts here, inside the page: on a
      // first visit, until it has been seen through — and
      // whenever "How does this method work?" armed it.
      if (!binTutorial && (binTutorialArmed || !binTutorialDone())) {
        binTutorialArmed = false;
        startBinTutorial(bin);
      }
    }

    function closeBinPage() {
      if (!binPage.classList.contains('is-open') || binPage.classList.contains('is-closing')) return;
      if (sfxSuppressNextClose) sfxSuppressNextClose = false;
      else playSfx('close');
      if (binTutorial) endBinTutorial(false);
      closePetalPopup();
      binPage.classList.remove('is-open');
      binPage.classList.add('is-closing');
      binPage.setAttribute('aria-hidden', 'true');
      if (bhRemove) {
        bhRemove.classList.remove('is-confirming');
        bhRemove.textContent = 'remove';
      }
      function onAnimationEnd(e) {
        if (e.animationName === 'ap-fall-fade-out') {
          binPage.classList.remove('is-closing');
          binPage.removeEventListener('animationend', onAnimationEnd);
        }
      }
      binPage.addEventListener('animationend', onAnimationEnd);
    }

    document.getElementById('bh-close')?.addEventListener('click', closeBinPage);
    document.getElementById('bh-edit')?.addEventListener('click', () => {
      if (!pageBin) return;
      const bin = pageBin;
      sfxSuppressNextClose = true; // swapping panels is silent: no close sound for the outgoing panel
      closeBinPage();
      openFlowerModal(bin);
    });
    bhRemove?.addEventListener('click', () => {
      if (!pageBin) return;
      if (!bhRemove.classList.contains('is-confirming')) {
        bhRemove.classList.add('is-confirming');
        bhRemove.textContent = 'confirm';
        return;
      }
      setBinFlower(pageBin, null);
      saveGarden();
      closeBinPage();
    });
    bhPrev?.addEventListener('click', () => {
      if (binPageIndex > 0) { binPageIndex--; renderBinPage(); }
    });
    bhNext?.addEventListener('click', () => {
      if (binPageIndex < binPageCount - 1) { binPageIndex++; renderBinPage(); }
    });
    document.getElementById('bh-centre')?.addEventListener('click', dropPetal);

    // ---- Petal popup ----
    // Hovering over a fallen petal in a day column opens a
    // small card over the bin page (ui-badhabit-popup.png):
    // when the petal was picked, a notes box that saves as
    // you type, and an undo button that un-picks the petal.
    let petalPopup = null; // { date, index } into pageBin's drops

    // Hovering is what opens the card, so hovering is what
    // closes it: the card stays up only while the pointer is
    // over the petal or over the card itself. The moment it
    // is over neither, the card goes away — the close check
    // waits only a beat (120ms) so the pointer can cross the
    // small gap between the petal and the card. The one
    // exception is the bin tutorial, which shows the card
    // itself and closes it on its own schedule.
    let petalPopupHoverTimer = null;
    let petalPopupPetalHovered = false;
    let petalPopupCardHovered = false;
    function cancelPetalPopupHoverClose() {
      if (petalPopupHoverTimer) { clearTimeout(petalPopupHoverTimer); petalPopupHoverTimer = null; }
    }
    function schedulePetalPopupHoverClose() {
      cancelPetalPopupHoverClose();
      petalPopupHoverTimer = setTimeout(() => {
        petalPopupHoverTimer = null;
        if (binTutorial) return;
        if (petalPopupPetalHovered || petalPopupCardHovered) return;
        closePetalPopup();
      }, 120);
    }
    const ppShiftEl = document.getElementById('bh-pp-shift');
    ppShiftEl?.addEventListener('mouseenter', () => {
      petalPopupCardHovered = true;
      cancelPetalPopupHoverClose();
    });
    ppShiftEl?.addEventListener('mouseleave', () => {
      petalPopupCardHovered = false;
      schedulePetalPopupHoverClose();
    });

    function openPetalPopup(dateStr, index, petalEl) {
      cancelPetalPopupHoverClose();
      if (!pageBin) return;
      const f = getBinFlower(pageBin);
      const rec = f && f.drops[dateStr] ? f.drops[dateStr][index] : null;
      if (!rec) return;
      petalPopup = { date: dateStr, index };
      // The card appears below the hovered petal (above it
      // when there is no room below), centred on it: the
      // whole card group shifts by the difference between
      // the petal's spot and the card's home spot.
      const shift = document.getElementById('bh-pp-shift');
      if (shift && petalEl && petalEl.getBoundingClientRect) {
        const container = binPage ? binPage.querySelector('.ap-container') : null;
        const cr = container ? container.getBoundingClientRect() : null;
        const pr = petalEl.getBoundingClientRect();
        if (cr && cr.width && pr.width) {
          // The container spans the whole stage (256 units),
          // not the 236-wide panel inside it — dividing by
          // 236 here was what pulled the card left, worse the
          // further right the petal sat.
          const scale = cr.width / 256;
          const petalX = (pr.left - cr.left) / scale;
          const petalY = (pr.top - cr.top) / scale;
          // The card ink sits at (98.49..165.49, 41..85) of
          // the container when the group is unshifted, and
          // its little arrow nub is centred at x 133.5. The
          // petal's visible centre is 8.5 into its 16-wide
          // box (the 7x7 ink at 5,4). Line the two up.
          let dx = (petalX + 8.5) - 133.5; // the arrow lands on the petal
          let dy = (petalY + 15) - 41; // card top 2 under the petal, the whole card 5 higher, then the whole popup 2 lower
          let flipped = false;
          if (85 + dy > 124) {
            // No room below: the card goes above the petal
            // and its sprite turns 180 degrees (around the
            // ink's own centre, so the card stays in its box
            // and only the arrow nub moves — to the bottom,
            // pointing down at the petal, its centre then at
            // x 130.49). Aim with that.
            flipped = true;
            dx = (petalX + 8.5) - 130.49;
            dy = (petalY - 5) - 85;
          } else {
            dx = Math.max(-96, Math.min(68, dx));
          }
          dy = Math.max(-39, Math.min(39, dy));
          const popEl = document.getElementById('bh-petal-popup');
          if (popEl) popEl.classList.toggle('is-flipped', flipped);
          shift.style.left = `calc(${dx}px * var(--scale))`;
          shift.style.top = `calc(${dy}px * var(--scale))`;
        }
      }
      const timeEl = document.getElementById('bh-pp-time');
      if (timeEl) {
        const parts = dateStr.split('-').map(Number);
        const when = `${BH_MONTHS[parts[1] - 1]} ${parts[2]}`;
        if (rec.t) {
          const t = new Date(rec.t);
          const hh = String(t.getHours()).padStart(2, '0');
          const mi = String(t.getMinutes()).padStart(2, '0');
          timeEl.textContent = `picked at ${hh}:${mi}`;
        } else {
          // Drops recorded before times were kept.
          timeEl.textContent = `picked on ${when}`;
        }
      }
      const notesEl = document.getElementById('bh-pp-notes');
      if (notesEl) { notesEl.value = rec.note || ''; fitNotesHeight(); }
      const pop = document.getElementById('bh-petal-popup');
      if (pop) pop.hidden = false;
    }

    // The notes field wraps onto new lines instead of
    // scrolling sideways, growing taller as the note wraps —
    // but only within the room inside the card (26 units
    // below the notes line): a note that would outgrow the
    // card is refused at the keyboard (see the input
    // listener), so the field never needs to scroll.
    function notesMaxHeight() {
      const scale = stageEl ? (stageEl.getBoundingClientRect().width || 256) / 256 : 1;
      return 26 * scale;
    }

    function fitNotesHeight() {
      const notesEl = document.getElementById('bh-pp-notes');
      if (!notesEl || !notesEl.scrollHeight) return;
      notesEl.style.height = 'auto';
      notesEl.style.height = Math.min(notesEl.scrollHeight, notesMaxHeight()) + 'px';
    }

    function closePetalPopup() {
      cancelPetalPopupHoverClose();
      petalPopupCardHovered = false;
      petalPopup = null;
      const pop = document.getElementById('bh-petal-popup');
      if (pop) pop.hidden = true;
    }

    function undoPetalPick() {
      if (!pageBin || !petalPopup) return;
      const f = getBinFlower(pageBin);
      if (!f) return;
      const list = f.drops[petalPopup.date];
      const rec = list ? list[petalPopup.index] : null;
      if (!rec) { closePetalPopup(); return; }
      list.splice(petalPopup.index, 1);
      if (!list.length) delete f.drops[petalPopup.date];
      // Un-picking one of today's petals puts it back on the
      // flower; an older day's petals already grew back at
      // that day's end, so only the record goes there.
      if (!rec.b && petalPopup.date === getLocalDateStr(getGameDate()) && f.petalsLeft < BIN_PETALS) {
        f.petalsLeft += 1;
      }
      setBinFlower(pageBin, f);
      saveGarden();
      closePetalPopup();
      renderBinPage();
    }

    document.getElementById('bh-pp-undo')?.addEventListener('click', undoPetalPick);
    document.getElementById('bh-pp-notes')?.addEventListener('input', () => {
      if (!pageBin || !petalPopup) return;
      const f = getBinFlower(pageBin);
      const rec = f && f.drops[petalPopup.date] ? f.drops[petalPopup.date][petalPopup.index] : null;
      if (!rec) return;
      const notesEl = document.getElementById('bh-pp-notes');
      if (!notesEl) return;
      // Too long for the card? The input is refused — the
      // field keeps the last note that fit, so typing simply
      // stops having an effect at the limit.
      notesEl.style.height = 'auto';
      if (notesEl.scrollHeight && notesEl.scrollHeight > notesMaxHeight()) {
        notesEl.value = rec.note || '';
        fitNotesHeight();
        return;
      }
      rec.note = notesEl.value;
      setBinFlower(pageBin, f);
      saveGarden();
      fitNotesHeight();
    });
    // (No click-outside-to-close: the popup overlay takes no
    // pointer events now — hovering opens and closes the card,
    // and undo still closes it directly.)

    // Run one WAAPI animation and wait for it; without WAAPI
    // (or if it fails) the end state simply applies at once.
    function animateOnce(el, keyframes, options) {
      if (!el || typeof el.animate !== 'function') return Promise.resolve();
      try {
        const a = el.animate(keyframes, options);
        return a && a.finished ? a.finished.catch(() => { }) : Promise.resolve();
      } catch (e) { return Promise.resolve(); }
    }

    // Clicking the jar squeezes the flower drawing smaller:
    // scale down to 0.95, dipping 20% into the 420ms, back
    // to rest by the end.
    // Fired before the petal-removal animation, which replaces
    // the transform on the one petal layer that is leaving.
    function bounceBinFlower() {
      binPage.querySelectorAll('.bh-layer').forEach((el) => {
        if (!el || typeof el.animate !== 'function') return;
        try {
          el.animate([
            { transform: 'scale(1)' },
            { transform: 'scale(0.95)', offset: 0.2 },
            { transform: 'scale(1)' },
          ], { duration: 420, easing: 'ease' });
        } catch (e) { /* the pop is decoration only */ }
      });
    }

    // Clicking the flower: one petal lifts off the flower and
    // fades away, then a petal falls in next to today's date.
    // Once all six petals are gone, the petal that falls in is
    // a blank one (just the outline).
    function dropPetal() {
      if (!pageBin || binAnimating) return;
      const f = getBinFlower(pageBin);
      if (!f) return;
      const todayStr = getLocalDateStr(getGameDate());
      const isNormal = f.petalsLeft > 0;
      const overlay = isNormal ? document.getElementById('bh-petal-' + f.petalsLeft) : null;
      if (isNormal) f.petalsLeft -= 1;
      const dropList = f.drops[todayStr] || (f.drops[todayStr] = []);
      dropList.push({ t: new Date().toISOString(), b: !isNormal, note: '' });
      setBinFlower(pageBin, f);
      saveGarden();
      // The bin tutorial's click-the-flower step listens for a
      // real drop on its bin: the drop is the lesson's
      // demonstration and advances that step. endBinTutorial
      // takes the drop back, so it leaves no fake history.
      if (binTutorial && pageBin === binTutorial.bin) {
        binTutorial.drops.push({ date: todayStr, index: dropList.length - 1, blank: !isNormal });
        if (binTutorial.step === 1 || binTutorial.step === 2) {
          // The flower steps don't move on at the drop: a
          // "(click to proceed)" line appears under the
          // sentence, and the next click — anywhere — goes
          // to the next line.
          binTutorial.awaitingProceed = true;
          if (bhProceed) bhProceed.hidden = false;
        }
      }
      binAnimating = true;
      bounceBinFlower();
      const scale = (stageEl.getBoundingClientRect().width || 256) / 256;
      (async () => {
        if (overlay) {
          // The petal rises off the flower, speeding up as it
          // goes (ease-in), reaching the top at 464ms (the old
          // 650ms rise at 1.4x speed). The fade starts at once
          // and is complete by 300ms (offset 0.647 of 464).
          await animateOnce(overlay, [
            { transform: 'translateY(0px)', opacity: 1, offset: 0 },
            { opacity: 0, offset: 0.647 },
            { transform: `translateY(${-18 * scale}px)`, opacity: 0, offset: 1 },
          ], { duration: 464, easing: 'cubic-bezier(0.42, 0, 1, 1)', fill: 'forwards' });
        }
        binPageIndex = 999; // the petal lands on today's page
        renderBinPage();
        const target = binPage._todayPetalEl;
        if (target) {
          // The petal falls in next to today's date: fastest
          // at the start, slowing down until it rests.
          await animateOnce(target, [
            { transform: `translateY(${-12 * scale}px)`, opacity: 0 },
            { transform: 'translateY(0px)', opacity: 1 },
          ], { duration: 550, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
        }
        binAnimating = false;
      })();
    }

    // ---- Bin tutorial ----
    // The bad-habit method, taught inside the bin page in the
    // garden tutorial's own style: a bobbing hint line and the
    // little down arrow over the top of the panel. It starts
    // when the bin page opens — on a first visit, until it has
    // been seen through (hg.binTutorialDone.v1; for a guest,
    // once per session instead), and whenever
    // the Add Flower page's "How does this method work?" text
    // armed it. Most steps advance on a click anywhere in the
    // page; the second waits for a real click on the flower,
    // and the petal step opens the petal popup as its
    // demonstration.
    const BIN_TUTORIAL_KEY = 'hg.binTutorialDone.v1';
    // For a guest there is no account to tie the seen flag
    // to, so it is kept per session instead: this key lives
    // in the tab's session storage (the ss* helpers), so the
    // tutorial shows once in a tab — reloads included — and
    // again in a new tab, when a new session starts.
    const BIN_TUTORIAL_SESSION_KEY = 'hg.binTutorialDone.session.v1';
    const BIN_TUTORIAL_STEPS = [
      'Here’s how this method works (click to continue)',
      'Whenever you act on a bad habit, come to your garden and click the flower.',
      'Even if it’s empty',
      'You don’t have to stop yourself from doing your bad habit. You can do your bad habit however long and often as you please.',
      'Just come to your garden and report it. Raising awareness is the goal.',
      'The petals will keep track\nof your actions.',
      'If you keep this up for a week, you can build a habit of reporting your habits.',
      'And once this new habit is internalized, it will override your old habit, effectively removing it.',
      'This is called habit replacement.',
      'Let’s try to keep this up for a week!',
    ];
    let binTutorial = null; // { bin, step, drops: [{date, index, blank}], savedPetals, awaitingProceed, savedFlower }
    let binTutorialArmed = false;
    // The bin tutorial's seen flag as the cloud knows it for
    // the signed-in account (see hgCloudHook, which loads it
    // from the account's cloud row at sign-in). The local flag
    // below is only a per-browser mirror: on its own it cannot
    // follow the account to another device.
    let cloudBinTutorialDone = false;
    const bhTut = document.getElementById('bh-tut');
    const bhHint = document.getElementById('bh-hint');
    const bhHintArrow = document.getElementById('bh-hint-arrow');
    const bhTutCreate = document.getElementById('bh-tut-create');
    const bhProceed = document.getElementById('bh-proceed');

    // The seen flag belongs to the account, not the browser:
    // signed in, it lives under the account's own key, so each
    // account on this browser has its own (the plain key is
    // the signed-out bucket) — and it is also kept in the
    // account's cloud row (cloudBinTutorialDone, loaded at
    // sign-in), because the local key alone stays on this one
    // device and a second device would show the tutorial
    // again.
    function binTutorialKey() {
      return signedInEmail ? BIN_TUTORIAL_KEY + '.' + signedInEmail : BIN_TUTORIAL_KEY;
    }

    function binTutorialDone() {
      // A guest (signed out) gets the tutorial once per
      // session: the seen flag for a guest is the per-tab
      // session flag, set when the tutorial starts. For an
      // account the flag is the account's own (local mirror
      // or cloud), as below.
      if (!signedInEmail) return !!ssGet(BIN_TUTORIAL_SESSION_KEY);
      return cloudBinTutorialDone || !!lsGet(binTutorialKey());
    }

    // A freshly planted example flower: full petals, no
    // history, made today, named "example". Its type
    // follows the flower it stands in for, so the lesson
    // shows the same kind of flower the bin really holds
    // (an empty bin gets the default, the yellow flower).
    function freshExampleFlower(type) {
      const today = getLocalDateStr(getGameDate());
      return {
        name: 'example',
        type: binFlowerType(type).id,
        created: today,
        petalsLeft: BIN_PETALS,
        petalsDay: today,
        example: true,
        drops: {},
      };
    }

    function startBinTutorial(bin) {
      if (!bhTut || binTutorial) return;
      // A guest's showing counts from the moment it starts:
      // the per-session flag is set here, so closing the bin
      // page mid-tutorial does not bring it back again in
      // the same tab. (The "How does this method work?" text
      // can still replay it on purpose — it arms the tutorial
      // explicitly, which bypasses the seen check.)
      if (!signedInEmail) ssSet(BIN_TUTORIAL_SESSION_KEY, '1');
      const tutBin = bin || pageBin;
      // The tutorial always teaches on a freshly planted
      // example — full petals, no history, made today, named
      // "example" — never on a flower of the user's own. The
      // bin's real flower (if it has one) is set aside whole
      // and put back exactly as it was when the tutorial ends
      // (see endBinTutorial), so the lesson never shows, or
      // touches, the user's own name or status.
      const savedFlower = tutBin ? getBinFlower(tutBin) : null;
      if (tutBin) {
        setBinFlower(tutBin, freshExampleFlower(savedFlower ? savedFlower.type : undefined));
        saveGarden();
        if (pageBin === tutBin && binPage.classList.contains('is-open')) renderBinPage();
      }
      binTutorial = { bin: tutBin, step: 0, drops: [], savedPetals: null, awaitingProceed: false, savedFlower };
      bhTut.hidden = false;
      showBinTutorialStep();
    }

    function showBinTutorialStep() {
      if (!binTutorial) return;
      const step = binTutorial.step;
      const last = BIN_TUTORIAL_STEPS.length - 1;
      if (bhHint) bhHint.textContent = BIN_TUTORIAL_STEPS[step];
      if (bhTutCreate) bhTutCreate.hidden = step !== last;
      if (bhProceed) bhProceed.hidden = true;
      // The arrow only appears on the steps that point at
      // something: the flower (steps 2 and 3) and the petal
      // popup (step 6).
      if (bhHintArrow) bhHintArrow.hidden = !(step === 1 || step === 2 || step === 5);
      // The petal step's line moves low, below the popup;
      // every other step keeps the right-side spot.
      if (bhTut) {
        bhTut.classList.toggle('is-low', step === 5);
        bhTut.classList.toggle('is-flower', step === 1 || step === 2);
        if (step !== 5) bhTut.style.top = '';
      }
      // The "Even if it's empty" step shows the flower with
      // no petals at all: the count is set aside on entry
      // and put back on exit, so the lesson changes nothing.
      if (step === 2) enterEmptyFlowerStep();
      else restoreEmptyFlowerStep();
      if (step === last) {
        // Reaching the last step counts as having seen the
        // tutorial: it never auto-starts again after this —
        // for this account. The flag is mirrored into the
        // account's cloud row, so it follows the account to
        // any device, not just this browser.
        lsSet(binTutorialKey(), '1');
        cloudBinTutorialDone = true;
        if (signedInEmail && window.hgCloud && window.hgCloud.saveBinTutorialDone) {
          try { window.hgCloud.saveBinTutorialDone(); } catch (e) { }
        }
      }
      if (step === 5) showBinTutorialPetalPopup();
    }

    function enterEmptyFlowerStep() {
      if (!binTutorial || binTutorial.savedPetals !== null) return;
      const f = binTutorial.bin ? getBinFlower(binTutorial.bin) : null;
      if (!f) return;
      binTutorial.savedPetals = f.petalsLeft;
      f.petalsLeft = 0;
      setBinFlower(binTutorial.bin, f);
      saveGarden();
      if (pageBin === binTutorial.bin && binPage.classList.contains('is-open')) renderBinPage();
    }

    function restoreEmptyFlowerStep() {
      if (!binTutorial || binTutorial.savedPetals === null) return;
      const saved = binTutorial.savedPetals;
      binTutorial.savedPetals = null;
      const f = binTutorial.bin ? getBinFlower(binTutorial.bin) : null;
      if (!f) return;
      f.petalsLeft = saved;
      setBinFlower(binTutorial.bin, f);
      saveGarden();
      if (pageBin === binTutorial.bin && binPage.classList.contains('is-open')) renderBinPage();
    }

    function advanceBinTutorial() {
      if (!binTutorial) return;
      if (binTutorial.step >= BIN_TUTORIAL_STEPS.length - 1) return;
      // Leaving the petal step puts its popup demonstration away.
      if (binTutorial.step === 5) closePetalPopup();
      binTutorial.step += 1;
      showBinTutorialStep();
    }

    // The petal step's demonstration: open the petal popup on
    // a real petal of the tutorial's flower — the tutorial's
    // own drop if it made one, else the latest recorded petal,
    // else a fresh drop (taken back when the tutorial ends).
    function showBinTutorialPetalPopup() {
      if (!binTutorial || !pageBin) return;
      const f = getBinFlower(pageBin);
      if (!f) return;
      let target = binTutorial.drops[0] || null;
      if (!target) {
        const days = Object.keys(f.drops).filter(d => f.drops[d] && f.drops[d].length).sort();
        if (days.length) {
          const d = days[days.length - 1];
          target = { date: d, index: f.drops[d].length - 1 };
        }
      }
      if (!target) {
        dropPetal();
        target = binTutorial.drops[binTutorial.drops.length - 1] || null;
        if (!target) return;
        // The drop re-renders the page as its animation lands;
        // open the popup on the new petal icon once it exists.
        setTimeout(() => {
          if (binTutorial) {
            openPetalPopup(target.date, target.index, binPage._todayPetalEl || null);
            placeBinTutorialHintBelowPopup();
          }
        }, 1200);
        return;
      }
      const todayStr = getLocalDateStr(getGameDate());
      openPetalPopup(target.date, target.index,
        target.date === todayStr ? (binPage._todayPetalEl || null) : (document.getElementById('bh-centre') || null));
      placeBinTutorialHintBelowPopup();
    }

    // The petal step's line belongs below the petal popup,
    // its arrow pointing up at the card: when the popup was
    // positioned on a real petal, the line goes just under
    // the card's ink — the ink's bottom edge sits at 85 in
    // container units before the popup's own shift is added —
    // then nudged by eye, matching the block's leftward
    // shift in the stylesheet.
    function placeBinTutorialHintBelowPopup() {
      if (!bhTut) return;
      const shift = document.getElementById('bh-pp-shift');
      const m = shift && shift.style && typeof shift.style.top === 'string'
        ? shift.style.top.match(/calc\((-?[\d.]+)px/) : null;
      if (!m) return; // the stylesheet's low spot is the fallback
      const top = Math.min(85 + parseFloat(m[1]) + 2, 110);
      bhTut.style.top = `calc(${top}px * var(--scale))`;
    }

    function endBinTutorial(createPlant) {
      if (!binTutorial) return;
      const tut = binTutorial;
      binTutorial = null;
      binTutorialArmed = false;
      if (bhTut) {
        bhTut.hidden = true;
        bhTut.classList.remove('is-low');
        bhTut.classList.remove('is-flower');
        bhTut.style.top = '';
      }
      closePetalPopup();
      // If the bin had a flower of the user's own, it was set
      // aside whole when the tutorial started: put it back
      // exactly as it was. That also undoes everything the
      // lesson did, since the lesson only ever touched the
      // fresh example.
      if (tut.bin && tut.savedFlower) {
        setBinFlower(tut.bin, tut.savedFlower);
        saveGarden();
        if (pageBin === tut.bin && binPage.classList.contains('is-open')) renderBinPage();
      } else if (tut.bin) {
      // Undo the lesson's own traces: the petal count the
      // "Even if it's empty" step set aside goes back, and
      // every drop the tutorial made is taken back (newest
      // first, so the earlier records keep their places) —
      // a taken-back petal goes back on the flower, and the
      // lesson leaves no fake history behind.
        const f = getBinFlower(tut.bin);
        if (f) {
          let changed = false;
          if (tut.savedPetals !== null && tut.savedPetals !== undefined) {
            f.petalsLeft = tut.savedPetals;
            changed = true;
          }
          if (tut.drops) {
            for (let i = tut.drops.length - 1; i >= 0; i--) {
              const d = tut.drops[i];
              const list = f.drops[d.date];
              if (list && list[d.index]) {
                const rec = list[d.index];
                list.splice(d.index, 1);
                if (!list.length) delete f.drops[d.date];
                if (!rec.b && f.petalsLeft < BIN_PETALS) f.petalsLeft += 1;
                changed = true;
              }
            }
          }
          if (changed) {
            setBinFlower(tut.bin, f);
            saveGarden();
            if (pageBin === tut.bin && binPage.classList.contains('is-open')) renderBinPage();
          }
        }
      }
      if (createPlant) {
        if (binPage.classList.contains('is-open')) closeBinPage();
        const before = pots.length;
        addPot();
        if (pots.length > before) {
          openModal(pots[pots.length - 1], false);
          // The companion good habit, filled in and set to a
          // weekly Sunday repeat: pick a plant and commit.
          if (plantInput) plantInput.value = 'review my bad habits';
          repeatIndex = repeatOptions.indexOf('weekly');
          updateRepeat();
          dayBtns.forEach(btn => {
            const on = btn.textContent.trim() === 'sun';
            btn.classList.toggle('is-active', on);
            btn.setAttribute('aria-pressed', on ? 'true' : 'false');
          });
          checkCommitReady();
        }
      }
    }

    // While the tutorial runs, the page's clicks are the
    // lesson's "continue": they are held back from the page
    // and advance the step — except the flower click on its
    // own steps (the drop is those steps' work, and the
    // click after it moves on), the close button, and the
    // create-plant text, which keep their own jobs.
    binPage.addEventListener('click', (e) => {
      if (!binTutorial) return;
      const t = e.target;
      if (t && t.closest && t.closest('#bh-tut-create, #bh-close')) return;
      if (binTutorial.step === 1 || binTutorial.step === 2) {
        // Before the drop, only the flower click gets
        // through (dropPetal does the step's work). Once the
        // drop has landed and "(click to proceed)" is up,
        // any click moves on to the next line.
        if (!binTutorial.awaitingProceed && t && t.closest && t.closest('#bh-centre')) return;
        e.preventDefault();
        e.stopPropagation();
        if (binTutorial.awaitingProceed) {
          binTutorial.awaitingProceed = false;
          advanceBinTutorial();
        }
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      // On the last step, a click anywhere but create plant
      // simply ends the tutorial.
      if (binTutorial.step >= BIN_TUTORIAL_STEPS.length - 1) {
        endBinTutorial(false);
        return;
      }
      advanceBinTutorial();
    }, true);
    bhTutCreate?.addEventListener('click', (e) => {
      e.stopPropagation();
      endBinTutorial(true);
    });

    // "How does this method work?" on the Add Flower page:
    // the tutorial starts right away in the bin page, and
    // startBinTutorial gives it a fresh flower called
    // "example" to teach on (the bin's own flower, if any,
    // is set aside and restored when the tutorial ends).
    afHowto?.addEventListener('click', () => {
      const bin = activeBin;
      if (!bin) return;
      binTutorialArmed = true;
      sfxSuppressNextClose = true; // swapping panels is silent: no close sound for the outgoing panel
      closeFlowerModal();
      openBinPage(bin);
    });

    // ---- Sign-in page ----
    const signInModal = document.getElementById('signin-modal');
    const siForm = document.getElementById('si-form');
    const siAccount = document.getElementById('si-account');
    const siStatus = document.getElementById('si-status');
    const siAccountEmail = document.getElementById('si-account-email');
    const signInText = document.getElementById('ui-signin');

    function setSiStatus(msg, isError) {
      if (!siStatus) return;
      siStatus.textContent = msg || '';
      siStatus.classList.toggle('is-error', !!isError);
    }

    // The "signed in as …" text scrolls back into the account pill
    // 3 seconds after it appears (signing in, or a visit that
    // restores the session) and stays there — hovering the pill
    // does not bring it back (Shusuke's call); the pill itself is
    // the way back into the account panel. The signed-out
    // "sign in to save your plants" note never scrolls away
    // (his word) — it stays until he signs in.
    let signInHideTimer = null;
    let saveNoteShown = false;
    function scheduleSignInTextHide(delayMs) {
      if (signInHideTimer) { clearTimeout(signInHideTimer); signInHideTimer = null; }
      // Once the save note is up, nothing hides it while signed
      // out: no timer, whatever asked for one.
      if (!signedInEmail && saveNoteShown) {
        if (signInText) signInText.classList.remove('is-out');
        return;
      }
      // The signed-in note stays out for 3s; the signed-out
      // "already have a garden?" question stays out for 4s.
      // Then either one scrolls back into the pill.
      const delay = delayMs !== undefined ? delayMs : (signedInEmail ? 3000 : 4000);
      const email = signedInEmail;
      signInHideTimer = setTimeout(() => {
        if (!signInText || signedInEmail !== email) return;
        const wasQuestion = signInText.textContent === 'already have a garden?';
        signInText.classList.add('is-out');
        // A signed-out visitor who finished the tutorial on
        // an earlier visit gets the second message right
        // after the question: "sign in to save your plants".
        if (wasQuestion && !email) {
          setTimeout(() => maybeShowSaveNote(), 850);
        }
      }, delay);
    }

    // Bring the corner text out of the pill and start its
    // scroll back in (3s later when signed in, 4s for the
    // signed-out question; the save note never scrolls back).
    // Only called when the sign-in state itself changes
    // — signing in, creating an account, signing out, a visit
    // that restores the session, or a page opened signed out.
    // Just opening the panel (the pill press) must NOT bring the
    // text out, so openSignInModal does not call this.
    function showSignInText(delayMs) {
      if (signInText) signInText.classList.remove('is-out');
      scheduleSignInTextHide(delayMs);
    }

    // The second signed-out message: after the tutorial is
    // finished, "sign in to save your plants" slides out of
    // the pill and stays there until sign-in (his word — it
    // does not hide away). It shows once per page load — when
    // the tutorial is finished during the visit (updateHint
    // calls window.hgOnTutorialDone), or, for a visitor who
    // finished it on an earlier visit, right after the opening
    // question (the chain in scheduleSignInTextHide above).
    function maybeShowSaveNote() {
      if (saveNoteShown || signedInEmail || !signInText) return;
      if (!hasMovedFirstPot) return; // the tutorial is not finished yet
      saveNoteShown = true;
      signInText.textContent = 'sign in to save your plants';
      signInText.classList.add('is-visible');
      showSignInText(); // no hide is scheduled for the save note
    }
    window.hgOnTutorialDone = maybeShowSaveNote;

    function refreshSignInUI() {
      if (signInText) {
        // The save note, once up, is not overwritten by the
        // opening question while signed out.
        signInText.textContent = signedInEmail ? `signed in as ${signedInEmail}`
          : saveNoteShown ? 'sign in to save your plants' : 'already have a garden?';
      }
      if (siForm) siForm.hidden = !!signedInEmail;
      if (siAccount) siAccount.hidden = !signedInEmail;
      if (siAccountEmail) siAccountEmail.textContent = signedInEmail || '';
    }

    function openSignInModal() {
      if (!signInModal) return;
      closeOtherPanels('signin');
      refreshSignInUI();
      setSiStatus('');
      signInModal.classList.remove('is-closing');
      signInModal.classList.add('is-open');
      signInModal.setAttribute('aria-hidden', 'false');
    }

    function closeSignInModal() {
      if (!signInModal || !signInModal.classList.contains('is-open') || signInModal.classList.contains('is-closing')) return;
      if (sfxSuppressNextClose) sfxSuppressNextClose = false;
      else playSfx('close');
      signInModal.classList.remove('is-open');
      signInModal.classList.add('is-closing');
      signInModal.setAttribute('aria-hidden', 'true');
      function onAnimationEnd(e) {
        if (e.animationName === 'ap-fall-fade-out') {
          signInModal.classList.remove('is-closing');
          signInModal.removeEventListener('animationend', onAnimationEnd);
        }
      }
      signInModal.addEventListener('animationend', onAnimationEnd);
    }

    // ---- The cloud hook ----
    // The Firebase bridge (the module script at the end of the
    // page) reports sign-ins here. This is the one place a
    // signed-in state begins: it fetches the account's garden row
    // from the cloud and puts it on the shelf.
    let cloudUid = null;
    window.hgCloudStatus = function (msg, isError) { setSiStatus(msg, isError); };
    window.hgCloudHook = function (user) {
      if (!user) {
        cloudBinTutorialDone = false;
        cloudIntroTutorialDone = false;
        cloudShopIntroDone = false;
        // Signed out (or no session): only the in-memory state
        // clears. The sign-out BUTTON does the page reset itself.
        if (cloudUid) {
          cloudUid = null;
          signedInEmail = null;
          refreshSignInUI();
        } else {
          // No session behind the remembered account after all
          // (it expired or was revoked): forget the account on
          // record, so the next visit counts as signed out and
          // gets the tutorial.
          ssRemove(CLOUD_EMAIL_KEY);
          refreshSignInUI();
        }
        // A signed-out visitor gets the "already have a
        // garden?" text sliding out of the account pill as
        // the page opens; it scrolls back in after 4s.
        if (signInText) signInText.classList.add('is-visible');
        showSignInText();
        return;
      }
      if (cloudUid === user.uid) return; // already applied
      // A DIFFERENT account than the one already applied in
      // this page session (a switch — possible when another
      // tab changes the sign-in): the shelf may still hold the
      // previous account's garden, so it must never be adopted
      // into the new account below.
      const switchedAccount = !!cloudUid;
      // The shelf may be showing the LAST garden visited in
      // this browser, which can belong to a different account:
      // that garden is foreign here and, like a switched
      // account's, is never adopted into this one.
      const shelfIsForeign = typeof shelfGardenOwner === 'string' && shelfGardenOwner !== user.email;
      const myUid = user.uid;
      cloudUid = user.uid;
      signedInEmail = user.email;
      ssSet(CLOUD_EMAIL_KEY, user.email);
      const bridge = window.hgCloud;
      // The bin tutorial's seen flag follows the account: it
      // is kept in the account's cloud row, so finishing the
      // tutorial on one device counts on every device. Load
      // it now that sign-in is confirmed; a flag this browser
      // already has (finished here before the flag was kept
      // in the cloud) is pushed up, so it starts following
      // the account from this visit on.
      cloudBinTutorialDone = false;
      cloudIntroTutorialDone = false;
      cloudShopIntroDone = false;
      Promise.resolve(bridge && bridge.loadTutorialFlags ? bridge.loadTutorialFlags() : null).then(flags => {
        if (cloudUid !== myUid) return; // superseded while loading
        if (flags && flags.binTutorialDone) {
          cloudBinTutorialDone = true;
          lsSet(binTutorialKey(), '1');
        } else if (lsGet(binTutorialKey()) && bridge && bridge.saveBinTutorialDone) {
          cloudBinTutorialDone = true;
          try { bridge.saveBinTutorialDone(); } catch (e) { }
        }
        // The intro and shop-guide flags follow the same
        // per-account pattern (the intro's also opens the
        // finished state right away, like a returning
        // visit would).
        const introDoneForAccount = (flags && flags.introTutorialDone) || !!lsGet(INTRO_TUTORIAL_KEY + '.' + signedInEmail);
        if (introDoneForAccount) {
          cloudIntroTutorialDone = true;
          lsSet(INTRO_TUTORIAL_KEY + '.' + signedInEmail, '1');
          if (!(flags && flags.introTutorialDone) && bridge && bridge.saveIntroTutorialDone) {
            try { bridge.saveIntroTutorialDone(); } catch (e) { }
          }
          if (!hasMovedFirstPot) {
            hasPlantedFirstPlant = true;
            hasWateredFirstPlant = true;
            hasMovedFirstPot = true;
            updateHint();
          }
        }
        if (flags && flags.shopIntroDone) {
          cloudShopIntroDone = true;
          lsSet(SHOP_INTRO_KEY + '.' + signedInEmail, '1');
        } else if (lsGet(SHOP_INTRO_KEY + '.' + signedInEmail) && bridge && bridge.saveShopIntroDone) {
          cloudShopIntroDone = true;
          try { bridge.saveShopIntroDone(); } catch (e) { }
        }
        refreshShopPillArrow();
      }).catch(() => { });
      Promise.resolve(bridge && bridge.load ? bridge.load() : null).then(cloudGarden => {
        // A newer sign-in (or a sign-out) superseded this one
        // while the garden was loading: do not apply it.
        if (cloudUid !== myUid) return;
        if (cloudGarden && Array.isArray(cloudGarden) && cloudGarden.length) {
          // The account's garden, from the cloud: it wins over
          // whatever is on the shelf right now.
          restoreGarden(cloudGarden);
          lsSet(GARDEN_KEY_PREFIX + signedInEmail, serializeGarden());
        } else if (switchedAccount || shelfIsForeign) {
          // ACCOUNT SWITCH: the account has no cloud garden,
          // and the shelf may be the PREVIOUS account's garden —
          // it is never adopted. The new account starts from
          // its own mirrored garden if this browser has one,
          // and from a fresh shelf otherwise.
          const own = lsGet(GARDEN_KEY_PREFIX + signedInEmail);
          if (Array.isArray(own) && own.some(e => e && e.plant)) {
            restoreGarden(own);
            const bundle = serializeGarden();
            lsSet(GARDEN_KEY_PREFIX + signedInEmail, bundle);
            lastSavedBundleJson = bundleJson(bundle);
            if (bridge && bridge.save) { try { bridge.save(bundle); } catch (e) { } }
          } else {
            restoreGarden([{ left: SLOT_COL_LEFT[0], row: 'top', homeLeft: String(SLOT_COL_LEFT[0]), homeRow: 'top', potType: null, plant: null }]);
            lastSavedBundleJson = bundleJson(serializeGarden());
          }
        } else {
          // ADOPTION: the account has no garden in the cloud yet,
          // so the garden already here becomes its first one —
          // the shelf as it stands, or (if the shelf is empty)
          // this account's OWN garden mirrored in this browser
          // (saved under the old browser-only accounts with the
          // same email). Another account's garden is never
          // adopted. Nothing is lost by signing in.
          let bundle = serializeGarden();
          if (!bundle.some(e => e && e.plant)) {
            const own = lsGet(GARDEN_KEY_PREFIX + signedInEmail);
            if (Array.isArray(own) && own.some(e => e && e.plant)) {
              restoreGarden(own);
              bundle = serializeGarden();
            }
          }
          lsSet(GARDEN_KEY_PREFIX + signedInEmail, bundle);
          lastSavedBundleJson = bundleJson(bundle);
          if (bridge && bridge.save) { try { bridge.save(bundle); } catch (e) { } }
        }
        // The shelf now holds this account's garden: it is
        // also the last garden this browser has visited.
        shelfGardenOwner = signedInEmail;
        lsSet(LAST_GARDEN_KEY, { email: signedInEmail, bundle: serializeGarden() });
        // Today's drops are now decided from this account's
        // garden as it was saved before — not the guest shelf's.
        resetDewGrant();
        updateDewDrops();
        refreshSignInUI();
        showSignInText();
      }).catch(() => {
        if (cloudUid !== myUid) return;
        // The cloud could not be reached: stay signed in locally
        // with this account's OWN mirrored garden, if this
        // browser has one — never another account's.
        const local = lsGet(GARDEN_KEY_PREFIX + signedInEmail);
        if (local) restoreGarden(local);
        else if (shelfIsForeign) {
          // No mirror of this account's here and the shelf is
          // another account's garden: start this account from
          // a fresh shelf rather than show (and later save)
          // a garden that is not its own.
          restoreGarden([{ left: SLOT_COL_LEFT[0], row: 'top', homeLeft: String(SLOT_COL_LEFT[0]), homeRow: 'top', potType: null, plant: null }]);
        }
        if (local || shelfIsForeign) {
          shelfGardenOwner = signedInEmail;
          lsSet(LAST_GARDEN_KEY, { email: signedInEmail, bundle: serializeGarden() });
        }
        refreshSignInUI();
        showSignInText();
      });
    };

    // ---- Live sync between devices ----
    // The bridge watches the account's cloud row. When another
    // device changes it — collecting dew there, say — the new
    // garden arrives here and goes on the shelf, so every
    // device shows the same garden. Our own saves echo back
    // too; those are recognised (the bundle matches the last
    // one we sent) and ignored. If a pot is mid-drag when a
    // change arrives, it waits until the drag ends.
    let pendingRemoteGarden = null;
    window.hgRemoteGarden = function (bundle, uid) {
      // A bundle tagged with a different account than the one
      // applied here is not ours to show (an account switch in
      // another tab can race the watch over).
      if (uid && cloudUid && uid !== cloudUid) return;
      if (!signedInEmail || !Array.isArray(bundle) || !bundle.length) return;
      if (bundleJson(bundle) === lastSavedBundleJson) return; // our own echo
      pendingRemoteGarden = bundle;
      applyPendingRemoteGarden();
    };
    function applyPendingRemoteGarden() {
      if (!pendingRemoteGarden) return;
      if (exampleGardenOn) return; // applied when devseeexample turns off
      if (dragState) { setTimeout(applyPendingRemoteGarden, 1200); return; }
      const bundle = pendingRemoteGarden;
      pendingRemoteGarden = null;
      lastSavedBundleJson = bundleJson(bundle);
      restoreGarden(bundle);
      lsSet(GARDEN_KEY_PREFIX + signedInEmail, serializeGarden());
      shelfGardenOwner = signedInEmail;
      lsSet(LAST_GARDEN_KEY, { email: signedInEmail, bundle: serializeGarden() });
      resetDewGrant();
      updateDewDrops();
    }

    function handleGoogleSignIn() {
      if (window.hgCloud && window.hgCloud.signIn) {
        setSiStatus('opening Google sign-in…');
        try { window.hgCloud.signIn(); } catch (e) { setSiStatus('sign-in could not start — please try again', true); }
      } else {
        setSiStatus('the sign-in service is still loading — give it a moment and try again', true);
      }
    }

    // Leaving while signed out loses the garden (a
    // signed-out garden lives only in this tab), so
    // closing or reloading the tab asks first: "Your
    // garden isn't saved, sign in to save your garden."
    // is the point of it — the browser shows its own
    // standard wording in that prompt, as pages are not
    // allowed to put their own text in it. Signing out
    // reloads the page on purpose and does not ask.
    let leavingOnPurpose = false;
    window.addEventListener('beforeunload', (e) => {
      if (leavingOnPurpose) return;
      if (ssGet(CLOUD_EMAIL_KEY)) return; // signed in: the garden is saved
      e.preventDefault();
      e.returnValue = '';
    });

    function handleSignOut() {
      if (window.hgCloud && window.hgCloud.signOut) {
        try { window.hgCloud.signOut(); } catch (e) { }
      }
      cloudUid = null;
      signedInEmail = null;
      leavingOnPurpose = true;
      ssRemove(CLOUD_EMAIL_KEY);
      // Signing out resets the page: the reload brings back the
      // fresh signed-out state (one empty pot, the intro hint, the
      // corner pills hidden again). The account's saved garden is
      // NOT deleted — signing back in restores it.
      window.location.reload();
    }

    document.getElementById('ui-signin')?.addEventListener('click', openSignInModal);
    document.getElementById('ui-account')?.addEventListener('click', openSignInModal);
    document.getElementById('si-close')?.addEventListener('click', closeSignInModal);
    signInModal?.addEventListener('click', (e) => {
      if (e.target === signInModal) closeSignInModal();
    });
    document.getElementById('si-google')?.addEventListener('click', handleGoogleSignIn);
    document.getElementById('si-signout')?.addEventListener('click', handleSignOut);

    // A returning visit opens with the LAST garden that was
    // on this shelf — signed in or out, it is kept in the
    // browser, with the email of the account it belongs to
    // (null for a signed-out garden). Firebase then restores
    // the session by itself and reports in through the cloud
    // hook, which puts the signed-in account's own garden
    // back over it; the remembered owner keeps that hook from
    // ever adopting a different account's garden into the
    // one signing in.
    const lastGarden = lsGet(LAST_GARDEN_KEY);
    // A signed-out tab only ever reopens a signed-out garden:
    // a garden that belongs to an account is never adopted by
    // the signed-out shelf — most sharply right after signing
    // out, when the reload must come back to a fresh shelf. A
    // tab with a session on record may reopen its own
    // account's garden; the cloud hook reconciles it when it
    // reports in.
    const sessionEmail = ssGet('hg.cloudEmail.v1');
    if (lastGarden && Array.isArray(lastGarden.bundle) && lastGarden.bundle.length
      && (!lastGarden.email || lastGarden.email === sessionEmail)) {
      shelfGardenOwner = lastGarden.email || null;
      restoreGarden(lastGarden.bundle);
      if (lastGarden.bundle.some(e => e && e.plant)) {
        // A garden with plants is not a new garden: the intro
        // is skipped for this visit and the corner buttons
        // show, as if it had just been played here.
        hasPlantedFirstPlant = true;
        hasWateredFirstPlant = true;
        hasMovedFirstPot = true;
        updateHint();
      }
    }
    refreshSignInUI();

    updateDewDrops();

    function openPlantDetailsModal(pot) {
      closeOtherPanels('details');
      currentDetailsPot = pot;
      // The tag disappears at once (at his word): no
      // fade-out under the opening popup. showNamePopup
      // restores the transition for the next show.
      namePopupEl.style.transition = 'none';
      hideNamePopup(); // the details popup replaces the name tag

      const cfg = getPopupConfig(pot);

      pdBg.src = cfg.bg;
      let transforms = [];
      if (cfg.flipX) transforms.push('scaleX(-1)');
      if (cfg.flipY) transforms.push('scaleY(-1)');
      pdBg.style.transform = transforms.length ? transforms.join(' ') : 'none';

      pdDialog.style.left = `calc(${cfg.left}px * var(--scale))`;
      pdDialog.style.top = `calc(${cfg.top}px * var(--scale))`;
      // The card art mirrors with the orientation, and
      // the close x follows its top-right corner (see the
      // .pd-flip-x / .pd-flip-y rules in the stylesheet).
      pdDialog.classList.toggle('pd-flip-x', !!cfg.flipX);
      pdDialog.classList.toggle('pd-flip-y', !!cfg.flipY);
      // Where the card's visible ink sits inside the 236x124
      // dialog, measured from the ui-popup sprites: the ink
      // runs 52..187 across and 31..109 down, and the rest of
      // the box is transparent margin. The click-away test
      // (handlePdDocumentClick) counts only inside the ink,
      // mirrored when the card is flipped.
      const pdInk = { x0: 52 / 236, y0: 31 / 124, x1: 187 / 236, y1: 109 / 124 };
      if (cfg.flipX) { const t = pdInk.x0; pdInk.x0 = 1 - pdInk.x1; pdInk.x1 = 1 - t; }
      if (cfg.flipY) { const t = pdInk.y0; pdInk.y0 = 1 - pdInk.y1; pdInk.y1 = 1 - t; }
      pdInkBox = pdInk;
      // At the shelf's right edge the popup's art flips, and
      // the plant name box runs 5 units shorter there.
      pdTitle.style.width = cfg.flipX ? 'calc(104px * var(--scale))' : '';
      pdContent.style.transform = cfg.flipY ? 'translateY(calc(-20px * var(--scale)))' : 'none';

      pdRepeat.textContent = pot.dataset.repeat || 'daily';

      const todayStr = getGameDayStr();
      if (pot.dataset.lastWateredDate && pot.dataset.lastWateredDate !== todayStr) {
        pot.dataset.wateredToday = 'false';
      }

      const isWatered = pot.dataset.wateredToday === 'true';
      pdWater.classList.toggle('is-watered', isWatered);

      // Render 8 streak opportunities
      const streakData = calculateStreak(pot);
      pot.dataset.streak = JSON.stringify(streakData);
      updatePotVisuals(pot);

      const plantName = pot.dataset.plantName || 'Plant Name';
      const isDead = pot.dataset.plantState === 'dead';
      const isNotGrown = pot.dataset.stage !== 'grown';

      pdTitle.textContent = '';
      const titleLine = document.createElement('span');
      titleLine.className = 'pd-title-line';
      titleLine.appendChild(document.createTextNode(plantName));
      // A flower the bee visited wears the bee next to its
      // name until the boosted dew is collected (at his
      // word). Always ONE bee: the bonus does not stack,
      // so the icon does not either (at his word).
      if (pot.dataset.beeBoost) {
        const beeIcon = document.createElement('img');
        beeIcon.className = 'pd-title-icon pd-title-icon--bee';
        beeIcon.src = 'assets/bee.png';
        beeIcon.alt = '';
        titleLine.appendChild(beeIcon);
      }
      if (isDead) {
        const span = document.createElement('span');
        span.className = 'pd-title-status pd-title-status--dead';
        span.textContent = '(dead)';
        titleLine.appendChild(span);
      } else if (isNotGrown) {
        const span = document.createElement('span');
        span.className = 'pd-title-status pd-title-status--bud';
        span.textContent = isAboutToGrow(pot)
          ? '(about to grow)'
          : `(${pot.dataset.stage || 'bud'})`;
        titleLine.appendChild(span);
        // A plant the worm helped wears the worm next to its
        // stage label until it is fully grown (at his word) —
        // one worm per visit.
        if (pot.dataset.wormBoost) {
          const wormCount = parseInt(pot.dataset.wormBoost, 10) || 1;
          for (let wi = 0; wi < wormCount; wi++) {
            const wormIcon = document.createElement('img');
            wormIcon.className = 'pd-title-icon pd-title-icon--worm' + (wi > 0 ? ' pd-title-icon--stack' : '');
            wormIcon.src = 'assets/worm-icon.png';
            wormIcon.alt = '';
            wormIcon.addEventListener('error', () => { wormIcon.style.display = 'none'; });
            titleLine.appendChild(wormIcon);
          }
        }
      }
      pdTitle.appendChild(titleLine);

      // A name too long for the popup is scrolled by hand
      // (drag it, or wheel over it — wired up with the popup's
      // elements below); each plant's name starts at its start.
      pdTitle.scrollLeft = 0;

      // What the bar shows: the last box is today's, so it
      // only carries a check or an X when today is itself a
      // due day. When today is not a due day, every mark
      // moves one box back (the oldest falls off the left
      // end) and the last box shows a dash instead. (Display
      // only: streakData itself is untouched, so the
      // missed-watering count still reads the real
      // opportunities.)
      let displayStreak = streakData;
      let oppDates = [];
      try { oppDates = JSON.parse(pot.dataset.streakOppDates || '[]'); } catch (e) { }
      let displayDates = oppDates;
      const pdRepeatType = pot.dataset.repeatType || 'daily';
      // A weekly habit with a single due day gets week
      // labels instead of weekday ones (see the render
      // loop below).
      let singleDayWeekly = false;
      if (pdRepeatType === 'weekly') {
        let dueDays = [];
        try { dueDays = JSON.parse(pot.dataset.repeatDays || '[]'); } catch (e) { }
        if (!dueDays.length && pot.dataset.repeat) {
          const dayNameList = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
          dueDays = pot.dataset.repeat.split(/\s+/).filter(tok => dayNameList.indexOf(tok.toLowerCase()) !== -1);
        }
        singleDayWeekly = dueDays.length === 1;
      }
      if ((pdRepeatType === 'monthly' || pdRepeatType === 'yearly') && oppDates.length === 8) {
        // Monthly and yearly habits are anchored to the
        // calendar instead: the last box is the current
        // month/year (labelled with its name, like the
        // boxes before it), with last month/year to its
        // left. The due date stays the deadline: when
        // this period's due day has come, the last box is
        // that opportunity, with its real mark. When the
        // due day is still ahead, the marks move one box
        // back and the last box shows the current period
        // so far: a check if the habit was already
        // watered in it, else a dash.
        const today = getGameDate();
        const lastParts = oppDates[7].split('-').map(Number);
        const samePeriod = pdRepeatType === 'monthly'
          ? (lastParts[0] === today.getFullYear() && lastParts[1] - 1 === today.getMonth())
          : lastParts[0] === today.getFullYear();
        if (!samePeriod) {
          let hist = [];
          try { hist = JSON.parse(pot.dataset.waterHistory || '[]'); } catch (e) { }
          const todayIso = getLocalDateStr(today);
          if (pot.dataset.wateredToday === 'true' && !hist.includes(todayIso)) hist.push(todayIso);
          if (pot.dataset.lastWateredDate) {
            const lastIso = getLocalDateStr(new Date(pot.dataset.lastWateredDate));
            if (lastIso && !hist.includes(lastIso)) hist.push(lastIso);
          }
          const wateredThisPeriod = hist.some(h => {
            const hp = h.split('-').map(Number);
            return pdRepeatType === 'monthly'
              ? (hp[0] === today.getFullYear() && hp[1] - 1 === today.getMonth())
              : hp[0] === today.getFullYear();
          });
          displayStreak = streakData.slice(1).concat(wateredThisPeriod ? 'check' : '-');
          displayDates = oppDates.slice(1).concat(todayIso);
        }
      } else if (pot.dataset.streakLastOppLabel !== 'today') {
        displayStreak = streakData.slice(1).concat('-');
        displayDates = oppDates.slice(1).concat(getLocalDateStr(getGameDate()));
      }

      // A habit that is due today but has not been watered
      // yet is pending: today's box shows nothing at all,
      // not an X and not even the blank box sprite. The X
      // only appears once the day is over (from tomorrow,
      // the same opportunity sits in the earlier boxes as
      // a real miss).
      if (pot.dataset.streakLastOppLabel === 'today' && displayStreak[7] === 'x') {
        displayStreak = displayStreak.slice();
        displayStreak[7] = 'none';
      }

      // Each box is labelled with the date it shows: the day
      // of the week for daily and weekly habits, the month
      // for monthly ones, the year for yearly ones. The
      // labels shift back together with the marks. The last
      // box reads "today" for daily and weekly habits; for
      // monthly and yearly ones it names the current month/
      // year instead, like the boxes before it.
      const streakLabel = (iso) => {
        if (!iso) return '';
        const parts = iso.split('-').map(Number);
        const dt = new Date(parts[0], parts[1] - 1, parts[2]);
        const rt = pot.dataset.repeatType || 'daily';
        if (rt === 'monthly') return monthNames[dt.getMonth()].toLowerCase();
        if (rt === 'yearly') return String(dt.getFullYear());
        return ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'][dt.getDay()];
      };

      pdStreak.innerHTML = '';
      for (let i = 0; i < 8; i++) {
        const li = document.createElement('li');
        li.className = `pd-streak-day pd-streak-day--${i + 1}`;
        // The date this box shows, so the watering can
        // can point at one day's box (see markCanTargetDay).
        li.dataset.oppDate = displayDates[i] || '';
        const val = displayStreak[i] || '-';
        let iconSrc = 'assets/ui-strek-blank.png';
        let alt = 'n/a';
        if (val === 'check') {
          iconSrc = 'assets/ui-strek-check.png';
          alt = 'watered';
        } else if (val === 'x') {
          iconSrc = 'assets/ui-strek-x.png';
          alt = 'not watered';
        }
        // A pending box ('none') gets no icon at all.
        li.innerHTML = val === 'none' ? '' : `<img src="${iconSrc}" alt="${alt}">`;
        const label = document.createElement('span');
        label.className = 'pd-streak-label';
        if (singleDayWeekly && i >= 6) {
          // The last two boxes read "this wk" and "last
          // wk", in the week-label font so each fits above
          // its box; the box before them reads "…", and
          // the boxes before that carry no label at all.
          label.textContent = i === 7 ? 'this wk' : 'last wk';
          label.classList.add('pd-streak-label--week');
        } else if (singleDayWeekly) {
          label.textContent = i === 5 ? '…' : '';
        } else {
          label.textContent = i === 7 && pdRepeatType !== 'monthly' && pdRepeatType !== 'yearly' ? 'today' : streakLabel(displayDates[i]);
        }
        li.appendChild(label);
        pdStreak.appendChild(li);
      }

      pdModal.classList.add('is-open');
      pdModal.setAttribute('aria-hidden', 'false');
    }

    function closePlantDetailsModal() {
      // A can pick showing this popup ends with it,
      // however the popup is closed.
      if (canTargetState && canTargetState.pot) endCanTarget();
      if (!pdModal.classList.contains('is-open')) return;
      pdModal.classList.remove('is-open');
      pdModal.setAttribute('aria-hidden', 'true');
      // Forget the pot too: the name tag stays hidden
      // while a details popup is open because it checks
      // currentDetailsPot, so leaving it set here kept
      // the tag hidden forever after the popup closed
      // (his bug report).
      currentDetailsPot = null;

      // Reset remove button confirm state
      if (pdRemove) {
        pdRemove.classList.remove('is-confirming');
        pdRemove.textContent = 'remove';
      }
    }

    // The details popup opens on CLICK (see
    // handlePotClick): a click on a plant opens its popup,
    // and it stays open until something closes it — a
    // watering, a drag, the Edit Plant page opening over
    // it, Escape, its own x, or a click away from it (at
    // his word). (For a while it opened on hover instead,
    // at his word; it went back to clicks, also at his
    // word.)

    // Clicking away from the popup closes it: a click
    // that lands neither on the card's visible ink nor on
    // a plant counts as away. Clicks on a plant are the
    // popup's own business (they open or switch it — the
    // pot's click handler runs first), and the popup's
    // buttons live inside the ink. Keyboard clicks have
    // no point to judge by, so they never count as away.
    function handlePdDocumentClick(e) {
      if (!pdModal.classList.contains('is-open')) return;
      if (e.clientX === 0 && e.clientY === 0) return;
      if (pdInkBox) {
        const r = pdDialog.getBoundingClientRect();
        if (r.width > 0
          && e.clientX >= r.left + pdInkBox.x0 * r.width
          && e.clientX <= r.left + pdInkBox.x1 * r.width
          && e.clientY >= r.top + pdInkBox.y0 * r.height
          && e.clientY <= r.top + pdInkBox.y1 * r.height) return;
      }
      if (potAtPoint(e.clientX, e.clientY, isInPlantZone)) return;
      closePlantDetailsModal();
    }

    document.addEventListener('click', handlePdDocumentClick);

    // The pointer is busy elsewhere: a pot or bin drag,
    // or another page or modal open over the shelf. The
    // bin hover tick below stays quiet then.
    function pdHoverBlocked() {
      return !!(dragState || binDragState || canDragState || clockDragState || candleDragState || shortCandleDragState || lampDragState || shelfDragState || bannerDragState || hangingDragState || driedFlowersDragState || marqueeState || groupDragState || canTargetState
        || modal.classList.contains('is-open')
        || flowerModal.classList.contains('is-open')
        || binPage.classList.contains('is-open')
        || shopModal.classList.contains('is-open')
        || (cnModal && cnModal.classList.contains('is-open'))
        || linkPickState);
    }

    // ---------- Hover name tag ----------
    // Hovering over a plant or a filled bin shows his
    // ui-popup-name popup with the plant's / flower's name
    // in it (at his request); clicking still opens the
    // item's own screen (the details popup / the bin page),
    // which hides the tag again. The tag's sprite flips
    // with the item's location, like the details popup:
    // the left file for the outer columns (mirrored on the
    // right), the mid file in the middle, and a vertical
    // flip for the bottom shelf, where the tag sits above
    // the item pointing down at it instead of below it
    // pointing up.
    // Sprite geometry (measured from his files): canvas
    // 236x124, body ink x 88..150, y 38..45; the left
    // file's spike tip is at (99, 33) pointing up, the
    // mid file's spike is centred at (119, 33).
    const namePopupEl = document.createElement('div');
    namePopupEl.className = 'name-popup';
    namePopupEl.setAttribute('aria-hidden', 'true');
    const npBg = document.createElement('div');
    npBg.className = 'np-bg';
    const npName = document.createElement('span');
    npName.className = 'np-name';
    namePopupEl.appendChild(npBg);
    namePopupEl.appendChild(npName);
    stageEl.appendChild(namePopupEl);
    // Preload both sprites, so the first hover shows the
    // whole tag at once instead of the name appearing a
    // beat before its bubble.
    for (const src of ['assets/ui-popup-name-left.png', 'assets/ui-popup-name-mid.png']) {
      const pre = new Image();
      pre.src = src;
    }
    let npTarget = null;
    let npInkBox = null;
    let npCloseTimer = null;

    function clearNpClose() {
      if (npCloseTimer) { clearTimeout(npCloseTimer); npCloseTimer = null; }
    }

    // Is a stage point (design units) inside the tag's
    // visible ink? The ink box is the sprite's whole ink
    // bounding box, mirrored with the flips — the same
    // pattern as the details popup's pdInkBox.
    function pointInNpInkDesign(dx, dy) {
      if (!npInkBox) return false;
      return dx >= npInkBox.x0 && dx <= npInkBox.x1 && dy >= npInkBox.y0 && dy <= npInkBox.y1;
    }

    function pointInNpInk(clientX, clientY) {
      const rect = stageEl.getBoundingClientRect();
      const dx = (clientX - rect.left) * (256 / (rect.width || 1));
      const dy = (clientY - rect.top) * (144 / (rect.height || 1));
      return pointInNpInkDesign(dx, dy);
    }

    function namePopupConfig(item, isBin) {
      const pos = isBin ? getBinPos(item) : getPotPos(item);
      const centre = pos.left + 16;
      let bg;
      let spike;
      if (centre < 98) {
        bg = 'assets/ui-popup-name-left.png';
        spike = 99;
      } else if (centre > 158) {
        bg = 'assets/ui-popup-name-left.png';
        spike = 236 - 99; // the spike, mirrored
      } else {
        bg = 'assets/ui-popup-name-mid.png';
        spike = 119; // the mid sprite's spike is centred
      }
      const flipY = pos.row === 'bottom';
      // Top shelf: the triangle shows up in the same
      // location as the details popup's — that dialog
      // sits at top 28 with its spike tip 31 units into
      // the sprite, so its tip lands at stage y 59, and
      // this tag's tip (33 into its sprite) goes on the
      // same point. Bottom shelf: the popup is upside
      // down, and its height follows the plant (at his
      // word, for both popups) — the tip sits 5 units
      // above the item's highest visible pixel: the
      // plant's ink top for a pot, the flower/stem/jar
      // ink top for a bin (whose box starts 16 above
      // the row top). The rendered tip is at
      // top + (124 - 33).
      let top;
      if (!flipY) {
        top = 59 - 33;
      } else if (isBin) {
        top = SLOT_ROW_TOP.bottom - 16 + effectiveStackDy(item) + binInkBox(item).y - 5 - (124 - 33);
      } else {
        const ink = plantInkBox(item) || potInkBox(item);
        top = SLOT_ROW_TOP.bottom + effectiveStackDy(item) + ink.top - 5 - (124 - 33);
      }
      return { bg, left: Math.round(centre - spike), top, flipX: centre > 158, flipY };
    }

    function showNamePopup(item, isBin, name) {
      clearNpClose();
      namePopupEl.style.transition = '';
      const cfg = namePopupConfig(item, isBin);
      npBg.style.backgroundImage = `url("${cfg.bg}")`;
      namePopupEl.style.left = `calc(${cfg.left}px * var(--scale))`;
      namePopupEl.style.top = `calc(${cfg.top}px * var(--scale))`;
      namePopupEl.classList.toggle('np-flip-x', cfg.flipX);
      namePopupEl.classList.toggle('np-flip-y', cfg.flipY);
      npName.textContent = name;
      npName.scrollLeft = 0;
      npInkBox = {
        x0: cfg.left + (cfg.flipX ? 86 : 88),
        x1: cfg.left + (cfg.flipX ? 148 : 150),
        y0: cfg.top + (cfg.flipY ? 79 : 33),
        y1: cfg.top + (cfg.flipY ? 91 : 45),
      };
      namePopupEl.classList.add('is-on');
      namePopupEl.setAttribute('aria-hidden', 'false');
      npTarget = item;
    }

    function hideNamePopup() {
      clearNpClose();
      if (!npTarget && !namePopupEl.classList.contains('is-on')) return;
      namePopupEl.classList.remove('is-on');
      namePopupEl.setAttribute('aria-hidden', 'true');
      npTarget = null;
      npInkBox = null;
    }

    function updateNamePopup(clientX, clientY) {
      // No tag while anything else owns the screen: a
      // drag, a panel, the bin page, or the details popup
      // that a click on the item opened.
      if (pdHoverBlocked() || currentDetailsPot) { hideNamePopup(); return; }
      const bin = binAtPoint(clientX, clientY);
      if (bin && bin.classList.contains('has-flower')) {
        clearNpClose();
        if (npTarget !== bin) showNamePopup(bin, true, bin.dataset.flowerName || '');
        return;
      }
      const pot = potAtPoint(clientX, clientY, isInPlantZone);
      if (pot && pot.classList.contains('has-plant') && pot.dataset.decor !== 'true') {
        // No tag while dew waits on the plant (at his
        // word): the drop icon owns the hover there.
        if (potHasDew(pot)) { hideNamePopup(); return; }
        clearNpClose();
        if (npTarget !== pot) showNamePopup(pot, false, pot.dataset.plantName || 'Plant Name');
        return;
      }
      // Hovering the tag itself keeps it open (at his
      // word, like the petal popup): the pointer can move
      // from the item onto the tag — to read a long name,
      // or scroll it — without the tag closing.
      if (npTarget && pointInNpInk(clientX, clientY)) {
        if (npTarget.classList.contains('pot') && potHasDew(npTarget)) { hideNamePopup(); return; }
        clearNpClose();
        return;
      }
      // Off both the item and the tag: close after a
      // short grace (the petal popup's 120ms pattern), so
      // crossing the gap between them doesn't flicker it.
      if (npTarget && !npCloseTimer) {
        npCloseTimer = setTimeout(() => { npCloseTimer = null; hideNamePopup(); }, 120);
      }
    }

    // The bin half of the hover tick: entering a bin's jar
    // ticks once; leaving and coming back ticks again.
    let sfxHoverBin = null;
    function noteSfxBinHover(clientX, clientY) {
      const bin = pdHoverBlocked() ? null : binAtPoint(clientX, clientY);
      if (bin === sfxHoverBin) return;
      sfxHoverBin = bin;
      if (bin) playSfx('hover');
    }

    document.addEventListener('pointermove', (e) => {
      if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      noteSfxBinHover(e.clientX, e.clientY);
      updateNamePopup(e.clientX, e.clientY);
    });

    document.addEventListener('mouseleave', () => { hideNamePopup(); });

    // Scrolling while hovering the name tag scrolls a
    // long name inside it (at his word), like the
    // details popup's title scrolls.
    document.addEventListener('wheel', (e) => {
      if (!npTarget || !pointInNpInk(e.clientX, e.clientY)) return;
      if (npName.scrollWidth <= npName.clientWidth) return;
      e.preventDefault();
      npName.scrollLeft += (e.deltaY || e.deltaX || 0);
    }, { passive: false });

    // Pot overlay effects (the watering pour, the sparkle
    // burst) are drawn for a full-size plant; the whole
    // layer shrinks by the plant's own scale so the effect
    // hugs the plant at every pot size and growth stage (at
    // his word: every animation scales with the pot).
    // The two shrinks anchor differently, though: a smaller
    // pot's plant still sits on the shelf line, so that
    // shrink pivots on the pot box's bottom centre, while a
    // semi-grown stage's sprite is bottom-anchored on the
    // pot's rim — pivoting its shrink on the box bottom
    // sank the pour and the sparkles down into the pot,
    // below the little plant. So the stage shrink pivots
    // on the rim, and the origin below is the two pivots
    // composed (stage 1 keeps the old bottom pivot exactly;
    // a full-size pot pivots on the rim alone).
    // Which stage's scale: the pour plays over the plant
    // as it stands, so it reads the sprite's shrink class
    // (on a growing watering the dataset has already
    // advanced but the sprite swaps 0.7s later); the
    // sparkle burst plays at that swap, so it reads the
    // dataset stage it is about to reveal — a bud growing
    // to smallest still wears the bud sprite when its
    // burst starts, and plantStageScale would call that
    // full-size.
    function scaleAnimToPot(anim, pot, useDatasetStage) {
      const type = pot.dataset.potType || '';
      const potScale = type.endsWith('smallest') ? 0.5
        : type.endsWith('smaller') ? 0.75 : 1;
      let stageScale;
      if (useDatasetStage) {
        stageScale = pot.dataset.stage === 'smallest' ? 0.25
          : pot.dataset.stage === 'smaller' ? 0.65 : 1;
      } else {
        const img = pot.querySelector('.pot-plant');
        stageScale = img && img.classList.contains('plant-stage-smallest') ? 0.25
          : img && img.classList.contains('plant-stage-smaller') ? 0.65 : 1;
      }
      const s = potScale * stageScale;
      if (s !== 1) {
        const rimY = POT_SIZE - getPotSprite(pot).h;
        const originY = (rimY * (1 - stageScale)
          + stageScale * POT_SIZE * (1 - potScale)) / (1 - s);
        anim.style.transform = `scale(${s})`;
        anim.style.transformOrigin =
          `50% ${parseFloat((originY / POT_SIZE * 100).toFixed(4))}%`;
      }
    }

    function playWateringAnimation(pot) {
      const anim = document.createElement('div');
      anim.className = 'watering-anim';
      scaleAnimToPot(anim, pot);
      const dropCount = 13; // 8 + 5 more drops = 13
      for (let i = 0; i < dropCount; i++) {
        const drop = document.createElement('span');
        drop.className = 'water-drop';
        drop.style.left = `${5 + Math.random() * 90}%`;
        drop.style.animationDelay = `${Math.random() * 0.55}s`;
        anim.appendChild(drop);
      }
      pot.appendChild(anim);

      setTimeout(() => anim.remove(), 1400);
    }

    function playSparkleAnimation(pot) {
      pot._sparkleBurstAt = Date.now(); // the grow hint reads this: it fades in only once the burst has ended
      const anim = document.createElement('div');
      anim.className = 'sparkle-anim';
      scaleAnimToPot(anim, pot, true);

      const isBud = pot.dataset.stage === 'bud';
      const yBase = isBud ? 4 : -6;
      const ySpan = isBud ? 14 : 24;
      // (A semi-grown plant's burst is shrunk to its stage
      // and pivoted on the pot rim by scaleAnimToPot, like
      // its watering pour, so it shines on the little
      // plant instead of down in the pot.)

      const sparkleDefs = [
        { type: 1, x: 8, y: yBase },
        { type: 2, x: 16, y: yBase - 4 },
        { type: 1, x: 24, y: yBase + 2 },
        { type: 2, x: 5, y: yBase + ySpan * 0.38 },
        { type: 1, x: 16, y: yBase + ySpan * 0.45 },
        { type: 2, x: 27, y: yBase + ySpan * 0.4 },
        { type: 1, x: 10, y: yBase + ySpan * 0.85 },
        { type: 2, x: 22, y: yBase + ySpan * 0.85 },
      ];

      sparkleDefs.forEach(def => {
        const sparkle = document.createElement('img');
        sparkle.className = `sparkle sparkle--${def.type}`;
        sparkle.src = def.type === 1 ? 'assets/sparkle1.png' : 'assets/sparkle2.png';
        sparkle.alt = '';

        const posX = def.x + (Math.random() * 4 - 2);
        const posY = def.y + (Math.random() * 4 - 2);

        const angle = Math.random() * Math.PI * 2;
        const dist = 3 + Math.random() * 4;
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;

        sparkle.style.left = `calc(${posX.toFixed(2)}px * var(--scale))`;
        sparkle.style.top = `calc(${posY.toFixed(2)}px * var(--scale))`;
        sparkle.style.setProperty('--dx', `calc(${dx.toFixed(2)}px * var(--scale))`);
        sparkle.style.setProperty('--dy', `calc(${dy.toFixed(2)}px * var(--scale))`);

        anim.appendChild(sparkle);
      });

      pot.appendChild(anim);

      setTimeout(() => anim.remove(), 1500);
    }

    // Wires one pot's click handler (open Add Plant, or the plant
    // details when planted). Called for the starting pot at load and
    // for each pot the button adds.
    function handlePotClick(pot, e) {
        hideNamePopup(); // clicking a plant closes the name tag (at his word)
        if (suppressNextPotClick) {
          suppressNextPotClick = false;
      suppressPotClickFor = null;
          return; // was a drag, not a click
        }
        if (suppressPotClickFor === pot) {
          suppressPotClickFor = null;
          return; // the tail of dragging this plant, even back to the same spot
        }
        const isKeyboard = (e.clientX === 0 && e.clientY === 0);
        // The tail of a drag gesture the suppression flag
        // never saw (see clickWasDrag): not a click.
        if (!isKeyboard && clickWasDrag(e)) return;
        // The click half of a press that collected dew on
        // pointerdown: already handled — don't open anything.
        if (!isKeyboard && dewSwallowPot) {
          const swallowedPot = dewSwallowPot;
          dewSwallowPot = null;
          if (isInPlantZone(swallowedPot, e.clientX, e.clientY)) return;
        }
        // Second net: a click landing on a plant whose dew
        // was collected a moment ago belongs to the
        // collecting press, whatever route it took here.
        if (!isKeyboard && lastDewCollectPot && Date.now() - lastDewCollectAt < 600
          && isInPlantZone(lastDewCollectPot, e.clientX, e.clientY)) {
          return;
        }
        // Collecting has first precedence for clicks too. This is
        // the path keyboard clicks take (they have no
        // pointerdown), and any click landing on a plant with
        // drops waiting collects them instead of opening the
        // popup.
        const dewTarget = isKeyboard
          ? (potHasDew(pot) ? pot : null)
          : dewPotAtPoint(e.clientX, e.clientY);
        if (dewTarget) {
          collectDew(dewTarget);
          return;
        }
        // Route the click to the pot whose pot-or-plant zone
        // contains the pointer, not necessarily the pot whose
        // button box was on top. Keyboard clicks use the focused
        // pot. A click in no pot's zone is ignored.
        const target = isKeyboard ? pot : potAtPoint(e.clientX, e.clientY, isInPlantZone);
        if (!target) {
          // No pot's zone holds the point — but a bin's jar may
          // sit under this pot's clear canvas; the click is the
          // bin's, then.
          if (!isKeyboard) {
            const binTarget = binAtPoint(e.clientX, e.clientY);
            if (binTarget) openBin(binTarget);
          }
          return;
        }
        if (target.dataset.decor === 'true') {
          // A decor pot opens its stripped-down picker —
          // no details popup, ever (at his word).
          openModal(target);
        } else if (target.classList.contains('has-plant')) {
          // A click on a plant opens its details popup,
          // mouse and keyboard alike. The popup's own edit
          // button leads on to the Edit Plant page. (A
          // click that collects dew never reaches this
          // branch.)
          playSfx('hover');
          openPlantDetailsModal(target);
        } else {
          openModal(target);
        }
    }

    function wirePotClick(pot) {
      pot.addEventListener('click', (e) => handlePotClick(pot, e));
    }

    pots.forEach(wirePotClick);

    closeBtn.addEventListener('click', closeModal);

    function removePlant(pot) {
      if (!pot) return;
      pot.classList.remove('has-plant');
      const potPlant = pot.querySelector('.pot-plant');
      if (potPlant) potPlant.remove();

      delete pot.dataset.plantName;
      delete pot.dataset.repeat;
      delete pot.dataset.repeatType;
      delete pot.dataset.repeatDays;
      delete pot.dataset.repeatDayNum;
      delete pot.dataset.repeatMonth;
      delete pot.dataset.plantType;
      delete pot.dataset.grownPlantImg;
      delete pot.dataset.stage;
      delete pot.dataset.waterCount;
      delete pot.dataset.growThreshold;
      delete pot.dataset.stageThresholds;
      delete pot.dataset.growthV2;
      delete pot.dataset.deathStage;
      delete pot.dataset.wormBoost;
      delete pot.dataset.wateredToday;
      delete pot.dataset.lastWateredDate;
      delete pot.dataset.streak;
      delete pot.dataset.createdDate;
      delete pot.dataset.waterHistory;
      delete pot.dataset.streakLastOppLabel;
      delete pot.dataset.plantState;
      delete pot.dataset.deadPlantImg;
      delete pot.dataset.diedGrown;
      delete pot.dataset.deathWaterCount;
      delete pot.dataset.dewToday;
      delete pot.dataset.dewCollected;
      delete pot.dataset.dewDay;

      pot.setAttribute('aria-label', 'Add a plant');
      updateDewDrops();
      saveGarden();
    }

    apRemove?.addEventListener('click', () => {
      if (!activePot) return;
      if (!apRemove.classList.contains('is-confirming')) {
        apRemove.classList.add('is-confirming');
        apRemove.textContent = 'confirm';
        return;
      }
      burstDeleteDrops(activePot);
      removePlant(activePot);
      closeModal();
    });

    // Unwater: run back the latest watering (his word —
    // not only today's). The watering is undone
    // completely — its checkmark leaves the history (so
    // streaks follow), a growth it bought is stepped
    // back, and a plant it revived is dead again. When
    // the latest watering was today's, wateredToday
    // clears too (the popup's water button un-greys, and
    // the next watering is the day's first again,
    // sparkles included). A plant with no checkmarks
    // cannot be unwatered: the button does nothing.
    // Every recorded watering counted towards growth —
    // off-day waterings are never recorded (see the
    // water button) — so the counter always steps back.
    // Returns true when it unwatered.
    function unwaterPlant(pot) {
      if (!pot || !pot.classList.contains('has-plant')) return false;
      const todayIso = getLocalDateStr(getGameDate());
      let history = [];
      try {
        if (pot.dataset.waterHistory) history = JSON.parse(pot.dataset.waterHistory);
      } catch (e) { }
      history = [...new Set(history)].sort();
      if (!history.length) return false;
      const latest = history[history.length - 1];
      history = history.slice(0, -1);
      pot.dataset.waterHistory = JSON.stringify(history);
      if (latest === todayIso) pot.dataset.wateredToday = 'false';
      if (history.length) {
        const [y, m, d] = history[history.length - 1].split('-').map(Number);
        pot.dataset.lastWateredDate = new Date(y, m - 1, d).toDateString();
      } else {
        delete pot.dataset.lastWateredDate;
      }
      // Was the plant dead before that watering? Judged
      // on the plant as it stands without it: two missed
      // opportunities means the watering was a revive,
      // and removing it kills the plant again below.
      calculateStreak(pot);
      const wasDeadAtStart = getMissedOpportunitiesCount(pot) >= 2;
      const wc = Math.max(0, (parseInt(pot.dataset.waterCount || '0', 10) || 0) - 1);
      pot.dataset.waterCount = String(wc);
      // A live plant's stage is read back off the stepped-
      // back counter, so unwatering the watering that
      // crossed a stage boundary steps it back a stage.
      // A revived plant instead dies again below, and
      // death re-records the stage/counter it now stands
      // at — the remembered growth, minus this watering.
      if (!wasDeadAtStart) {
        const thresholds = ensureGrowthStages(pot);
        if (thresholds) pot.dataset.stage = stageForCount(wc, thresholds);
      }
      pot.dataset.streak = JSON.stringify(calculateStreak(pot));
      updatePotVisuals(pot);
      saveGarden();
      return true;
    }

    apUnwater?.addEventListener('click', () => {
      if (!activePot) return;
      if (unwaterPlant(activePot)) closeModal();
    });

    document.getElementById('ap-select')?.addEventListener('click', () => {
      if (!modal.classList.contains('is-decor')) return;
      applyDecorSelection(document.querySelector('.ap-plant.is-selected'));
      closeModal();
    });

    commitBtn?.addEventListener('click', () => {
      if (!checkCommitReady()) return;
      const selectedPlantBtn = document.querySelector('.ap-plant.is-selected');
      if (activePot && selectedPlantBtn) {
        const isNewPlant = !activePot.classList.contains('has-plant');
        const plantImg = selectedPlantBtn.querySelector('img');
        if (plantImg) {
          activePot.classList.add('has-plant');
          if (isNewPlant) {
            // A plant planted today starts earning tomorrow: no
            // drops to collect until the next day starts. Stamp
            // it decided-for-today with nothing assigned, so the
            // assignment pass below (updatePotVisuals) leaves it
            // alone until tomorrow.
            delete activePot.dataset.dewToday;
            delete activePot.dataset.dewCollected;
            activePot.dataset.dewDay = getLocalDateStr(getGameDate());
          }
          let potPlant = activePot.querySelector('.pot-plant');
          if (!potPlant) {
            potPlant = document.createElement('img');
            potPlant.className = 'pot-plant';
            activePot.appendChild(potPlant);
          }

          // Options chosen
          const currentRepeat = repeatOptions[repeatIndex];
          activePot.dataset.repeatType = currentRepeat;
          activePot.dataset.plantName = plantInput.value.trim();
          activePot.dataset.plantType = selectedPlantBtn.dataset.plant || '';
          activePot.dataset.grownPlantImg = plantImg.src;

          let repeatSummary = currentRepeat;
          let parsedDays = [];
          if (currentRepeat === 'weekly') {
            parsedDays = Array.from(document.querySelectorAll('.ap-day-btn.is-active')).map(b => b.textContent.trim());
            activePot.dataset.repeatDays = JSON.stringify(parsedDays);
            repeatSummary = parsedDays.join(' ') || 'weekly';
          } else if (currentRepeat === 'monthly') {
            activePot.dataset.repeatDayNum = dayNumInput.value.trim();
            repeatSummary = `on the ${dayNumInput.value || '1'}${ordinalSuffix.textContent}`;
          } else if (currentRepeat === 'yearly') {
            activePot.dataset.repeatMonth = yearMonthIndex;
            activePot.dataset.repeatDayNum = yearDayNumInput.value.trim();
            repeatSummary = `on ${monthNames[yearMonthIndex]} ${yearDayNumInput.value || '1'}${yearOrdinalSuffix.textContent}`;
          }
          activePot.dataset.repeat = repeatSummary;

          // Save chosen pot type
          const potData = potOptions[selectedPotIndex] || potOptions[0];
          activePot.dataset.potType = potData.id;
          updatePotZOrder(activePot);
          activePot.style.backgroundImage = `url("${potData.src}")`;
          activePot.classList.remove('pot--white', 'pot--blue', 'pot--yellow', 'pot--white-smallest', 'pot--orange', 'pot--grey', 'pot--orange-smaller', 'pot--white-smaller', 'pot--blue-smaller', 'pot--yellow-smaller', 'pot--grey-smaller', 'pot--orange-smallest', 'pot--yellow-smallest', 'pot--blue-smallest', 'pot--grey-smallest');
          if (potData.id === 'white') activePot.classList.add('pot--white');
          if (potData.id === 'blue') activePot.classList.add('pot--blue');
          if (potData.id === 'yellow') activePot.classList.add('pot--yellow');
          if (potData.id === 'white-smallest') activePot.classList.add('pot--white-smallest');
          if (potData.id === 'orange') activePot.classList.add('pot--orange');
          if (potData.id === 'grey') activePot.classList.add('pot--grey');
          if (potData.id === 'orange-smaller') activePot.classList.add('pot--orange-smaller');
          if (potData.id === 'white-smaller') activePot.classList.add('pot--white-smaller');
          if (potData.id === 'blue-smaller') activePot.classList.add('pot--blue-smaller');
          if (potData.id === 'yellow-smaller') activePot.classList.add('pot--yellow-smaller');
          if (potData.id === 'grey-smaller') activePot.classList.add('pot--grey-smaller');
          if (potData.id === 'orange-smallest') activePot.classList.add('pot--orange-smallest');
          if (potData.id === 'yellow-smallest') activePot.classList.add('pot--yellow-smallest');
          if (potData.id === 'blue-smallest') activePot.classList.add('pot--blue-smallest');
          if (potData.id === 'grey-smallest') activePot.classList.add('pot--grey-smallest');

          // A new plant starts as a bud with its stage
          // boundaries rolled for its schedule. An edit keeps
          // the plant's stage, counter and boundaries exactly
          // as they stand (only the sprite/name may change);
          // updatePotVisuals below puts the right sprite and
          // stage shrink on it.
          const isExistingPlant = !isNewPlant
            && GROWTH_STAGES.includes(activePot.dataset.stage);
          if (isExistingPlant) {
            ensureGrowthStages(activePot);
            potPlant.src = activePot.dataset.stage === 'bud'
              ? 'assets/bud-4.png' : plantImg.src;
            potPlant.alt = activePot.dataset.stage === 'grown'
              ? plantInput.value.trim()
              : `${plantInput.value.trim()} (${activePot.dataset.stage})`;
            applyStageClass(potPlant, activePot);
          } else {
            activePot.dataset.stage = 'bud';
            setStageThresholds(activePot,
              rollStageThresholds(currentRepeat, parsedDays));
            activePot.dataset.waterCount = '0';
            delete activePot.dataset.deathStage;
            delete activePot.dataset.deathWaterCount;
            delete activePot.dataset.diedGrown;
            // Roll this plant's dead sprite now, at planting;
            // it stays the plant's own for life. (An edit of
            // a plant that already has one keeps it.)
            if (!activePot.dataset.deadPlantImg) {
              activePot.dataset.deadPlantImg = rollDeadPlantImg();
            }
            potPlant.src = 'assets/bud-4.png';
            potPlant.alt = `${plantInput.value.trim()} (bud)`;
            applyStageClass(potPlant, activePot);
          }

          activePot.setAttribute('aria-label', `${plantInput.value.trim()} plant`);

          if (!activePot.dataset.wateredToday) {
            activePot.dataset.wateredToday = 'false';
          }
          if (!activePot.dataset.createdDate) {
            activePot.dataset.createdDate = getLocalDateStr(getGameDate());
          }
          if (!activePot.dataset.waterHistory) {
            activePot.dataset.waterHistory = JSON.stringify([]);
          }
          activePot.dataset.streak = JSON.stringify(calculateStreak(activePot));
          updatePotVisuals(activePot);
        }

        // First plant planted: hint switches to
        // "water your plant to track your progress!" (it stays put and
        // only goes away when you water). It becomes "drag to move!"
        // after the first watering, and only disappears for good after
        // a pot move made after that prompt (see noteFirstPotMoved).
        if (isNewPlant && !hasPlantedFirstPlant) {
          hasPlantedFirstPlant = true;
          updateHint();
        }
      }
      saveGarden();
      sfxSuppressNextClose = true;
      closeModal();
      playSfx('commit');
    });

    pdWater?.addEventListener('click', () => {
      if (!currentDetailsPot) return;
      const pot = currentDetailsPot;

      const todayStr = getGameDayStr();
      const isFirstWaterToday = (pot.dataset.wateredToday !== 'true') || (pot.dataset.lastWateredDate !== todayStr);

      // Decide BEFORE this watering is recorded whether it counts
      // towards growth. A watering only counts on one of the
      // plant's watering days — today is a scheduled opportunity,
      // which calculateStreak reports as the streak bar's last
      // slot being "today". The exception: watering a dead plant
      // always counts, even when it is past its due date — that
      // watering is the one that revives it.
      const isDead = getMissedOpportunitiesCount(pot) >= 2;
      calculateStreak(pot);
      const isDueToday = pot.dataset.streakLastOppLabel === 'today';
      const countsForGrowth = isFirstWaterToday && (isDueToday || isDead);

      // A watering that does not count does nothing at all
      // (Shusuke's rule): an off-day watering of a living
      // plant is not recorded — it cannot feed the streak,
      // keep the plant alive or earn tomorrow's dew — and a
      // repeat watering on a due day has nothing left to do
      // either. Only the water animation plays. Watering a
      // dead plant is the exception: it revives the plant
      // and counts, so it never lands here (isDead is part
      // of countsForGrowth).
      if (!countsForGrowth) {
        closePlantDetailsModal();
        playWateringAnimation(pot);
        return;
      }

      // A dead plant's remembered stage/counter, read before
      // the visuals update below spends the death record:
      // the reviving watering brings that stage back, plus
      // one watering (at his word).
      ensureGrowthStages(pot);
      const deathStage = pot.dataset.deathStage
        || (pot.dataset.diedGrown === 'true' ? 'grown' : 'bud');
      const deathWaterCount = parseInt(pot.dataset.deathWaterCount || '0', 10) || 0;

      pot.dataset.wateredToday = 'true';
      pot.dataset.lastWateredDate = todayStr;

      // First watering: the hint moves on to "drag to move!".
      noteFirstWatered();

      const todayIso = getLocalDateStr(getGameDate());
      let history = [];
      try {
        if (pot.dataset.waterHistory) history = JSON.parse(pot.dataset.waterHistory);
      } catch (e) { }
      if (!history.includes(todayIso)) {
        history.push(todayIso);
        pot.dataset.waterHistory = JSON.stringify(history);
      }

      const streakData = calculateStreak(pot);
      pot.dataset.streak = JSON.stringify(streakData);
      updatePotVisuals(pot, isDead);

      // Only a counting watering (first water of the day, on a due
      // day or into a dead plant) grows the plant. A reviving
      // watering restores the remembered stage and counter,
      // plus one — which may itself cross the next boundary.
      let shouldGrow = false;
      if (countsForGrowth) {
        if (isDead) {
          pot.dataset.stage = deathStage;
          pot.dataset.waterCount = String(deathWaterCount + 1);
        } else {
          const waterCount = (parseInt(pot.dataset.waterCount || '0', 10) || 0) + 1;
          pot.dataset.waterCount = waterCount.toString();
        }
        shouldGrow = advanceGrowthStage(pot);
      }

      closePlantDetailsModal();
      playWateringAnimation(pot);

      if (isDead) {
        // The plant revives 0.7s after the water starts
        // falling, so it looks like the water hitting the
        // plant is what brings it back — and it comes back
        // with the growing animation.
        setTimeout(() => {
          updatePotVisuals(pot);
          const potPlant = pot.querySelector('.pot-plant');
          if (potPlant) {
            potPlant.classList.remove('plant-growing');
            void potPlant.offsetWidth;
            potPlant.classList.add('plant-growing');
          }
        }, 700);
      }

      if (countsForGrowth) {
        // The sparkles play only when the growth counter went
        // up (Shusuke's rule) — and, when this watering grows
        // the plant, the grow animation starts at the same
        // moment. A reviving watering counts too, so its
        // sparkles come from here as well.
        setTimeout(() => {
          playSparkleAnimation(pot);
          if (shouldGrow) {
            const potPlant = pot.querySelector('.pot-plant');
            if (potPlant && pot.dataset.grownPlantImg) {
              potPlant.src = pot.dataset.grownPlantImg;
              potPlant.alt = pot.dataset.stage === 'grown'
                ? (pot.dataset.plantName || '')
                : `${pot.dataset.plantName || ''} (${pot.dataset.stage})`;
              applyStageClass(potPlant, pot);
              potPlant.classList.remove('plant-growing');
              void potPlant.offsetWidth;
              potPlant.classList.add('plant-growing');
            }
            // The plant's shape changed: its dew icon/scatter
            // and grow hint sit on the new stage.
            pot._dewState = null;
            renderDew(pot);
            renderGrowHint(pot);
          }
        }, 700);
      }
      updateDewDrops();
      saveGarden();
    });

    pdClose?.addEventListener('click', () => {
      closePlantDetailsModal();
    });

    pdEdit?.addEventListener('click', () => {
      if (!currentDetailsPot) return;
      const pot = currentDetailsPot;
      closePlantDetailsModal();
      openModal(pot, true);
    });

    pdRemove?.addEventListener('click', () => {
      if (!currentDetailsPot) return;
      if (!pdRemove.classList.contains('is-confirming')) {
        pdRemove.classList.add('is-confirming');
        pdRemove.textContent = 'confirm';
        return;
      }
      burstDeleteDrops(currentDetailsPot);
      removePlant(currentDetailsPot);
      closePlantDetailsModal();
    });

    // The details popup's unwater button (it replaced the
    // reset-position button): runs back the latest
    // watering, then re-opens the popup so the water
    // button un-greys and the streak redraws — the popup
    // stays open, ready to water again. No checkmarks:
    // nothing happens.
    pdUnwater?.addEventListener('click', () => {
      if (!currentDetailsPot) return;
      if (unwaterPlant(currentDetailsPot)) {
        openPlantDetailsModal(currentDetailsPot);
      }
    });

    plantInput?.addEventListener('input', checkCommitReady);

    // Close when clicking outside modal dialogs
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal();
      }
    });

    pdModal.addEventListener('click', (e) => {
      if (e.target === pdModal) {
        closePlantDetailsModal();
      }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        endShelfResize(null, true);
        cancelMarquee();
        clearMarqueeSelection();
        endCanTarget();
        endLinkPick();
        closeClockMenu();
        closeModal();
        closePlantDetailsModal();
      }
    });

    // Repeat option buttons
    document.getElementById('ap-repeat-prev')?.addEventListener('click', () => {
      repeatIndex = (repeatIndex - 1 + repeatOptions.length) % repeatOptions.length;
      updateRepeat();
    });
    document.getElementById('ap-repeat-next')?.addEventListener('click', () => {
      repeatIndex = (repeatIndex + 1) % repeatOptions.length;
      updateRepeat();
    });

    dayNumInput?.addEventListener('input', updateOrdinal);
    yearDayNumInput?.addEventListener('input', updateYearOrdinal);

    yearMonthPrev?.addEventListener('click', () => {
      yearMonthIndex = (yearMonthIndex - 1 + 12) % 12;
      updateYearMonth();
    });
    yearMonthNext?.addEventListener('click', () => {
      yearMonthIndex = (yearMonthIndex + 1) % 12;
      updateYearMonth();
    });
    yearMonthVal?.addEventListener('click', () => {
      yearMonthIndex = (yearMonthIndex + 1) % 12;
      updateYearMonth();
    });

    // Day of week toggles
    dayBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        btn.classList.toggle('is-active');
        btn.setAttribute('aria-pressed', btn.classList.contains('is-active'));
        checkCommitReady();
      });
    });

    // Plant choices selection. The carousel track holds clone
    // copies of every plant (for the seamless wrap); selecting
    // one copy selects them all, so the plant reads as picked
    // wherever it is visible.
    plantBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const wasSelected = btn.classList.contains('is-selected');
        plantBtns.forEach(b => b.classList.remove('is-selected'));
        if (!wasSelected) {
          plantBtns.forEach(b => {
            if (b.dataset.plant === btn.dataset.plant) b.classList.add('is-selected');
          });
        }
        checkCommitReady();
      });
    });

    // Plant choices carousel navigation — a seamless loop.
    // The track holds three copies of the plant set (originals
    // plus two clone sets, one and two set-widths over), so a
    // step past either end keeps sliding in the same direction
    // onto an identical copy. When a slide lands one full set
    // past the start, the offset silently resets by one set
    // (the same view, with the transition switched off), so
    // the wrap never visibly rewinds.
    let plantCarouselOffset = 0;
    const carouselTrack = document.getElementById('ap-carousel-track');

    function plantSetSize() {
      return document.querySelectorAll('.ap-plant:not(.ap-plant--clone)').length;
    }

    function updatePlantCarousel(instant = false) {
      if (!carouselTrack) return;
      if (instant) carouselTrack.classList.add('is-jumping');
      carouselTrack.style.transform = `translateX(calc(${-plantCarouselOffset * 36}px * var(--scale)))`;
      if (instant) {
        // Flush the no-transition jump before re-arming the
        // transition, or the browser may animate it anyway.
        void carouselTrack.offsetWidth;
        carouselTrack.classList.remove('is-jumping');
      }
    }

    if (carouselTrack) {
      carouselTrack.addEventListener('transitionend', (e) => {
        if (e.propertyName !== 'transform') return;
        const count = plantSetSize();
        if (count === 0) return;
        let reset = false;
        while (plantCarouselOffset >= count) {
          plantCarouselOffset -= count;
          reset = true;
        }
        if (reset) updatePlantCarousel(true);
      });
    }

    document.getElementById('ap-plant-prev')?.addEventListener('click', () => {
      const count = plantSetSize();
      if (count === 0) return;
      if (plantCarouselOffset === 0) {
        // Silently step onto the identical copy one set over,
        // then slide back from there: a seamless wrap.
        plantCarouselOffset = count;
        updatePlantCarousel(true);
      }
      plantCarouselOffset--;
      updatePlantCarousel();
    });

    document.getElementById('ap-plant-next')?.addEventListener('click', () => {
      plantCarouselOffset++;
      updatePlantCarousel();
    });

    updatePlantCarousel();

    // DEV OPTION: Date Setter (Remove anytime)
    const devDateInput = document.getElementById('dev-date-input');
    const devDateReset = document.getElementById('dev-date-reset');

    function syncDevDateInput() {
      if (devDateInput) {
        devDateInput.value = getLocalDateStr(getGameDate());
      }
    }
    syncDevDateInput();

    // Drag the dev date box around by its background or label —
    // drag it out of the way, or wherever it is handy. A press that
    // starts on the date input or a button does not drag, so the
    // controls keep working as controls. The first drag switches
    // the box from right-anchored to left/top pixels, after which
    // it simply follows the pointer.
    const devDateContainer = document.getElementById('dev-date-container');
    let devDrag = null; // { dx, dy } pointer offset inside the box
    devDateContainer?.addEventListener('pointerdown', (e) => {
      if (e.target && e.target.closest && e.target.closest('input, button')) return;
      const rect = devDateContainer.getBoundingClientRect();
      devDrag = { dx: e.clientX - rect.left, dy: e.clientY - rect.top };
      devDateContainer.style.left = `${rect.left}px`;
      devDateContainer.style.top = `${rect.top}px`;
      devDateContainer.style.right = 'auto';
      devDateContainer.style.cursor = 'grabbing';
      try { devDateContainer.setPointerCapture(e.pointerId); } catch (err) { /* pointer already gone */ }
      e.preventDefault();
    });
    devDateContainer?.addEventListener('pointermove', (e) => {
      if (!devDrag) return;
      devDateContainer.style.left = `${e.clientX - devDrag.dx}px`;
      devDateContainer.style.top = `${e.clientY - devDrag.dy}px`;
    });
    function endDevDrag() {
      if (!devDrag) return;
      devDrag = null;
      devDateContainer.style.cursor = 'grab';
    }
    devDateContainer?.addEventListener('pointerup', endDevDrag);
    devDateContainer?.addEventListener('pointercancel', endDevDrag);

    // Everything a date switch has to refresh, whichever
    // control asked for it: the watered-today flags, the
    // visuals, the new day's dew, an open details popup.
    function applyDevDate() {
      pots.forEach(pot => {
        if (pot.classList.contains('has-plant')) {
          const tStr = getGameDayStr();
          if (pot.dataset.lastWateredDate && pot.dataset.lastWateredDate !== tStr) {
            pot.dataset.wateredToday = 'false';
          }
          updatePotVisuals(pot);
        }
      });
      // A new dev day is a new game day: assign its dew drops.
      checkDayRollover();
      if (currentDetailsPot && pdModal?.classList.contains('is-open')) {
        openPlantDetailsModal(currentDetailsPot);
      }
    }

    devDateInput?.addEventListener('change', () => {
      if (devDateInput.value) {
        window.__DEV_DATE__ = new Date(devDateInput.value + 'T12:00:00');
      } else {
        window.__DEV_DATE__ = null;
      }
      applyDevDate();
    });

    devDateReset?.addEventListener('click', () => {
      window.__DEV_DATE__ = null;
      syncDevDateInput();
      applyDevDate();
    });

    // The arrows step the shown date one day either way.
    function stepDevDate(days) {
      const d = getGameDate();
      d.setDate(d.getDate() + days);
      window.__DEV_DATE__ = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0);
      syncDevDateInput();
      applyDevDate();
    }
    document.getElementById('dev-date-prev')?.addEventListener('click', () => stepDevDate(-1));
    document.getElementById('dev-date-next')?.addEventListener('click', () => stepDevDate(1));

    // Secret dev commands listener:
    // - type 'devdate' to toggle dev date popup
    // - type 'devgrw' to instantly grow all plants
    // - type 'devwrg' to turn all plants back to buds (water counter reset)
    // - type 'devdew' for +10 dew
    // - type 'devreset' to reset the garden to the start of today
    let secretBuffer = '';
    const MAX_BUFFER_LEN = 16;

    // Dev command 'devseeexample': show his
    // shusukeinoue1935 garden (a snapshot embedded
    // below) in place of the current one, view-only —
    // saveGarden and remote sync are suppressed while
    // it shows, and typing the command again puts the
    // real garden back.
    // Recreated from his screenshot of that garden
    // (21 Dec 2026): positions measured off the shot,
    // plants as grown decor so nothing needs watering.
    const EXAMPLE_GARDEN = [
      // Pots: top row cactus / daisy / dorado, then the
      // bottom row dracaena and droopy on their shelves,
      // peace lily in front of the right shelf, lavender
      // on it. Shelf indices: 0 = tall shelf bottom left,
      // 1 = shelf bottom left, 2 = shelf bottom right.
      { left: 68, row: 'top', homeLeft: '68', homeRow: 'top', potType: 'yellow-smaller', decor: true, plant: { plantName: 'Cactus', plantType: 'cactus', grownPlantImg: 'assets/cactus-1.png', stage: 'grown' } },
      { left: 79, row: 'top', homeLeft: '79', homeRow: 'top', potType: 'grey-smallest', decor: true, plant: { plantName: 'Daisy', plantType: 'daisy', grownPlantImg: 'assets/daisy-2-1.png', stage: 'grown' } },
      { left: 91, row: 'top', homeLeft: '91', homeRow: 'top', potType: 'orange', decor: true, plant: { plantName: 'Dorado', plantType: 'dorado', grownPlantImg: 'assets/dorado.png', stage: 'grown' } },
      { left: 50, row: 'bottom', homeLeft: '50', homeRow: 'bottom', potType: 'white-smallest', decor: true, stackedOnShelf: 0, stackDx: 13, plant: { plantName: 'Limelight dracaena', plantType: 'dracaena', grownPlantImg: 'assets/limelight-dracaena.png', stage: 'grown' } },
      { left: 150, row: 'bottom', homeLeft: '150', homeRow: 'bottom', potType: 'white', decor: true, stackedOnShelf: 2, stackDx: 14, plant: { plantName: 'White droopy flower', plantType: 'droopy', grownPlantImg: 'assets/white-droopy-flower.png', stage: 'grown' } },
      { left: 160, row: 'bottom', homeLeft: '160', homeRow: 'bottom', potType: 'orange-smallest', decor: true, underShelf: 2, plant: { plantName: 'Peace lily', plantType: 'lily', grownPlantImg: 'assets/peace-lily-3-2.png', stage: 'grown' } },
      { left: 169, row: 'bottom', homeLeft: '169', homeRow: 'bottom', potType: 'grey-smallest', decor: true, stackedOnShelf: 2, stackDx: 33, plant: { plantName: 'Lavender', plantType: 'lavender', grownPlantImg: 'assets/lavender-3.png', stage: 'grown' } },
      // Bins: yellow and blue on the top shelf, white on
      // the bottom-left shelf.
      { bin: true, left: 113, row: 'top', flower: { name: '', type: 'placeholder', created: '', petalsLeft: 6, petalsDay: '', drops: {} } },
      { bin: true, left: 156, row: 'top', flower: { name: '', type: 'blue', created: '', petalsLeft: 6, petalsDay: '', drops: {} } },
      { bin: true, left: 64, row: 'bottom', stackedOnShelf: 1, stackDx: 15, flower: { name: '', type: 'white', created: '', petalsLeft: 6, petalsDay: '', drops: {} } },
      // Watering can on the clock, top left.
      { can: true, left: 51.5, row: 'top', stackedOn: 0, stackDx: -0.5 },
      { clock: true, left: 52, row: 'top', alarms: [null, null, null] },
      // Tall candle top right, short candles beside it
      // and on the tall shelf.
      { candle: true, left: 148, row: 'top' },
      { shortCandle: true, left: 142, row: 'top' },
      { shortCandle: true, left: 42, row: 'bottom', stackedOnShelf: 0, stackDx: 5 },
      // Lamp on the bottom-right shelf, facing left.
      { lamp: true, left: 135, row: 'bottom', stackedOnShelf: 2, stackDx: -1 },
      // Shelves: tall one bottom left (behind), the long
      // one in front of it, and the bottom-right one.
      { shelf: true, left: 37, row: 'bottom', shelfZ: 1, variant: 2, shelfW: 51, shelfH: 30 },
      { shelf: true, left: 49, row: 'bottom', shelfZ: 2, shelfW: 58 },
      { shelf: true, left: 136, row: 'bottom', shelfZ: 3, shelfW: 67 },
      { banner: true, left: 131, top: -12 },
      { hanging: true, left: 8, top: 26 },
    ];
    let gardenBeforeExample = null;
    let exampleCloseEl = null;
    function toggleExampleGarden() {
      if (exampleGardenOn) {
        exampleGardenOn = false;
        if (exampleCloseEl) { exampleCloseEl.remove(); exampleCloseEl = null; }
        if (gardenBeforeExample) restoreGarden(gardenBeforeExample);
        gardenBeforeExample = null;
        applyPendingRemoteGarden();
        return;
      }
      if (!EXAMPLE_GARDEN) return;
      gardenBeforeExample = serializeGarden();
      exampleGardenOn = true;
      restoreGarden(JSON.parse(JSON.stringify(EXAMPLE_GARDEN)));
      exampleCloseEl = document.createElement('button');
      exampleCloseEl.className = 'example-close';
      exampleCloseEl.textContent = 'close example';
      exampleCloseEl.addEventListener('click', toggleExampleGarden);
      stageEl.appendChild(exampleCloseEl);
    }

    function devGrowAllPlants() {
      const pots = document.querySelectorAll('.pot.has-plant');
      pots.forEach(pot => {
        ensureGrowthStages(pot);
        pot.dataset.stage = 'grown';
        pot.dataset.plantState = 'healthy';
        delete pot.dataset.wormBoost;
        delete pot.dataset.deathStage;
        delete pot.dataset.deathWaterCount;
        delete pot.dataset.diedGrown;
        // The plant's rolled dead sprite stays — it is the
        // plant's own for life, dev-grown or not.
        if (pot.dataset.growThreshold) {
          pot.dataset.waterCount = pot.dataset.growThreshold;
        }
        const potPlant = pot.querySelector('.pot-plant');
        if (potPlant && pot.dataset.grownPlantImg) {
          potPlant.src = pot.dataset.grownPlantImg;
          potPlant.alt = pot.dataset.plantName || '';
          potPlant.classList.remove('is-dead');
          potPlant.classList.remove('plant-stage-smallest', 'plant-stage-smaller');
          potPlant.classList.remove('plant-growing');
          void potPlant.offsetWidth;
          potPlant.classList.add('plant-growing');
        }
        playSparkleAnimation(pot);
      });
      updateDewDrops();
      if (currentDetailsPot && pdModal?.classList.contains('is-open')) {
        openPlantDetailsModal(currentDetailsPot);
      }
    }

    // The reverse of devgrw: every plant goes back to a bud
    // and its growth counter resets to 0. The visuals are
    // recomputed, so a dead flower becomes a dead bud and a
    // healthy flower a healthy bud; watering history is kept.
    function devBudAllPlants() {
      document.querySelectorAll('.pot.has-plant').forEach(pot => {
        pot.dataset.stage = 'bud';
        pot.dataset.waterCount = '0';
        delete pot.dataset.deathStage;
        delete pot.dataset.deathWaterCount;
        delete pot.dataset.diedGrown;
        updatePotVisuals(pot);
      });
      saveGarden();
      if (currentDetailsPot && pdModal?.classList.contains('is-open')) {
        openPlantDetailsModal(currentDetailsPot);
      }
    }

    // Give every plant its dew drops right now, at the usual
    // rates (a dead plant's −5 is taken at once, as at day
    // start), clearing any collected state — so collection can
    // be tested on demand instead of waiting for the next day
    // start.
    // devdew: just +10 dew in today's tally (at his word,
    // replacing the old give-every-plant-its-drops version).
    // It rides the butterfly-gift counter, so it counts,
    // displays and syncs like ordinary collected dew.
    function devGiveDew() {
      addButterflyDew(10);
      updateDewDrops();
    }

    // Reset the garden to how it stood at the start of today.
    // Today's watering is taken back: a plant it revived is
    // dead again, a bud it grew is a bud again, and the growth
    // counter steps back by the one watering. Today's dew is
    // then decided again from scratch — drops wait to be
    // collected once more, and a dead plant's −5 lands again.
    // Plants planted today stay planted: at day start they
    // were simply not here, and their dew stamp already says
    // so, so theirs is left alone.
    function devResetDay() {
      const todayIso = getLocalDateStr(getGameDate());
      document.querySelectorAll('.pot.has-plant').forEach(pot => {
        let history = [];
        try {
          if (pot.dataset.waterHistory) history = JSON.parse(pot.dataset.waterHistory);
        } catch (e) { }
        if (history.includes(todayIso)) {
          history = history.filter(d => d !== todayIso);
          pot.dataset.waterHistory = JSON.stringify(history);
          pot.dataset.wateredToday = 'false';
          if (history.length) {
            const [y, m, d] = history[history.length - 1].split('-').map(Number);
            pot.dataset.lastWateredDate = new Date(y, m - 1, d).toDateString();
          } else {
            delete pot.dataset.lastWateredDate;
          }
          // Did today's watering count towards growth? Judged
          // on the plant as it stands now — which is how it
          // stood at day start: it counts when the plant is
          // dead (a revive always counts) or due today.
          calculateStreak(pot);
          const wasDeadAtStart = getMissedOpportunitiesCount(pot) >= 2;
          const counted = wasDeadAtStart
            || pot.dataset.streakLastOppLabel === 'today';
          if (counted) {
            const wc = Math.max(0, (parseInt(pot.dataset.waterCount || '0', 10) || 0) - 1);
            pot.dataset.waterCount = String(wc);
            // A live plant's stage is read back off the
            // stepped-back counter (crossing a boundary
            // backwards steps it back a stage); a revived
            // plant dies again below and death re-records
            // its remembered stage/counter.
            if (!wasDeadAtStart) {
              const thresholds = ensureGrowthStages(pot);
              if (thresholds) pot.dataset.stage = stageForCount(wc, thresholds);
            }
          }
          pot.dataset.streak = JSON.stringify(calculateStreak(pot));
        }
        if (pot.dataset.createdDate !== todayIso) {
          delete pot.dataset.dewToday;
          delete pot.dataset.dewCollected;
          delete pot.dataset.dewDay;
        }
        updatePotVisuals(pot);
      });
      resetDewGrant();
      updateDewDrops();
      saveGarden();
    }

    document.addEventListener('keydown', (e) => {
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || e.target?.isContentEditable) {
        return;
      }

      if (e.key && e.key.length === 1) {
        secretBuffer += e.key.toLowerCase();
        if (secretBuffer.length > MAX_BUFFER_LEN) {
          secretBuffer = secretBuffer.slice(-MAX_BUFFER_LEN);
        }

        if (secretBuffer.endsWith('devdate')) {
          secretBuffer = '';
          const devContainer = document.getElementById('dev-date-container');
          if (devContainer) {
            const isHidden = devContainer.style.display === 'none' || devContainer.hasAttribute('hidden');
            if (isHidden) {
              devContainer.removeAttribute('hidden');
              devContainer.style.display = 'flex';
              devDateInput?.focus();
            } else {
              devContainer.style.display = 'none';
            }
          }
        } else if (secretBuffer.endsWith('devgrw')) {
          secretBuffer = '';
          devGrowAllPlants();
        } else if (secretBuffer.endsWith('devwrg')) {
          secretBuffer = '';
          devBudAllPlants();
        } else if (secretBuffer.endsWith('devdew')) {
          secretBuffer = '';
          devGiveDew();
        } else if (secretBuffer.endsWith('devbee')) {
          secretBuffer = '';
          forceBeeVisit();
        } else if (secretBuffer.endsWith('devbtter')) {
          secretBuffer = '';
          forceButterflyVisit();
        } else if (secretBuffer.endsWith('devshowhitbox')) {
          secretBuffer = '';
          toggleHitboxes();
        } else if (secretBuffer.endsWith('devshowlayer')) {
          secretBuffer = '';
          toggleLayers();
        } else if (secretBuffer.endsWith('devshowpoint')) {
          secretBuffer = '';
          toggleBfPoint();
        } else if (secretBuffer.endsWith('devseeexample')) {
          secretBuffer = '';
          toggleExampleGarden();
        } else if (secretBuffer.endsWith('devwru')) {
          secretBuffer = '';
          forceWormVisit('top'); // spawns up, on the top shelf
        } else if (secretBuffer.endsWith('devwrd')) {
          secretBuffer = '';
          forceWormVisit('bottom'); // spawns down, on the bottom shelf
        } else if (secretBuffer.endsWith('devwrm')) {
          secretBuffer = '';
          forceWormVisit(Math.random() < 0.5 ? 'top' : 'bottom'); // random shelf, random side
        } else if (secretBuffer.endsWith('devreset')) {
          secretBuffer = '';
          devResetDay();
        }
      }
    });

    document.getElementById('dev-date-close')?.addEventListener('click', () => {
      const devContainer = document.getElementById('dev-date-container');
      if (devContainer) {
        devContainer.style.display = 'none';
      }
    });
    // /DEV OPTION: Date Setter

    updateAllPotVisuals();
