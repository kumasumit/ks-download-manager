import assert from "node:assert/strict";
import { test } from "node:test";
import { BEST, heightLabel, startingQuality } from "../../src/features/downloads/quality.ts";

test("heights are labelled, 2160 as 4K", () => {
  assert.deepEqual([2160, 1440, 1080, 360].map(heightLabel), ["4K (2160p)", "1440p", "1080p", "360p"]);
});

test("the menu starts at the asked height only when the video offers it", () => {
  const offered = [{ height: 1080, size: 9 }, { height: 720, size: null }];
  assert.equal(startingQuality(720, offered), 720);
  assert.equal(startingQuality(null, offered), BEST);
  assert.equal(startingQuality(480, offered), BEST);
});
