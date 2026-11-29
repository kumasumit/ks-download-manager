import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { contentAdd, QUALITIES } from "../src/messages.ts";
import { VIDEO_MATCHES, isUnnamedPlayer, unnamedPlayerVideo, videoPageUrl } from "../src/site-rules.ts";
import { corner, mainVideo } from "../src/video-place.ts";

const file = (name: string) => readFileSync(new URL(`../${name}`, import.meta.url), "utf8");

test("each listed site's videos and embedded players give one address to send", () => {
  const yt = "https://www.youtube.com/watch?v=jNQXAC9IVRw";
  const vm = "https://player.vimeo.com/video/76979871";
  const dm = "https://www.dailymotion.com/video/x7tgad0";
  for (const [href, want] of [
    ["https://www.youtube.com/watch?v=jNQXAC9IVRw&list=PL1", yt],
    ["https://www.youtube.com/shorts/jNQXAC9IVRw", yt],
    ["https://www.youtube.com/embed/jNQXAC9IVRw?autoplay=1", yt],
    ["https://www.youtube-nocookie.com/embed/jNQXAC9IVRw", yt],
    ["https://vimeo.com/76979871", vm],
    ["https://vimeo.com/channels/staffpicks/76979871", vm],
    ["https://vimeo.com/groups/x/videos/76979871", vm],
    ["https://player.vimeo.com/video/76979871?autoplay=1", vm],
    ["https://vimeo.com/76979871/0a1b2c3d4e", `${vm}?h=0a1b2c3d4e`],
    ["https://www.dailymotion.com/video/x7tgad0", dm],
    ["https://geo.dailymotion.com/player/abc.html?video=x7tgad0", dm],
    ["https://embed.ted.com/talks/some_talk", "https://www.ted.com/talks/some_talk"],
    ["https://archive.org/embed/BigBuckBunny_124", "https://archive.org/details/BigBuckBunny_124"],
    ["https://www.twitch.tv/videos/6528877", "https://www.twitch.tv/videos/6528877"],
    ["https://player.twitch.tv/?video=v6528877&parent=a.example", "https://www.twitch.tv/videos/6528877"],
    ["https://www.twitch.tv/someone/clip/Nice-Clip_1", "https://clips.twitch.tv/Nice-Clip_1"],
    ["https://clips.twitch.tv/embed?clip=Nice-Clip_1", "https://clips.twitch.tv/Nice-Clip_1"],
  ]) {
    assert.equal(videoPageUrl(href), want, href);
  }
});

test("Dailymotion's unnamed player frame takes the video only from a Dailymotion video page", () => {
  const frame = "https://geo.dailymotion.com/player/xtv3w.html?";
  assert.equal(isUnnamedPlayer(frame), true);
  assert.equal(isUnnamedPlayer("https://geo.dailymotion.com/player.html?video=x7tgad0"), false);
  assert.equal(isUnnamedPlayer("https://example.com/player.html"), false);
  assert.equal(unnamedPlayerVideo("https://www.dailymotion.com/video/x7tgad0"), "https://www.dailymotion.com/video/x7tgad0");
  assert.equal(unnamedPlayerVideo("https://www.youtube.com/watch?v=jNQXAC9IVRw"), null);
  assert.equal(unnamedPlayerVideo("https://news.example/article"), null);
});

test("other sites, other pages and live or list players get no button", () => {
  for (const href of [
    "https://www.netflix.com/watch/80100172",
    "https://www.primevideo.com/detail/x",
    "https://example.com/watch?v=jNQXAC9IVRw",
    "https://vimeo.com.evil.example/76979871",
    "http://vimeo.com/76979871",
    "https://www.youtube.com/",
    "https://www.youtube.com/embed/videoseries?list=PL1",
    "https://www.youtube.com/embed/live_stream?channel=x",
    "https://vimeo.com/features",
    "https://www.dailymotion.com/",
    "https://www.ted.com/talks",
    "https://archive.org/search?query=x",
    "https://www.twitch.tv/someone",
    "not a url",
  ]) {
    assert.equal(videoPageUrl(href), null, href);
  }
});

test("the manifest runs the button on exactly the listed pages, in embedded players too, with no new permission", () => {
  const manifest = JSON.parse(file("manifest.json"));
  const entry = manifest.content_scripts.find((c: { js: string[] }) => c.js.includes("video.js"));
  assert.deepEqual(entry.matches, VIDEO_MATCHES);
  assert.equal(entry.all_frames, true);
  assert.deepEqual(manifest.permissions, ["nativeMessaging", "scripting", "storage", "activeTab", "contextMenus", "downloads", "cookies"]);
  assert.deepEqual(manifest.host_permissions, ["https://*/*", "http://*/*"]);
});

test("a content script can send only a video or an image, and only a listed quality", () => {
  const url = "https://www.youtube.com/watch?v=jNQXAC9IVRw";
  assert.deepEqual(contentAdd({ kind: "video", url }), { type: "add", v: 1, kind: "video", url });
  for (const quality of QUALITIES) assert.deepEqual(contentAdd({ kind: "video", url, quality }), { type: "add", v: 1, kind: "video", url, quality });
  assert.equal(contentAdd({ kind: "file", url }), null);
  assert.equal(contentAdd({ kind: "video", url: "file:///etc/passwd" }), null);
  assert.equal(contentAdd({ kind: "video", url, quality: "bestvideo" }), null);
  assert.equal(contentAdd({ kind: "image", url, quality: "audio" }), null);
});

test("a web page cannot press the button or message the extension", () => {
  assert.equal(JSON.parse(file("manifest.json")).externally_connectable, undefined);
  assert.match(file("src/background.ts"), /sender\.id !== chrome\.runtime\.id\) return/);
  const script = file("src/video.ts");
  assert.match(script, /attachShadow\(\{ mode: "closed" \}\)/);
  assert.equal(script.match(/addEventListener\("click", \(e\) => \{\n\s+if \(!e\.isTrusted/g)?.length, 2, "both the button and the choices");
  assert.doesNotMatch(script, /setInterval/, "no polling");
});

test("the button goes on the largest video in view, at its top-right corner", () => {
  const view = { width: 1000, height: 700 };
  const big = { left: 20, top: 60, width: 640, height: 360 };
  const preview = { left: 700, top: 60, width: 168, height: 94 };
  const below = { left: 20, top: 900, width: 900, height: 500 };
  assert.equal(mainVideo([preview, big, below], view), 1);
  assert.equal(mainVideo([preview, below], view), -1);
  const size = { width: 130, height: 31 };
  assert.deepEqual(corner(big, size, view), { left: 518, top: 72 });
  assert.deepEqual(corner({ left: -50, top: -300, width: 1200, height: 800 }, size, view), { left: 870, top: 0 });
});
