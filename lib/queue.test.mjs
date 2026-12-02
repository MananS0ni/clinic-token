import { test } from "node:test";
import assert from "node:assert/strict";
import { apply, publicView, seed } from "./queue.js";

test("sample day, next, skip, recall, join, pause", () => {
  const s = seed();
  let v = publicView(s);
  assert.equal(v.current, 17);
  assert.deepEqual(v.waiting.slice(0, 3), [18, 19, 20]);
  assert.equal(v.avg, 5);
  assert.equal(v.phone, undefined);

  assert.equal(apply(s, "next"), null);
  assert.equal(publicView(s).current, 18);

  apply(s, "skip");
  v = publicView(s);
  assert.equal(v.current, 19);
  assert.ok(v.skipped.includes(18));

  apply(s, "recall", { n: 18 });
  assert.equal(publicView(s).waiting[0], 18);

  const body = { name: "Test", phone: "98250 11111" };
  assert.equal(apply(s, "join", body), null);
  assert.equal(body.n, 29);
  assert.match(apply(s, "join", { name: "X", phone: "123" }), /valid/);
  assert.equal(apply(s, "walkin", { name: "Walk In" }), null);

  apply(s, "pause");
  assert.match(apply(s, "next"), /paused/);
});
