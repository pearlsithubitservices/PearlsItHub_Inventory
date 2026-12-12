const test = require("node:test");
const assert = require("node:assert/strict");
const { getDateFilter } = require("../api/controller/Analytics/analytics");

test("date-only analytics end dates include the entire selected day", () => {
  const filter = getDateFilter({ endDate: "2026-12-12" }, "createdAt");

  assert.deepEqual(filter, {
    createdAt: {
      $lte: new Date("2026-12-12T23:59:59.999Z"),
    },
  });
});

test("analytics rejects an invalid date range", () => {
  assert.throws(
    () => getDateFilter(
      { startDate: "2026-12-13", endDate: "2026-12-12" },
      "createdAt",
    ),
    { statusCode: 400, message: "startDate cannot be later than endDate." },
  );
});
