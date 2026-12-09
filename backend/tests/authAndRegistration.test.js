import test from 'node:test';
import assert from 'node:assert/strict';

process.env.JWT_SECRET = 'test-secret-key';

import { authenticate, requireRole, signToken } from '../src/middleware/auth.js';
import Event from '../src/models/Event.js';
import Registration from '../src/models/Registration.js';
import Activity from '../src/models/Activity.js';
import { registerForEvent, validateRegistrationResponses } from '../src/controllers/publicController.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('JWT auth middleware verifies tokens and enforces roles', () => {
  const token = signToken({ id: 'org-1', role: 'organization' });

  // Missing Authorization header -> 401
  const missingRes = createMockRes();
  let nextCalled = false;
  authenticate({ headers: {} }, missingRes, () => {
    nextCalled = true;
  });
  assert.equal(missingRes.statusCode, 401);
  assert.equal(nextCalled, false);

  // Valid token -> populates req.user
  const req = { headers: { authorization: `Bearer ${token}` } };
  const validRes = createMockRes();
  authenticate(req, validRes, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.equal(req.user.role, 'organization');

  // Wrong role -> 403
  const forbiddenRes = createMockRes();
  let adminNext = false;
  requireRole('admin')(req, forbiddenRes, () => {
    adminNext = true;
  });
  assert.equal(forbiddenRes.statusCode, 403);
  assert.equal(adminNext, false);
});

test('registerForEvent rejects sold-out tickets and books available seats cleanly', async (t) => {
  const origFindById = Event.findById;
  const origRegCreate = Registration.create;
  const origActCreate = Activity.create;

  t.after(() => {
    Event.findById = origFindById;
    Registration.create = origRegCreate;
    Activity.create = origActCreate;
  });

  // Sold-out case -> 409
  Event.findById = async () => ({
    _id: 'evt-1',
    name: 'AI Summit',
    status: 'published',
    registrationClosed: false,
    tickets: [{ id: 'tkt-vip', name: 'VIP', quantity: 10, registered: 10 }],
  });

  const soldOutRes = createMockRes();
  await registerForEvent(
    { params: { id: 'evt-1' }, body: { ticketId: 'tkt-vip', responses: { 'Full Name': 'Riya' } } },
    soldOutRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(soldOutRes.statusCode, 409);

  // Available seat case -> 201 and increments ticket.registered
  let saved = false;
  const mockEvent = {
    _id: 'evt-1',
    orgId: 'org-1',
    name: 'AI Summit',
    status: 'published',
    registrationClosed: false,
    tickets: [{ id: 'tkt-gen', name: 'General', quantity: 50, registered: 4 }],
    async save() {
      saved = true;
      return this;
    },
  };

  Event.findById = async () => mockEvent;
  Registration.create = async (doc) => ({ id: 'reg-db-1', ...doc });
  Activity.create = async (doc) => doc;

  const successRes = createMockRes();
  await registerForEvent(
    {
      params: { id: 'evt-1' },
      body: {
        ticketId: 'tkt-gen',
        responses: {
          'Full Name': 'Riya Sharma',
          Email: 'riya@example.com',
          Phone: '9999999999',
        },
      },
    },
    successRes,
    (err) => {
      throw err;
    }
  );

  assert.equal(successRes.statusCode, 201);
  assert.equal(saved, true);
  assert.equal(mockEvent.tickets[0].registered, 5);
  assert.match(successRes.body.registration.registrationId, /^EP-\d{4}-\d{6}$/);
  assert.equal(successRes.body.registration.ticketCategory, 'General');
  assert.equal(successRes.body.emailStatus.sent, true);
});

test('validateRegistrationResponses enforces phone format and custom length/range rules', () => {
  const fields = [
    { type: 'phone', label: 'Phone', required: true },
    { type: 'text', label: 'Bio', required: false, minLength: 5, maxLength: 20 },
    { type: 'number', label: 'Experience', required: false, min: 1, max: 30 },
  ];

  assert.match(validateRegistrationResponses(fields, { Phone: 'abc' }), /valid phone/i);
  assert.match(validateRegistrationResponses(fields, { Phone: '+1 555 010 2000', Bio: 'hi' }), /at least 5/i);
  assert.match(validateRegistrationResponses(fields, { Phone: '+1 555 010 2000', Experience: '40' }), /at most 30/i);
  assert.equal(
    validateRegistrationResponses(fields, { Phone: '+1 555 010 2000', Bio: 'Engineer', Experience: '4' }),
    null
  );
});

test('registerForEvent stops registrations when ticket endDate passes or maxRegistrations is reached', async (t) => {
  const origFindById = Event.findById;
  t.after(() => {
    Event.findById = origFindById;
  });

  // Expired endDate -> 400
  Event.findById = async () => ({
    _id: 'evt-exp',
    name: 'Past Window',
    status: 'published',
    registrationClosed: false,
    tickets: [{ id: 't1', name: 'General', quantity: 50, registered: 5, endDate: '2020-01-01' }],
  });
  const expiredRes = createMockRes();
  await registerForEvent(
    { params: { id: 'evt-exp' }, body: { ticketId: 't1', responses: { 'Full Name': 'Riya' } } },
    expiredRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(expiredRes.statusCode, 400);

  // Max event registrations reached -> 409
  Event.findById = async () => ({
    _id: 'evt-cap',
    name: 'Capped Event',
    status: 'published',
    registrationClosed: false,
    maxRegistrations: 10,
    tickets: [
      { id: 't1', name: 'General', quantity: 20, registered: 6 },
      { id: 't2', name: 'VIP', quantity: 20, registered: 4 },
    ],
  });
  const capRes = createMockRes();
  await registerForEvent(
    { params: { id: 'evt-cap' }, body: { ticketId: 't1', responses: { 'Full Name': 'Riya' } } },
    capRes,
    (err) => {
      throw err;
    }
  );
  assert.equal(capRes.statusCode, 409);
});
