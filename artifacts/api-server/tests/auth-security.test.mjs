import { before, after, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { createAuthRouter } from '../src/auth/router.ts';
import { hashPassword, verifyPassword } from '../src/auth/password.ts';
import { createSessionToken, getSessionCookieOptions, hashSessionToken, SESSION_COOKIE_NAME } from '../src/auth/session.ts';
import { isAllowedRequestOrigin, originGuard } from '../src/middleware/origin.ts';
import { createRateLimiter } from '../src/middleware/rate-limit.ts';
import { createOrdersRouter } from '../src/routes/orders.ts';
import { createAdminRouter } from '../src/routes/admin.ts';

const allowedOrigin = 'http://allowed.test';
const customerA = { id: 'customer-a', name: 'Customer A', email: 'a@example.test', phone: null, role: 'customer', isActive: true, dob: null, gender: null };
const customerB = { ...customerA, id: 'customer-b', name: 'Customer B', email: 'b@example.test' };
const admin = { ...customerA, id: 'admin-1', name: 'Admin', email: 'admin@example.test', role: 'admin' };

function makeResponse() {
  const values = new Map();
  const res = {
    statusCode: 200,
    body: undefined,
    status(code) { this.statusCode = code; return this; },
    json(value) { this.body = value; return this; },
    end() { return this; },
    setHeader(name, value) { values.set(name.toLowerCase(), String(value)); },
    cookie(name, value, options) {
      values.set('set-cookie', `${name}=${value}; Path=${options.path}; HttpOnly${options.secure ? '; Secure' : ''}; SameSite=${options.sameSite}`);
    },
    clearCookie(name, options) { values.set('set-cookie', `${name}=; Path=${options.path}; HttpOnly; Max-Age=0`); },
    headers: { get(name) { return values.get(name.toLowerCase()) ?? null; } },
    get headersMap() { return values; },
  };
  return res;
}

function makeRequest({ method = 'GET', body, cookie, origin = allowedOrigin, path = '/' } = {}) {
  const cookies = {};
  if (cookie) {
    const pair = cookie.split(';', 1)[0];
    const separator = pair.indexOf('=');
    if (separator >= 0) cookies[pair.slice(0, separator)] = pair.slice(separator + 1);
  }
  const headers = {};
  if (origin) headers.origin = origin;
  return {
    method, body, cookies, path, baseUrl: '/api', ip: '127.0.0.1', socket: { remoteAddress: '127.0.0.1' },
    get(name) { return headers[name.toLowerCase()]; },
  };
}

async function callRouter(router, path, method, options = {}) {
  const request = makeRequest({ ...options, path, method });
  const response = makeResponse();
  const layer = router.stack.find(item => item.route?.path === path && item.route.methods[method.toLowerCase()]);
  assert.ok(layer, `route ${method} ${path} should exist`);
  for (const routeLayer of layer.route.stack) {
    let calledNext = false;
    await new Promise((resolve, reject) => {
      const next = error => {
        if (error) { reject(error); return; }
        calledNext = true;
        resolve();
      };
      try {
        const result = routeLayer.handle(request, response, next);
        if (result && typeof result.then === 'function') result.then(() => { if (!calledNext) resolve(); }, reject);
        else if (!calledNext) resolve();
      } catch (error) { reject(error); }
    });
    if (!calledNext) break;
  }
  return response;
}

function cookieValue(response) {
  const cookie = response.headers.get('set-cookie');
  assert.ok(cookie, 'expected a session cookie');
  assert.match(cookie, new RegExp(`${SESSION_COOKIE_NAME}=`));
  assert.match(cookie, /httponly/i);
  return cookie.split(';', 1)[0];
}

function customerView(user) {
  if (!user) return null;
  const { passwordHash: _passwordHash, ...safe } = user;
  return safe;
}

function makeAuthRepository(initialUser = null) {
  let currentUser = initialUser;
  const sessions = new Map();
  return {
    sessionCount: () => sessions.size,
    sessionHashes: () => [...sessions.keys()],
    currentUser: () => currentUser,
    seedSession: (tokenHash, user, expiresAt) => sessions.set(tokenHash, { user: customerView(user), expiresAt }),
    async findUserByEmail(email) { return currentUser?.email === email ? currentUser : null; },
    async createCustomerWithSession(input) {
      if (currentUser?.email === input.email) throw new Error('duplicate');
      currentUser = { id: 'created-customer', name: input.name, email: input.email, phone: input.phone, passwordHash: input.passwordHash, role: 'customer', isActive: true, dob: null, gender: null };
      sessions.set(input.session.tokenHash, { user: customerView(currentUser), expiresAt: input.session.expiresAt });
      return currentUser;
    },
    async createSession(session, replaceTokenHash) {
      if (replaceTokenHash) sessions.delete(replaceTokenHash);
      sessions.set(session.tokenHash, { user: customerView(currentUser), expiresAt: session.expiresAt });
    },
    async resolveSession(tokenHash, now) {
      const session = sessions.get(tokenHash);
      return session && session.expiresAt > now ? session.user : null;
    },
    async deleteSession(tokenHash) { sessions.delete(tokenHash); },
    async updateProfile(userId, values) {
      if (!currentUser || currentUser.id !== userId) return null;
      currentUser = { ...currentUser, ...values };
      return customerView(currentUser);
    },
    async changePasswordAndRotateSession(input) {
      currentUser = { ...currentUser, passwordHash: input.passwordHash };
      sessions.clear();
      sessions.set(input.session.tokenHash, { user: customerView(currentUser), expiresAt: input.session.expiresAt });
    },
    async listUsers() { return [customerView(currentUser)].filter(Boolean); },
  };
}

describe('Phase 2 auth and request security', () => {
  it('hashes passwords with per-password salts and verifies the correct password', async () => {
    const first = await hashPassword('a strong password phrase');
    const second = await hashPassword('a strong password phrase');
    assert.notEqual(first, second);
    assert.equal(await verifyPassword('a strong password phrase', first), true);
    assert.equal(await verifyPassword('wrong password phrase', first), false);
    assert.equal(await verifyPassword('a strong password phrase', 'invalid'), false);
  });

  it('creates customer accounts and never returns the password hash or session token', async () => {
    const repository = makeAuthRepository();
    const router = createAuthRouter(repository);
    const response = await callRouter(router, '/auth/signup', 'POST', { body: { name: 'New Customer', email: 'new@example.test', phone: '9876543210', password: 'correct horse battery staple', role: 'admin' } });
    assert.equal(response.statusCode, 201);
    assert.equal(response.body.user.role, 'customer');
    assert.equal('passwordHash' in response.body.user, false);
    assert.equal('password' in response.body.user, false);
    assert.equal(JSON.stringify(response.body).includes(SESSION_COOKIE_NAME), false);
    assert.equal(repository.sessionCount(), 1);
    assert.match(repository.sessionHashes()[0], /^[a-f0-9]{64}$/);
    cookieValue(response);
  });

  it('keeps duplicate signup failures generic', async () => {
    const existing = { id: 'existing', name: 'Existing', email: 'same@example.test', phone: null, passwordHash: await hashPassword('a password phrase long enough'), role: 'customer', isActive: true, dob: null, gender: null };
    const response = await callRouter(createAuthRouter(makeAuthRepository(existing)), '/auth/signup', 'POST', { body: { name: 'Other Person', email: existing.email, phone: '9876543210', password: 'another password phrase' } });
    assert.equal(response.statusCode, 400);
    assert.equal(JSON.stringify(response.body).includes(existing.email), false);
    assert.match(response.body.error, /Unable to create an account/);
  });

  it('handles valid and invalid login and rotates the existing session', async () => {
    const user = { id: 'login-user', name: 'Login User', email: 'login@example.test', phone: null, passwordHash: await hashPassword('correct password phrase'), role: 'customer', isActive: true, dob: null, gender: null };
    const repository = makeAuthRepository(user);
    const router = createAuthRouter(repository);
    const invalid = await callRouter(router, '/auth/login', 'POST', { body: { email: user.email, password: 'incorrect password' } });
    assert.equal(invalid.statusCode, 401);
    assert.match(invalid.body.error, /Email or password is incorrect/);
    const first = await callRouter(router, '/auth/login', 'POST', { body: { email: user.email, password: 'correct password phrase' } });
    const firstCookie = cookieValue(first);
    const second = await callRouter(router, '/auth/login', 'POST', { cookie: firstCookie, body: { email: user.email, password: 'correct password phrase' } });
    assert.notEqual(firstCookie, cookieValue(second));
    assert.equal(repository.sessionCount(), 1);
  });

  it('authenticates /me, rejects expired sessions, and invalidates logout sessions', async () => {
    const repository = makeAuthRepository({ ...customerA, passwordHash: await hashPassword('current password phrase') });
    const router = createAuthRouter(repository);
    assert.equal((await callRouter(router, '/auth/me', 'GET')).statusCode, 401);
    const login = await callRouter(router, '/auth/login', 'POST', { body: { email: customerA.email, password: 'current password phrase' } });
    const cookie = cookieValue(login);
    const authenticated = await callRouter(router, '/auth/me', 'GET', { cookie });
    assert.equal(authenticated.statusCode, 200);
    assert.equal(authenticated.body.user.id, customerA.id);
    const expiredToken = createSessionToken();
    repository.seedSession(hashSessionToken(expiredToken), customerA, new Date(Date.now() - 1));
    assert.equal((await callRouter(router, '/auth/me', 'GET', { cookie: `${SESSION_COOKIE_NAME}=${expiredToken}` })).statusCode, 401);
    assert.equal((await callRouter(router, '/auth/logout', 'POST', { cookie })).statusCode, 204);
    assert.equal((await callRouter(router, '/auth/me', 'GET', { cookie })).statusCode, 401);
  });

  it('changes passwords and revokes previous sessions', async () => {
    const repository = makeAuthRepository({ ...customerA, passwordHash: await hashPassword('old password phrase') });
    const router = createAuthRouter(repository);
    const login = await callRouter(router, '/auth/login', 'POST', { body: { email: customerA.email, password: 'old password phrase' } });
    const oldCookie = cookieValue(login);
    const changed = await callRouter(router, '/auth/change-password', 'POST', { cookie: oldCookie, body: { currentPassword: 'old password phrase', newPassword: 'new password phrase long' } });
    assert.equal(changed.statusCode, 204);
    const newCookie = cookieValue(changed);
    assert.equal((await callRouter(router, '/auth/me', 'GET', { cookie: oldCookie })).statusCode, 401);
    assert.equal((await callRouter(router, '/auth/me', 'GET', { cookie: newCookie })).statusCode, 200);
    assert.equal(await verifyPassword('new password phrase long', repository.currentUser().passwordHash), true);
  });

  it('rejects missing or disallowed origins on unsafe requests', () => {
    const mockRequest = (method, headers = {}) => ({ method, get: name => headers[name.toLowerCase()] });
    assert.equal(isAllowedRequestOrigin(mockRequest('POST'), [allowedOrigin]), false);
    assert.equal(isAllowedRequestOrigin(mockRequest('PATCH', { origin: 'https://evil.test' }), [allowedOrigin]), false);
    assert.equal(isAllowedRequestOrigin(mockRequest('DELETE', { referer: `${allowedOrigin}/account` }), [allowedOrigin]), true);
    assert.equal(isAllowedRequestOrigin(mockRequest('GET'), [allowedOrigin]), true);
    const response = makeResponse();
    let advanced = false;
    originGuard([allowedOrigin])(mockRequest('POST', { origin: 'https://evil.test' }), response, () => { advanced = true; });
    assert.equal(response.statusCode, 403);
    assert.equal(advanced, false);
  });

  it('uses secure, HTTP-only cross-site cookies in production', () => {
    const previousNodeEnv = process.env.NODE_ENV;
    const previousSameSite = process.env.SESSION_COOKIE_SAME_SITE;
    process.env.NODE_ENV = 'production';
    process.env.SESSION_COOKIE_SAME_SITE = 'none';
    const options = getSessionCookieOptions();
    assert.equal(options.httpOnly, true);
    assert.equal(options.secure, true);
    assert.equal(options.sameSite, 'none');
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = previousNodeEnv;
    if (previousSameSite === undefined) delete process.env.SESSION_COOKIE_SAME_SITE; else process.env.SESSION_COOKIE_SAME_SITE = previousSameSite;
  });

  it('rate-limits repeated requests from the same address', () => {
    const limiter = createRateLimiter({ windowMs: 60_000, max: 2 });
    const req = makeRequest({ method: 'POST', path: '/auth/login' });
    const first = makeResponse(); const second = makeResponse(); const third = makeResponse();
    limiter(req, first, () => {}); limiter(req, second, () => {}); limiter(req, third, () => {});
    assert.equal(first.statusCode, 200);
    assert.equal(second.statusCode, 200);
    assert.equal(third.statusCode, 429);
    assert.ok(third.headers.get('retry-after'));
  });
});

describe('Phase 2 RBAC and order isolation', () => {
  let orderCalls;
  let orderRouter;
  let adminRouter;
  before(() => {
    orderCalls = [];
    const tokens = new Map([
      [hashSessionToken('customer-token-000000000000000000000000000000'), customerA],
      [hashSessionToken('customer-b-token-00000000000000000000000000'), customerB],
      [hashSessionToken('admin-token-0000000000000000000000000000000'), admin],
    ]);
    const sessionRepository = { async resolveSession(tokenHash) { return tokens.get(tokenHash) || null; }, async listUsers() { return [customerA, customerB, admin]; } };
    const orderRepository = {
      async getMyOrders(userId) { orderCalls.push(userId); return [{ id: `order-for-${userId}`, userId }]; },
      async getAdminOrders() { return [{ id: 'admin-order' }]; },
      async getAdminOverview() { return { totalOrders: 1, pendingOrders: 1, deliveredOrders: 0, totalRevenuePaise: 100, customerCount: 2, recentOrders: [] }; },
      async updateOrderStatus(id, status) { return { id, currentStep: status }; },
    };
    orderRouter = createOrdersRouter(orderRepository, sessionRepository);
    adminRouter = createAdminRouter(orderRepository, sessionRepository);
  });

  it('returns 401/403 and permits admin access only', async () => {
    assert.equal((await callRouter(adminRouter, '/admin/overview', 'GET')).statusCode, 401);
    const customer = await callRouter(adminRouter, '/admin/overview', 'GET', { cookie: `${SESSION_COOKIE_NAME}=customer-token-000000000000000000000000000000` });
    assert.equal(customer.statusCode, 403);
    const adminResponse = await callRouter(adminRouter, '/admin/overview', 'GET', { cookie: `${SESSION_COOKIE_NAME}=admin-token-0000000000000000000000000000000` });
    assert.equal(adminResponse.statusCode, 200);
  });

  it('scopes every customer orders query to the authenticated user ID', async () => {
    orderCalls.length = 0;
    const first = await callRouter(orderRouter, '/orders/mine', 'GET', { cookie: `${SESSION_COOKIE_NAME}=customer-token-000000000000000000000000000000` });
    const second = await callRouter(orderRouter, '/orders/mine', 'GET', { cookie: `${SESSION_COOKIE_NAME}=customer-b-token-00000000000000000000000000` });
    assert.deepEqual(orderCalls, [customerA.id, customerB.id]);
    assert.deepEqual(first.body.orders.map(order => order.userId), [customerA.id]);
    assert.deepEqual(second.body.orders.map(order => order.userId), [customerB.id]);
  });
});
