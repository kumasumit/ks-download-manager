import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (p: string) => readFileSync(new URL(p, import.meta.url), "utf8");

// issue: DM-011
test("Check for updates is in Settings and in the app menu on macOS and Windows", () => {
  const settings = read("../../src/features/settings/SettingsDialog.tsx");
  assert.match(settings, /common\.appUpdate\.checkButton/);
  const labels = read("../../src/features/menu/appMenu.ts");
  assert.match(labels, /checkUpdates: .*common\.appUpdate\.checkButton/);
  for (const os of ["mac", "windows"]) {
    assert.match(read(`../../../desktop/${os}/src/menu.rs`), /"checkUpdates"/, os);
  }
  assert.match(read("../../src/App.tsx"), /case "checkUpdates":/);
});
