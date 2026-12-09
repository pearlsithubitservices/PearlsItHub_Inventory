const test = require("node:test");
const assert = require("node:assert/strict");
const User = require("../api/models/User");
const { requireAdmin } = require("../api/middleware/admin");

test("user model accepts roles created in the database", () => {
  const user = new User({
    name: "Team Member",
    email: "member@example.com",
    password: "password123",
    role: "Stock Supervisor",
  });

  assert.equal(user.validateSync(), undefined);
  assert.equal(user.role, "Stock Supervisor");
  assert.equal(user.status, "Active");
});

test("user management middleware rejects non-administrators", () => {
  let nextCalled = false;
  const response = {
    statusCode: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  requireAdmin({ user: { role: "Viewer" } }, response, () => { nextCalled = true; });

  assert.equal(response.statusCode, 403);
  assert.equal(nextCalled, false);
});

test("user management middleware allows administrators", () => {
  let nextCalled = false;

  requireAdmin({ user: { role: "Administrator" } }, {}, () => { nextCalled = true; });

  assert.equal(nextCalled, true);
});
