import gsap from 'gsap';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { createRandom } from './lib/random';
import { INSET, PANEL_FULL_W, PANEL_LEFT, PANEL_W, POST_SPOTS } from './layout';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(MotionPathPlugin);
}

type Mode = 'login' | 'signup';
const q = (root: ParentNode, s: string) => root.querySelector<HTMLElement>(s);
const qa = (root: ParentNode, s: string) => Array.from(root.querySelectorAll<HTMLElement>(s));

export const DONE_CARD = { dy: 0, scale: 1.08 };

function setPanel(panel: HTMLElement, center: number, width: number) {
  gsap.set(panel, { left: center - width / 2, width });
}
const centreOf = (m: Mode) => PANEL_LEFT[m] + PANEL_W / 2;

function postsTo(
  tl: gsap.core.Timeline,
  root: HTMLElement,
  layout: keyof typeof POST_SPOTS,
  at: number,
  duration: number,
  ease = 'power3.inOut',
) {
  qa(root, '[data-post]').forEach((el, i) => {
    const s = POST_SPOTS[layout][i];
    if (!s) return;
    tl.to(el, { x: s.x, y: s.y, rotation: s.r, scale: s.s, opacity: s.o ?? 1, duration, ease }, at + i * 0.035);
  });
}

export function placePanel(root: HTMLElement, mode: Mode, full = false) {
  const panel = q(root, '[data-part="panel"]');
  if (panel) {
    gsap.killTweensOf(panel);
    setPanel(panel, centreOf(mode), PANEL_W);
    gsap.set(panel, { '--shift': mode === 'signup' ? 1 : 0 });
  }
  const set = (s: string, vars: gsap.TweenVars) => {
    const els = qa(root, s);
    if (!els.length) return;
    gsap.killTweensOf(els);
    gsap.set(els, vars);
  };
  set('[data-layer="login"]', { opacity: mode === 'login' ? 1 : 0, x: 0 });
  set('[data-layer="signup"]', { opacity: mode === 'signup' ? 1 : 0, x: 0 });
  set('[data-layer="done"]', { opacity: 0, y: 0 });
  set('[data-part="card-wrap"]', { opacity: mode === 'signup' ? 1 : 0, y: 0, scale: 1 });
  qa(root, '[data-post]').forEach((el, i) => {
    const s = POST_SPOTS[mode][i];
    gsap.killTweensOf(el);
    gsap.set(el, { xPercent: -50, yPercent: -50, x: s.x, y: s.y, rotation: s.r, scale: s.s, opacity: s.o ?? 1 });
  });
  if (full) {
    set('[data-rise]', { opacity: 1, y: 0, x: 0 });
    set('[data-step]', { visibility: 'hidden', opacity: 0, x: 0 });
    set('[data-step="details"]', { visibility: 'visible', opacity: 1, x: 0 });
    set('[data-otp-box]', { '--ok': 0, scale: 1 });
    set('[data-part="confetti"] > span', { opacity: 0 });
    set('[data-part="sheen"]', { autoAlpha: 0 });
    q(root, '[data-part="flight"]')?.replaceChildren();
  }
}

export function enterPage(root: HTMLElement, reduce: boolean) {
  const tl = gsap.timeline();
  if (reduce) return tl;
  const form = qa(root, '[data-form="login"] [data-rise]');
  const art = qa(root, '[data-layer="login"] [data-rise]');
  tl.fromTo(form, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, ease: 'power3.out', stagger: 0.045, immediateRender: true }, 0.02);
  tl.fromTo(art, { opacity: 0, y: 22 }, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, immediateRender: true }, 0.08);
  qa(root, '[data-post]').forEach((el, i) => {
    const s = POST_SPOTS.login[i];
    tl.fromTo(
      el,
      { opacity: 0, y: s.y + 46, rotation: s.r - 6 },
      { opacity: s.o ?? 1, y: s.y, rotation: s.r, duration: 0.7, ease: 'power3.out', immediateRender: true },
      0.05 + i * 0.07,
    );
  });
  return tl;
}

export function slidePanel(root: HTMLElement, to: Mode, reduce: boolean) {
  const from: Mode = to === 'signup' ? 'login' : 'signup';
  const panel = q(root, '[data-part="panel"]');
  const tl = gsap.timeline();
  if (!panel) return tl;
  const dir = to === 'signup' ? 1 : -1;
  const D = reduce ? 0.01 : 0.95;
  const c0 = centreOf(from);
  const c1 = centreOf(to);
  const proxy = { p: 0 };
  tl.to(proxy, { p: 1, duration: D, ease: 'power3.inOut', onUpdate: () => setPanel(panel, c0 + (c1 - c0) * proxy.p, PANEL_W + 170 * Math.sin(Math.PI * proxy.p)) }, 0);
  tl.to(panel, { '--shift': to === 'signup' ? 1 : 0, duration: D, ease: 'power2.inOut' }, 0);
  if (reduce) {
    placePanel(root, to);
    return tl;
  }
  tl.to(q(root, `[data-layer="${from}"]`), { opacity: 0, x: -dir * 46, duration: 0.4, ease: 'power2.in' }, 0.08);
  tl.fromTo(q(root, `[data-layer="${to}"]`), { opacity: 0, x: dir * 46 }, { opacity: 1, x: 0, duration: 0.52, ease: 'power3.out', immediateRender: false }, 0.48);
  postsTo(tl, root, to, 0.04, 0.9);
  const card = q(root, '[data-part="card-wrap"]');
  if (card) {
    if (to === 'signup') tl.fromTo(card, { opacity: 0, y: 26, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.58, ease: 'back.out(1.5)', immediateRender: false }, 0.52);
    else tl.to(card, { opacity: 0, y: 18, scale: 0.94, duration: 0.28, ease: 'power2.in' }, 0.05);
  }
  const rows = qa(root, `[data-form="${to}"] [data-rise]`).filter((el) => !el.closest('[data-step]') || el.closest('[data-step]')?.getAttribute('data-step') === 'details');
  tl.fromTo(rows, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.48, ease: 'power3.out', stagger: 0.04, immediateRender: false }, 0.4);
  return tl;
}

export function stepChange(root: HTMLElement, from: string, to: string, reduce: boolean) {
  const out = q(root, `[data-step="${from}"]`);
  const inn = q(root, `[data-step="${to}"]`);
  const tl = gsap.timeline();
  if (!out || !inn) return tl;
  if (reduce) {
    tl.set(out, { visibility: 'hidden', opacity: 0 });
    tl.set(inn, { visibility: 'visible', opacity: 1, x: 0 });
    return tl;
  }
  tl.to(out, { x: -40, opacity: 0, duration: 0.26, ease: 'power2.in' }, 0);
  tl.set(out, { visibility: 'hidden' }, 0.26);
  tl.fromTo(inn, { visibility: 'visible', x: 44, opacity: 0 }, { x: 0, opacity: 1, duration: 0.42, ease: 'power3.out', immediateRender: false }, 0.18);
  const rows = qa(inn, '[data-rise]');
  if (rows.length) tl.fromTo(rows, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: 'power3.out', stagger: 0.05, immediateRender: false }, 0.24);
  return tl;
}

export function flyAvatar(root: HTMLElement, fromSelector: string, src: string, reduce: boolean, onLand: () => void) {
  const flight = q(root, '[data-part="flight"]');
  const fromEl = q(root, fromSelector);
  const toEl = q(root, '[data-part="card-avatar"]');
  const tl = gsap.timeline();
  if (!flight || !fromEl || !toEl || reduce) {
    onLand();
    return tl;
  }
  const rr = root.getBoundingClientRect();
  const k = rr.width / root.offsetWidth || 1;
  const fr = fromEl.getBoundingClientRect();
  const tr = toEl.getBoundingClientRect();
  const x0 = (fr.left + fr.width / 2 - rr.left) / k;
  const y0 = (fr.top + fr.height / 2 - rr.top) / k;
  const x1 = (tr.left + tr.width / 2 - rr.left) / k;
  const y1 = (tr.top + tr.height / 2 - rr.top) / k;
  const size = fr.width / k;
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;box-shadow:0 12px 26px -8px rgba(30,27,75,0.45);`;
  flight.appendChild(img);
  gsap.set(img, { xPercent: -50, yPercent: -50, x: x0, y: y0 });
  tl.to(img, {
    motionPath: { path: [{ x: (x0 + x1) / 2, y: Math.min(y0, y1) - 70 }, { x: x1, y: y1 }], curviness: 1.2 },
    scale: tr.width / k / size,
    duration: 0.65,
    ease: 'power3.inOut',
    onComplete: () => {
      img.remove();
      onLand();
    },
  });
  return tl;
}

export function flyCrop(root: HTMLElement, src: string, reduce: boolean, onLand: () => void) {
  const flight = q(root, '[data-part="flight"]');
  const fromEl = q(root, '[data-part="crop-window"]');
  const toEl = q(root, '[data-part="photo-circle"]');
  const tl = gsap.timeline();
  if (!flight || !fromEl || !toEl || reduce) {
    onLand();
    return tl;
  }
  const rr = root.getBoundingClientRect();
  const k = rr.width / root.offsetWidth || 1;
  const fr = fromEl.getBoundingClientRect();
  const tr = toEl.getBoundingClientRect();
  const x0 = (fr.left + fr.width / 2 - rr.left) / k;
  const y0 = (fr.top + fr.height / 2 - rr.top) / k;
  const x1 = (tr.left + tr.width / 2 - rr.left) / k;
  const y1 = (tr.top + tr.height / 2 - rr.top) / k;
  const size = fr.width / k;
  const img = document.createElement('img');
  img.src = src;
  img.alt = '';
  img.style.cssText = `position:absolute;left:0;top:0;width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;box-shadow:0 18px 40px -10px rgba(30,27,75,0.5);`;
  flight.appendChild(img);
  gsap.set(img, { xPercent: -50, yPercent: -50, x: x0, y: y0 });
  tl.to(img, {
    x: x1,
    y: y1,
    scale: tr.width / k / size,
    duration: 0.52,
    ease: 'power3.inOut',
    onComplete: () => {
      img.remove();
      onLand();
    },
  });
  return tl;
}

export function otpSuccess(root: HTMLElement, reduce: boolean) {
  const tl = gsap.timeline();
  const boxes = qa(root, '[data-otp-box]');
  if (!boxes.length) return tl;
  if (reduce) {
    gsap.set(boxes, { '--ok': 1 });
    return tl;
  }
  tl.to(boxes, { '--ok': 1, duration: 0.24, stagger: 0.055, ease: 'power2.out' }, 0);
  tl.to(boxes, { scale: 1.07, duration: 0.14, yoyo: true, repeat: 1, stagger: 0.055, ease: 'power2.out' }, 0);
  return tl;
}

export function shake(el: HTMLElement, reduce: boolean) {
  const tl = gsap.timeline();
  if (reduce) return tl;
  tl.to(el, { x: -7, duration: 0.055 })
    .to(el, { x: 7, duration: 0.055 })
    .to(el, { x: -5, duration: 0.05 })
    .to(el, { x: 4, duration: 0.05 })
    .to(el, { x: 0, duration: 0.06 });
  return tl;
}

export function takeover(root: HTMLElement, from: Mode, particles: boolean, reduce: boolean) {
  const panel = q(root, '[data-part="panel"]');
  const tl = gsap.timeline();
  if (!panel) return tl;
  const D = reduce ? 0.01 : 0.85;
  tl.to(q(root, `[data-layer="${from}"]`), { opacity: 0, y: -14, duration: 0.26, ease: 'power2.in' }, 0);
  tl.to(panel, { left: INSET, width: PANEL_FULL_W, duration: D, ease: 'power3.inOut' }, 0.04);
  postsTo(tl, root, 'done', 0.04, D);
  const card = q(root, '[data-part="card-wrap"]');
  if (card) {
    if (from === 'login') {
      tl.fromTo(card, { opacity: 0, y: 28, scale: 0.92 }, { opacity: 1, y: DONE_CARD.dy, scale: DONE_CARD.scale, duration: 0.68, ease: 'back.out(1.4)', immediateRender: false }, 0.3);
    } else {
      tl.to(card, { y: DONE_CARD.dy, scale: DONE_CARD.scale, duration: 0.72, ease: 'power3.inOut' }, 0.14);
    }
  }
  const doneLayer = q(root, '[data-layer="done"]');
  if (doneLayer) {
    tl.set(doneLayer, { opacity: 1 }, 0.28);
    const doneRows = qa(doneLayer, '[data-rise]');
    tl.fromTo(doneRows, { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.08, ease: 'power3.out', immediateRender: false }, 0.34);
  }
  const sheen = q(root, '[data-part="sheen"]');
  if (sheen && !reduce) {
    tl.fromTo(sheen, { autoAlpha: 1, backgroundPosition: '140% 0' }, { backgroundPosition: '-60% 0', duration: 0.9, ease: 'power2.inOut', onComplete: () => void gsap.set(sheen, { autoAlpha: 0 }) }, 0.78);
  }
  if (particles && !reduce) {
    const bits = qa(root, '[data-part="confetti"] > span');
    const rnd = createRandom(42);
    bits.forEach((b, i) => {
      const ang = rnd.range(-Math.PI * 0.92, -Math.PI * 0.08);
      const dist = rnd.range(120, 260);
      const tx = Math.cos(ang) * dist;
      const ty = Math.sin(ang) * dist + 70;
      tl.fromTo(
        b,
        { x: 0, y: 0, scale: 0, rotation: 0, opacity: 1 },
        { x: tx, y: ty, scale: rnd.range(0.8, 1.3), rotation: rnd.range(-260, 260), opacity: 0, duration: rnd.range(0.95, 1.45), ease: 'power3.out', immediateRender: false },
        0.6 + (i % 8) * 0.018,
      );
    });
  }
  return tl;
}
