const test = require('node:test');
const assert = require('node:assert/strict');

const { normalizeUserRole, registerUser } = require('../controller/userController');
const User = require('../models/userModel');
const checkRole = require('../middleware/checkRole');

test('normalizes admin and citizen roles consistently', () => {
  assert.equal(normalizeUserRole('admin'), 'citizen');
  assert.equal(normalizeUserRole('seller'), 'citizen');
  assert.equal(normalizeUserRole('customer'), 'citizen');
  assert.equal(normalizeUserRole('CUSTOMER'), 'citizen');
  assert.equal(normalizeUserRole(undefined), 'citizen');
});

test('checkRole supports role aliases and role arrays', () => {
  const res = {
    statusCode: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json() {
      return this;
    }
  };

  let nextCalls = 0;
  checkRole(['administrator', 'customer'])(
    { user: { userRole: 'seller' } },
    res,
    () => { nextCalls += 1; }
  );
  assert.equal(nextCalls, 1);

  nextCalls = 0;
  checkRole('moderator')(
    { user: { roles: ['customer', 'volunteer'] } },
    res,
    () => { nextCalls += 1; }
  );
  assert.equal(nextCalls, 0);
  assert.equal(res.statusCode, 403);

  nextCalls = 0;
  checkRole('citizen')(
    { user: { role: 'CUSTOMER' } },
    res,
    () => { nextCalls += 1; }
  );
  assert.equal(nextCalls, 1);
});

test('registerUser succeeds even when SMTP credentials are missing', async () => {
  const originalFindOne = User.findOne;
  const originalCreate = User.create;

  User.findOne = async () => null;
  User.create = async (payload) => ({
    _id: 'new-user-id',
    userName: payload.userName,
    userEmail: payload.userEmail,
    userPhoneNumber: payload.userPhoneNumber,
    userRole: payload.userRole,
  });

  const req = {
    body: {
      userName: 'Hosted User',
      userEmail: 'hosted@example.com',
      userPhoneNumber: '1234567890',
      userPassword: 'Secret123!'
    }
  };

  const res = {
    statusCode: null,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(data) {
      this.payload = data;
      return this;
    }
  };

  try {
    await registerUser(req, res);
    assert.equal(res.statusCode, 201);
    assert.equal(res.payload.message, 'User registered successfully');
  } finally {
    User.findOne = originalFindOne;
    User.create = originalCreate;
  }
});
