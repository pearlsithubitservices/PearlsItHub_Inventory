const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const {
  getDateFilter,
  getObjectIdFilter,
} = require("../api/controller/Analytics/analytics");

test("getDateFilter creates an inclusive Mongo date range", () => {
  const filter = getDateFilter(
    {
      startDate: "2026-12-01T00:00:00.000Z",
      endDate: "2026-12-08T23:59:59.999Z",
    },
    "createdAt",
  );

  assert.deepEqual(filter, {
    createdAt: {
      $gte: new Date("2026-12-01T00:00:00.000Z"),
      $lte: new Date("2026-12-08T23:59:59.999Z"),
    },
  });
});

test("getDateFilter rejects invalid or reversed date ranges", () => {
  assert.throws(
    () => getDateFilter({ startDate: "not-a-date" }, "createdAt"),
    { statusCode: 400, message: "startDate must be a valid date." },
  );
  assert.throws(
    () =>
      getDateFilter(
        {
          startDate: "2026-12-09T00:00:00.000Z",
          endDate: "2026-12-08T23:59:59.999Z",
        },
        "createdAt",
      ),
    { statusCode: 400, message: "startDate cannot be later than endDate." },
  );
});

test("getObjectIdFilter casts valid ids and rejects malformed ids", () => {
  const id = new mongoose.Types.ObjectId();
  assert.deepEqual(getObjectIdFilter(id.toString(), "productId"), id);
  assert.throws(
    () => getObjectIdFilter("invalid-id", "productId"),
    { statusCode: 400, message: "productId must be a valid id." },
  );
});
