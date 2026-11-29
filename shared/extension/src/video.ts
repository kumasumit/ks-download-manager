// The video button on free streaming sites (specs/plan-video-button.md): on the playing
// video's top-right corner, also in full screen. One click opens the list of qualities; a
// choice sends the page's address to the app. It lives in a closed shadow root, reacts only
// to the user's own clicks, and does nothing between events: no polling.

import { QUALITIES, type Quality, type Reply, replyText } from "./messages";
import { isUnnamedPlayer, videoPageUrl } from "./site-rules";
import { corner, mainVideo } from "./video-place";

const TAG = "ks-video-button";
/** Without movement the button goes after this long. */
const IDLE_MS = 3000;

const STYLE = `
  :host { all: initial; position: fixed; z-index: 2147483647; display: flex; flex-direction: column; align-items: flex-end; gap: 4px;
    font: 600 13px/1 system-ui, -apple-system, "Segoe UI", sans-serif; }
  :host(:not(:popover-open)) { display: none; }
  button { font: inherit; color: #fff; border: 0; cursor: pointer; }
  .main { background: #1d4ed8; border-radius: 999px; padding: 8px 14px; box-shadow: 0 2px 8px rgb(0 0 0 / .35);
    display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
  .main:hover { background: #1e40af; }
  .main[data-state="busy"] { opacity: .8; cursor: progress; }
  .main[data-state="error"] { background: #b91c1c; }
  [role="menu"] { display: flex; flex-direction: column; min-width: 160px; padding: 4px; border-radius: 10px;
    background: #111827; box-shadow: 0 4px 16px rgb(0 0 0 / .45); }
  [role="menu"][hidden] { display: none; }
  [role="menuitem"] { background: none; border-radius: 6px; padding: 8px 10px; text-align: start; white-space: nowrap; }
  [role="menuitem"]:hover, [role="menuitem"]:focus-visible { background: #1d4ed8; }
  button:focus-visible { outline: 3px solid #93c5fd; outline-offset: 1px; }
  @media (prefers-reduced-motion: no-preference) { .main { transition: background .12s; } }
`;

/** The download arrow, built element by element: some pages forbid setting markup. */
function arrow(): SVGElement {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  const path = document.createElementNS(ns, "path");
  const attrs = { width: "14", height: "14", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", "stroke-width": "2.5", "stroke-linecap": "round", "stroke-linejoin": "round", "aria-hidden": "true" };
  for (const [k, v] of Object.entries(attrs)) svg.setAttribute(k, v);
  path.setAttribute("d", "M12 4v12M6 11l6 6 6-6M5 20h14");
  svg.append(path);
  return svg;
}

function start() {
  // A copy left by an earlier load of the extension is removed; it notices and stops.
  for (const old of document.querySelectorAll(`${TAG}, ks-download-button`)) old.remove();

  // Read at the start: after the extension is reloaded, this copy can no longer ask.
  const text = (key: string) => chrome.i18n.getMessage(key);
  const label = text("videoDownload");
  const sending = text("sending");
  const reload = text("err_reload");

  const host = document.createElement(TAG);
  host.setAttribute("popover", "manual"); // the top layer: drawn over a full-screen video too
  const root = host.attachShadow({ mode: "closed" });
  const style = document.createElement("style");
  style.textContent = STYLE;
  const main = document.createElement("button");
  main.type = "button";
  main.className = "main";
  main.setAttribute("aria-haspopup", "menu");
  const menu = document.createElement("div");
  menu.setAttribute("role", "menu");
  menu.hidden = true;
  const say = (words: string) => {
    main.replaceChildren(arrow(), document.createTextNode(words));
  };
  say(label);
  root.append(style, main, menu);
  document.documentElement.append(host);

  let enabled = false;
  let video: HTMLVideoElement | null = null;
  /** The address the open list is for: what the user saw when opening it. */
  let wanted: string | null = null;
  let over = false;
  let idle: ReturnType<typeof setTimeout> | undefined;
  let again: ReturnType<typeof setTimeout> | undefined;

  // A player frame that does not name its video asks which one the tab is showing.
  let tabVideo: string | null = null;
  const current = () => videoPageUrl(location.href) ?? tabVideo;
  function ask() {
    if (!isUnnamedPlayer(location.href)) return;
    chrome.runtime.sendMessage<{ url: string | null }>({ type: "tabVideo" }).then(
      (r) => {
        if (r.url === tabVideo) return;
        tabVideo = r.url;
        show();
      },
      () => {},
    );
  }

  const open = () => host.isConnected && host.matches(":popover-open");

  // Some players keep their video inside a component's shadow tree (the Internet Archive).
  // Such a tree is noticed when the pointer or the user's click passes through it.
  const trees = new Set<ShadowRoot>();
  const playing = (e: Event) => {
    if (!(e.target instanceof HTMLVideoElement)) return;
    ask();
    show();
  };
  function notice(e: Event) {
    for (const node of e.composedPath()) {
      if (!(node instanceof ShadowRoot) || node === root || trees.has(node)) continue;
      trees.add(node);
      node.addEventListener("playing", playing, true);
    }
  }
  const videos = () => [document, ...trees].flatMap((tree) => [...tree.querySelectorAll("video")]);

  function find(): HTMLVideoElement | null {
    const all = videos().filter((v) => v.isConnected && (v.checkVisibility?.({ visibilityProperty: true }) ?? true));
    const i = mainVideo(all.map((v) => v.getBoundingClientRect()), { width: innerWidth, height: innerHeight });
    return all[i] ?? null;
  }

  function place() {
    if (!open() || !video) return;
    const at = corner(video.getBoundingClientRect(), { width: host.offsetWidth, height: host.offsetHeight }, { width: innerWidth, height: innerHeight });
    host.style.left = `${at.left}px`;
    host.style.top = `${at.top}px`;
  }

  function hide() {
    clearTimeout(idle);
    menu.hidden = true;
    wanted = null;
    if (open()) host.hidePopover();
  }

  function rest() {
    clearTimeout(idle);
    idle = setTimeout(() => {
      // Not while it is being used.
      if (over || !menu.hidden || main.dataset.state) rest();
      else hide();
    }, IDLE_MS);
  }

  /** Shows the button on the page's video, or hides it when there is none to download. */
  function show() {
    if (!host.isConnected) return;
    video = enabled && current() ? find() : null;
    if (!video) return hide();
    if (!open()) host.showPopover();
    place();
    rest();
  }

  /** After the page changed: keep the shown button on the right video. */
  function check() {
    if (!open()) return;
    if (!current() || (wanted && wanted !== current())) return hide();
    if (!video?.isConnected || video.getBoundingClientRect().width === 0) video = find();
    if (!video) hide();
    else place();
  }

  function send(url: string, quality: Quality | undefined) {
    main.dataset.state = "busy";
    say(sending);
    const done = (r: Reply | null) => {
      main.dataset.state = r?.ok ? "done" : "error";
      say(r ? replyText(r) : reload);
      setTimeout(() => {
        delete main.dataset.state;
        say(label);
        place();
      }, r?.ok ? 2000 : 5000);
      place();
    };
    try {
      chrome.runtime.sendMessage<Reply>({ type: "send", kind: "video", url, quality }).then(done, () => done(null));
    } catch {
      done(null); // the extension was reloaded: this page has to be reloaded too
    }
  }

  const choices: [string, Quality | undefined][] = [
    [text("qualityBest"), undefined],
    ...QUALITIES.map((q): [string, Quality] => [q === "audio" ? text("qualityAudio") : q, q]),
  ];
  for (const [words, quality] of choices) {
    const item = document.createElement("button");
    item.type = "button";
    item.setAttribute("role", "menuitem");
    item.textContent = words;
    item.addEventListener("click", (e) => {
      if (!e.isTrusted || !wanted) return;
      const url = wanted;
      menu.hidden = true;
      wanted = null;
      send(url, quality);
    });
    menu.append(item);
  }
  main.addEventListener("click", (e) => {
    if (!e.isTrusted || main.dataset.state === "busy") return;
    wanted = menu.hidden ? current() : null;
    menu.hidden = wanted === null;
    place();
  });
  root.addEventListener("keydown", (e) => {
    if ((e as KeyboardEvent).key !== "Escape") return;
    menu.hidden = true;
    wanted = null;
    main.focus();
    place();
  });
  // Nothing done on the button reaches the page (a click or a key must not pause the video).
  for (const ev of ["click", "dblclick", "mousedown", "mouseup", "pointerdown", "pointerup", "keydown", "keyup"]) {
    host.addEventListener(ev, (e) => e.stopPropagation());
  }
  host.addEventListener("pointerenter", () => (over = true));
  host.addEventListener("pointerleave", () => (over = false));

  // Media events do not bubble: caught on the way down.
  document.addEventListener("playing", playing, true);
  document.addEventListener("pointerdown", notice, true);
  let moved = 0;
  document.addEventListener(
    "pointermove",
    (e) => {
      if (!enabled || e.timeStamp - moved < 150) return;
      moved = e.timeStamp;
      notice(e);
      if (open()) {
        rest();
        check();
        return;
      }
      ask();
      const v = find();
      const b = v?.getBoundingClientRect();
      if (b && e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom) show();
    },
    { capture: true, passive: true },
  );
  document.addEventListener("scroll", place, { capture: true, passive: true });
  addEventListener("resize", place);
  // Shown again, so that it is above the element that has just gone full screen.
  document.addEventListener("fullscreenchange", () => {
    if (!open()) return;
    host.hidePopover();
    host.showPopover();
    setTimeout(show, 200);
  });
  // Single-page sites change the video without a page load.
  document.addEventListener("yt-navigate-finish", () => {
    hide();
    setTimeout(show, 500);
  });
  addEventListener("popstate", check);
  // At most twice a second, however busy the page is, and nothing while the button is away.
  new MutationObserver(() => {
    if (again !== undefined || !open()) return;
    again = setTimeout(() => {
      again = undefined;
      check();
    }, 500);
  }).observe(document.documentElement, { childList: true, subtree: true });

  /** A video that was already playing when this script arrived. */
  const already = () => videos().some((v) => !v.paused) && show();
  void chrome.storage.local.get("videoButton").then(({ videoButton }) => {
    enabled = videoButton !== false;
    ask();
    already();
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local" || !changes.videoButton) return;
    enabled = changes.videoButton.newValue !== false;
    if (enabled) already();
    else hide();
  });
}

start();
