import assert from "node:assert/strict";
import { test } from "@playwright/test";

import {
  clampPercent,
  formatDashboardDate,
  getResearchStatusMeta,
  getResearchTypeStatusMeta,
  saveStateLabel,
} from "../lib/research-view";

test("research status metadata covers every workflow status", () => {
  assert.deepEqual(getResearchStatusMeta("planned"), { label: "Planned", tone: "cobalt" });
  assert.deepEqual(getResearchStatusMeta("in_progress"), { label: "In progress", tone: "stamp" });
  assert.deepEqual(getResearchStatusMeta("completed"), { label: "Completed", tone: "leaf" });
  assert.deepEqual(getResearchStatusMeta("archived"), { label: "Archived", tone: "muted" });
  assert.deepEqual(getResearchStatusMeta("unexpected"), { label: "unexpected", tone: "muted" });
});

test("research type status metadata distinguishes available and planned", () => {
  assert.deepEqual(getResearchTypeStatusMeta("available"), {
    label: "Available now",
    tone: "leaf",
  });
  assert.deepEqual(getResearchTypeStatusMeta("planned"), {
    label: "In the roadmap",
    tone: "muted",
  });
});

test("clampPercent rounds and keeps values between 0 and 100", () => {
  assert.equal(clampPercent(-12), 0);
  assert.equal(clampPercent(0), 0);
  assert.equal(clampPercent(42.6), 43);
  assert.equal(clampPercent(100), 100);
  assert.equal(clampPercent(150), 100);
  assert.equal(clampPercent(Number.NaN), 0);
});

test("formatDashboardDate formats timestamps and preserves unusable values", () => {
  assert.equal(formatDashboardDate(""), "Not started");
  assert.match(formatDashboardDate("2026-12-18 09:30:00"), /18.*Dec.*2026/);
  assert.equal(formatDashboardDate("not-a-date"), "not-a-date");
});

test("saveStateLabel reflects save and dirty states", () => {
  assert.equal(saveStateLabel(true, true), "Saving...");
  assert.equal(saveStateLabel(false, true), "Save changes");
  assert.equal(saveStateLabel(false, false), "All changes saved");
});
