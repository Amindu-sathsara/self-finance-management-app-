import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SignJWT } from 'jose';

const testSecret = 'a-test-secret-with-at-least-32-bytes';
process.env.JWT_ACCESS_SECRET = testSecret;

const { createAccessToken, verifyAccessToken } = await import('./tokens.js');

test('access tokens contain the expected user and session claims', async () => {
  const token = await createAccessToken('user-123', 'session-456');

  assert.deepEqual(await verifyAccessToken(token), {
    userId: 'user-123',
    sessionId: 'session-456',
  });
});

test('invalid access tokens are rejected', async () => {
  assert.equal(await verifyAccessToken('not-a-jwt'), null);
});

test('expired access tokens are rejected', async () => {
  const token = await new SignJWT({ sid: 'session-456' })
    .setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuer('self-finance-api')
    .setAudience('self-finance-app')
    .setSubject('user-123')
    .setIssuedAt()
    .setExpirationTime(1)
    .sign(new TextEncoder().encode(testSecret));

  assert.equal(await verifyAccessToken(token), null);
});
