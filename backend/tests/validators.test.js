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
  tagsQuerySchema,
  isValidWebsiteUrl,
} = require('../validators/schemas');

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

describe('objectIdParamSchema & tagsQuerySchema', () => {
  it('validates ObjectId params', () => {
    const validId = new mongoose.Types.ObjectId().toString();
    assert.equal(objectIdParamSchema.safeParse({ id: validId }).success, true);
    assert.equal(objectIdParamSchema.safeParse({ id: 'invalid-id' }).success, false);
  });

  it('parses comma-separated tags and rejects empty values', () => {
    const result = tagsQuerySchema.safeParse({ tags: ' js , react , , node ' });
    assert.equal(result.success, true);
    assert.deepEqual(result.data.tags, ['js', 'react', 'node']);
    assert.equal(tagsQuerySchema.safeParse({ tags: ' , , ' }).success, false);
    assert.equal(tagsQuerySchema.safeParse({ tags: ['js'] }).success, false);
  });
});
