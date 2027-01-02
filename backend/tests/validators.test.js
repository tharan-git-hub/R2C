const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const {
  registerSchema,
  loginSchema,
  createSnippetSchema,
  updateSnippetSchema,
  updateProfileSchema,
  objectIdParamSchema,
  listSnippetsQuerySchema,
  createShareLinkSchema,
  shareTokenParamSchema,
  revokeShareLinkParamSchema,
  isValidWebsiteUrl,
} = require('../validators/schemas');
const { buildFilterQuery, getSortSpec, formatSnippetResponse } = require('../controllers/snippetController');

describe('registerSchema', () => {
  it('accepts valid input and normalizes email and username', () => {
    const result = registerSchema.safeParse({
      username: '  alice  ',
      email: '  Alice@Example.COM ',
      password: 'Password1',
    });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, {
      username: 'alice',
      email: 'alice@example.com',
      password: 'Password1',
    });
  });

  it('rejects weak passwords and non-string fields', () => {
    assert.equal(
      registerSchema.safeParse({ username: 'alice', email: 'a@b.co', password: 'weak' }).success,
      false
    );
    assert.equal(
      registerSchema.safeParse({ username: 12345, email: 'a@b.co', password: 'Password1' }).success,
      false
    );
    assert.equal(
      registerSchema.safeParse({
        username: 'alice',
        email: { $ne: '' },
        password: 'Password1',
      }).success,
      false
    );
  });

  it('rejects malformed or overlong emails without backtracking', () => {
    assert.equal(
      registerSchema.safeParse({ username: 'alice', email: 'not-an-email', password: 'Password1' })
        .success,
      false
    );
    const overlong = `${'a'.repeat(250)}@example.com`;
    assert.equal(
      registerSchema.safeParse({ username: 'alice', email: overlong, password: 'Password1' })
        .success,
      false
    );
  });
});

describe('loginSchema', () => {
  it('normalizes email and accepts non-empty password', () => {
    const result = loginSchema.safeParse({ email: ' User@Test.IO ', password: 'secret' });
    assert.equal(result.success, true);
    assert.equal(result.data.email, 'user@test.io');
  });

  it('rejects empty or non-string passwords', () => {
    assert.equal(loginSchema.safeParse({ email: 'user@test.io', password: '' }).success, false);
    assert.equal(
      loginSchema.safeParse({ email: 'user@test.io', password: { $ne: '' } }).success,
      false
    );
  });
});

describe('snippet schemas', () => {
  it('applies defaults and trims fields on createSnippetSchema', () => {
    const result = createSnippetSchema.safeParse({
      title: '  Hello World  ',
      code: 'console.log("hi");',
      language: '  JavaScript ',
      tags: [' js ', '', 'demo'],
    });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, {
      title: 'Hello World',
      code: 'console.log("hi");',
      language: 'JavaScript',
      tags: ['js', 'demo'],
      description: '',
      isPublic: false,
    });
  });

  it('rejects falsy/empty updates on updateSnippetSchema', () => {
    assert.equal(updateSnippetSchema.safeParse({ title: '' }).success, false);
    assert.equal(updateSnippetSchema.safeParse({ code: '   ' }).success, false);
    assert.equal(updateSnippetSchema.safeParse({ language: '' }).success, false);
    assert.equal(updateSnippetSchema.safeParse({ tags: [123] }).success, false);
    assert.equal(updateSnippetSchema.safeParse({ isPublic: 'true' }).success, false);
  });

  it('allows partial valid updates on updateSnippetSchema', () => {
    const result = updateSnippetSchema.safeParse({ title: 'Updated', isPublic: true });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { title: 'Updated', isPublic: true });
  });
});

describe('updateProfileSchema & isValidWebsiteUrl', () => {
  it('strips unknown keys like email and password', () => {
    const result = updateProfileSchema.safeParse({
      profile: {
        name: '  Alice  ',
        email: 'injected@evil.com',
        password: 'hacked',
        role: 'admin',
      },
    });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, { profile: { name: 'Alice' } });
  });

  it('allows safe http/https or domain URLs and blocks unsafe schemes', () => {
    assert.equal(isValidWebsiteUrl(''), true);
    assert.equal(isValidWebsiteUrl('https://example.com'), true);
    assert.equal(isValidWebsiteUrl('example.com/path'), true);
    assert.equal(isValidWebsiteUrl('javascript:alert(1)'), false);
    assert.equal(isValidWebsiteUrl('data:text/html,<script>alert(1)</script>'), false);
    assert.equal(
      updateProfileSchema.safeParse({ profile: { website: 'javascript:alert(1)' } }).success,
      false
    );
  });
});

describe('objectIdParamSchema', () => {
  it('validates ObjectId params', () => {
    const validId = new mongoose.Types.ObjectId().toString();
    assert.equal(objectIdParamSchema.safeParse({ id: validId }).success, true);
    assert.equal(objectIdParamSchema.safeParse({ id: 'invalid-id' }).success, false);
  });
});

describe('listSnippetsQuerySchema, buildFilterQuery & getSortSpec', () => {
  it('parses search, language, tags, sort, pagination, and meta flags', () => {
    const result = listSnippetsQuerySchema.safeParse({
      q: '  debounce  ',
      language: ' JavaScript ',
      tags: ' js , perf ',
      sort: 'title_asc',
      page: '2',
      limit: '500',
      meta: 'true',
    });
    assert.equal(result.success, true);
    assert.deepEqual(result.data, {
      q: 'debounce',
      language: 'JavaScript',
      tags: ['js', 'perf'],
      sort: 'title_asc',
      page: 2,
      limit: 100,
      meta: 'true',
    });
  });

  it('defaults sort to newest and builds safe MongoDB filters', () => {
    const parsed = listSnippetsQuerySchema.safeParse({});
    assert.equal(parsed.success, true);
    assert.equal(parsed.data.sort, 'newest');

    const filter = buildFilterQuery(
      { isPublic: true },
      { q: 'c++.[test]', language: 'C++', tags: ['algo'] }
    );
    assert.equal(filter.isPublic, true);
    assert.equal(filter.language.test('c++'), true);
    assert.equal(filter.tags.$in[0].test('ALGO'), true);
    assert.deepEqual(filter.$text, { $search: 'c++.[test]' });

    assert.deepEqual(getSortSpec('oldest'), { createdAt: 1 });
    assert.deepEqual(getSortSpec('title_desc'), { title: -1, createdAt: -1 });
    assert.deepEqual(getSortSpec('unknown'), { createdAt: -1 });
  });

  it('builds escaped substring-regex fallback filters', () => {
    const filter = buildFilterQuery({ isPublic: true }, { q: 'c++.[test]' }, 'regex');
    assert.equal(filter.$text, undefined);
    assert.equal(Array.isArray(filter.$or), true);
    assert.equal(filter.$or[0].title.test('C++.[test]'), true);
    assert.equal(filter.$or[0].title.test('cxxxtest'), false);
  });

  it('accepts the relevance sort option', () => {
    const result = listSnippetsQuerySchema.safeParse({ sort: 'relevance' });
    assert.equal(result.success, true);
    assert.equal(result.data.sort, 'relevance');
  });
});

describe('Phase 4 share-link schemas & formatSnippetResponse', () => {
  it('validates share-link expiration bounds and defaults to 24h', () => {
    assert.equal(createShareLinkSchema.safeParse({}).data.expiresInHours, 24);
    assert.equal(createShareLinkSchema.safeParse({ expiresInHours: 168 }).success, true);
    assert.equal(createShareLinkSchema.safeParse({ expiresInHours: 0 }).success, false);
    assert.equal(createShareLinkSchema.safeParse({ expiresInHours: 721 }).success, false);
    assert.equal(createShareLinkSchema.safeParse({ expiresInHours: 1.5 }).success, false);
  });

  it('validates 48-char hex share tokens and revoke params', () => {
    const validToken = 'a'.repeat(48);
    const validId = new mongoose.Types.ObjectId().toString();
    assert.equal(shareTokenParamSchema.safeParse({ token: validToken }).success, true);
    assert.equal(shareTokenParamSchema.safeParse({ token: 'short' }).success, false);
    assert.equal(shareTokenParamSchema.safeParse({ token: 'Z'.repeat(48) }).success, false);
    assert.equal(
      revokeShareLinkParamSchema.safeParse({ id: validId, token: validToken }).success,
      true
    );
    assert.equal(
      revokeShareLinkParamSchema.safeParse({ id: 'bad-id', token: validToken }).success,
      false
    );
  });

  it('formats starCount/isStarred without leaking raw stars array', () => {
    const alice = new mongoose.Types.ObjectId();
    const bob = new mongoose.Types.ObjectId();
    const formatted = formatSnippetResponse(
      { _id: '1', title: 'Test', stars: [alice, bob], forkCount: 3 },
      alice.toString()
    );
    assert.equal(formatted.starCount, 2);
    assert.equal(formatted.isStarred, true);
    assert.equal(formatted.forkCount, 3);
    assert.equal(formatted.stars, undefined);

    const anon = formatSnippetResponse(
      { _id: '1', title: 'Test', stars: [alice] },
      undefined
    );
    assert.equal(anon.starCount, 1);
    assert.equal(anon.isStarred, false);
    assert.equal(anon.forkCount, 0);
  });
});
