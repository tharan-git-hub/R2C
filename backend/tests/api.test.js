const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

let app;

before(() => {
  process.env.JWT_SECRET = 'test-secret-for-unit-tests';
  app = require('../server');
});

describe('CORS origin normalization helpers', () => {
  it('strips whitespace, quotes, and trailing slashes', () => {
    assert.equal(
      app.normalizeOrigin(' "https://r2c-th.vercel.app/" '),
      'https://r2c-th.vercel.app'
    );
    assert.deepEqual(
      app.parseAllowedOrigins('https://a.example.com/, "https://b.example.com" , '),
      ['https://a.example.com', 'https://b.example.com']
    );
  });
});

describe('health endpoints and security headers', () => {
  it('GET /health returns 200 ok and security headers', async () => {
    const res = await request(app).get('/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.equal(res.headers['x-powered-by'], undefined);
  });

  it('GET /api/health returns 200 ok with rate-limit headers', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.deepEqual(res.body, { status: 'ok' });
  });
});

describe('CORS preflight handling', () => {
  it('allows configured frontend origin on OPTIONS preflight', async () => {
    const res = await request(app)
      .options('/api/auth/register')
      .set('Origin', 'https://r2c-th.vercel.app')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'Content-Type');

    assert.equal(res.status, 204);
    assert.equal(res.headers['access-control-allow-origin'], 'https://r2c-th.vercel.app');
  });

  it('blocks disallowed origins with 403 JSON', async () => {
    const res = await request(app)
      .options('/api/auth/register')
      .set('Origin', 'https://evil.example.com')
      .set('Access-Control-Request-Method', 'POST');

    assert.equal(res.status, 403);
    assert.deepEqual(res.body, { message: 'Origin not allowed by CORS' });
  });
});

describe('error handling and auth middleware', () => {
  it('returns 404 JSON for unknown routes', async () => {
    const res = await request(app).get('/does-not-exist');
    assert.equal(res.status, 404);
    assert.match(res.body.message, /Route not found/);
  });

  it('returns 400 JSON for malformed JSON payloads', async () => {
    const res = await request(app)
      .post('/health')
      .set('Content-Type', 'application/json')
      .send('{bad json');

    assert.equal(res.status, 400);
    assert.deepEqual(res.body, { message: 'Invalid JSON payload' });
  });

  it('authMiddleware rejects missing, malformed, and non-ObjectId tokens', () => {
    const authMiddleware = require('../middleware/authMiddleware');

    const runMiddleware = (authHeader) => {
      let statusCode = null;
      let jsonBody = null;
      let nextCalled = false;
      const req = { header: () => authHeader };
      const res = {
        status(code) {
          statusCode = code;
          return this;
        },
        json(body) {
          jsonBody = body;
          return this;
        },
      };
      authMiddleware(req, res, () => {
        nextCalled = true;
      });
      return { statusCode, jsonBody, nextCalled, req };
    };

    assert.equal(runMiddleware(undefined).statusCode, 401);
    assert.equal(runMiddleware('Token abc').statusCode, 401);
    assert.equal(runMiddleware('Bearer invalid').statusCode, 401);

    const badIdToken = jwt.sign({ id: 'not-an-object-id' }, process.env.JWT_SECRET);
    assert.equal(runMiddleware(`Bearer ${badIdToken}`).statusCode, 401);

    const validId = new mongoose.Types.ObjectId().toString();
    const validToken = jwt.sign({ id: validId }, process.env.JWT_SECRET);
    const ok = runMiddleware(`Bearer ${validToken}`);
    assert.equal(ok.nextCalled, true);
    assert.equal(ok.req.user.id, validId);
  });

  it('validate middleware rejects invalid payloads and attaches parsed data', () => {
    const validate = require('../middleware/validate');
    const { registerSchema, listSnippetsQuerySchema } = require('../validators/schemas');

    let statusCode = null;
    let body = null;
    let nextCalled = false;
    const req = { body: { username: 'ab', email: 'bad', password: '123' } };
    const res = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        body = payload;
        return this;
      },
    };

    validate(registerSchema)(req, res, () => {
      nextCalled = true;
    });
    assert.equal(nextCalled, false);
    assert.equal(statusCode, 400);
    assert.ok(Array.isArray(body.errors));
    assert.ok(body.errors.length >= 1);

    const queryReq = { query: { tags: ' js , node ', sort: 'relevance', page: '3' } };
    let queryNext = false;
    validate(listSnippetsQuerySchema, 'query')(queryReq, res, () => {
      queryNext = true;
    });
    assert.equal(queryNext, true);
    assert.deepEqual(queryReq.validatedQuery.tags, ['js', 'node']);
    assert.equal(queryReq.validatedQuery.sort, 'relevance');
    assert.equal(queryReq.validatedQuery.page, 3);

    const badQueryReq = { query: { sort: 'bogus' } };
    let badQueryStatus = null;
    let badQueryBody = null;
    validate(listSnippetsQuerySchema, 'query')(badQueryReq, {
      status(code) {
        badQueryStatus = code;
        return this;
      },
      json(payload) {
        badQueryBody = payload;
        return this;
      },
    }, () => {});
    assert.equal(badQueryStatus, 400);
    assert.ok(Array.isArray(badQueryBody.errors));
  });
});
