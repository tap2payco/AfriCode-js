import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import {
    handleRegister,
    handleLogin,
    handleLogout,
    handleGetMe,
    handleRefresh,
    getCurrentUser,
    getSessionFromRequest
} from '../../core/server/auth-endpoints.js';
import { User, Session } from '../../core/db.js';

function getUniqueTestUser() {
    const uuid = crypto.randomUUID().slice(0, 8);
    return {
        email: `test${uuid}@example.com`,
        username: `testuser${uuid}`,
        password: 'TestPassword123!',
        full_name: `Test User ${uuid}`
    };
}

describe('Authentication System', () => {
    describe('User Registration', () => {
        it('should register a new user successfully', async () => {
            const testUser = getUniqueTestUser();
            const body = JSON.stringify(testUser);
            const request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleRegister(request);
            const data = await response.json();

            expect(response.status).toBe(201);
            expect(data.success).toBe(true);
            expect(data.user.email).toBe(testUser.email);
            expect(data.user.username).toBe(testUser.username);
            expect(data.user.full_name).toBe(testUser.full_name);
        });

        it('should reject invalid email', async () => {
            const testUser = getUniqueTestUser();
            const body = JSON.stringify({
                ...testUser,
                email: 'invalid-email'
            });
            const request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleRegister(request);
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error).toContain('Invalid email');
        });

        it('should reject short username', async () => {
            const testUser = getUniqueTestUser();
            const body = JSON.stringify({
                ...testUser,
                username: 'ab'
            });
            const request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleRegister(request);
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error).toContain('at least 3');
        });

        it('should reject short password', async () => {
            const testUser = getUniqueTestUser();
            const body = JSON.stringify({
                ...testUser,
                password: 'short'
            });
            const request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleRegister(request);
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error).toContain('at least 8');
        });

        it('should reject duplicate email', async () => {
            const testUser = getUniqueTestUser();
            
            // First registration
            let body = JSON.stringify(testUser);
            let request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });
            await handleRegister(request);

            // Second registration with same email
            const testUser2 = getUniqueTestUser();
            body = JSON.stringify({
                ...testUser2,
                email: testUser.email // Use first user's email
            });
            request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleRegister(request);
            const data = await response.json();

            expect(response.status).toBe(409);
            expect(data.error).toContain('Email already registered');
        });

        it('should set session cookie on successful registration', async () => {
            const testUser = getUniqueTestUser();
            const body = JSON.stringify(testUser);
            const request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleRegister(request);

            const setCookieHeader = response.headers.get('Set-Cookie');
            expect(setCookieHeader).toBeTruthy();
            expect(setCookieHeader).toContain('session_id=');
            expect(setCookieHeader).toContain('HttpOnly');
        });
    });

    describe('User Login', () => {
        let testUser;

        beforeEach(async () => {
            // Register a user for login tests
            testUser = getUniqueTestUser();
            const body = JSON.stringify(testUser);
            const request = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });
            await handleRegister(request);
        });

        it('should login user with correct credentials', async () => {
            const body = JSON.stringify({
                email: testUser.email,
                password: testUser.password
            });
            const request = new Request('http://localhost:3000/api/auth/login', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleLogin(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.user.email).toBe(testUser.email);
        });

        it('should reject login with wrong password', async () => {
            const body = JSON.stringify({
                email: testUser.email,
                password: 'WrongPassword123!'
            });
            const request = new Request('http://localhost:3000/api/auth/login', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleLogin(request);
            const data = await response.json();

            expect(response.status).toBe(401);
            expect(data.error).toContain('Invalid credentials');
        });

        it('should reject login with non-existent email', async () => {
            const body = JSON.stringify({
                email: 'nonexistent@example.com',
                password: testUser.password
            });
            const request = new Request('http://localhost:3000/api/auth/login', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleLogin(request);
            const data = await response.json();

            expect(response.status).toBe(401);
            expect(data.error).toContain('Invalid credentials');
        });

        it('should require email and password', async () => {
            const body = JSON.stringify({
                email: testUser.email
                // Missing password
            });
            const request = new Request('http://localhost:3000/api/auth/login', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleLogin(request);
            const data = await response.json();

            expect(response.status).toBe(400);
            expect(data.error).toContain('required');
        });

        it('should set session cookie on successful login', async () => {
            const body = JSON.stringify({
                email: testUser.email,
                password: testUser.password
            });
            const request = new Request('http://localhost:3000/api/auth/login', {
                method: 'POST',
                body,
                headers: { 'Content-Type': 'application/json' }
            });

            const response = await handleLogin(request);

            const setCookieHeader = response.headers.get('Set-Cookie');
            expect(setCookieHeader).toBeTruthy();
            expect(setCookieHeader).toContain('session_id=');
            expect(setCookieHeader).toContain('HttpOnly');
        });
    });

    describe('Get Current User', () => {
        it('should get current user with valid session', async () => {
            // Register user
            const testUser = getUniqueTestUser();
            const regBody = JSON.stringify(testUser);
            const regRequest = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body: regBody,
                headers: { 'Content-Type': 'application/json' }
            });
            const regResponse = await handleRegister(regRequest);
            const setCookieHeader = regResponse.headers.get('Set-Cookie');
            const sessionMatch = setCookieHeader.match(/session_id=([^;]+)/);
            const sessionId = sessionMatch[1];

            // Get current user
            const request = new Request('http://localhost:3000/api/auth/me', {
                method: 'GET',
                headers: {
                    'Cookie': `session_id=${sessionId}`
                }
            });

            const response = await handleGetMe(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data.success).toBe(true);
            expect(data.user.email).toBe(testUser.email);
            expect(data.user.username).toBe(testUser.username);
        });

        it('should reject request without session', async () => {
            const request = new Request('http://localhost:3000/api/auth/me', {
                method: 'GET',
                headers: {}
            });

            const response = await handleGetMe(request);
            const data = await response.json();

            expect(response.status).toBe(401);
            expect(data.error).toContain('Not authenticated');
        });

        it('should reject request with invalid session', async () => {
            const request = new Request('http://localhost:3000/api/auth/me', {
                method: 'GET',
                headers: {
                    'Cookie': 'session_id=invalid-session-id'
                }
            });

            const response = await handleGetMe(request);
            const data = await response.json();

            expect(response.status).toBe(401);
            expect(data.error).toContain('Not authenticated');
        });
    });

    describe('Logout', () => {
        it('should logout successfully', async () => {
            // Register user
            const testUser = getUniqueTestUser();
            const regBody = JSON.stringify(testUser);
            const regRequest = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body: regBody,
                headers: { 'Content-Type': 'application/json' }
            });
            const regResponse = await handleRegister(regRequest);
            const setCookieHeader = regResponse.headers.get('Set-Cookie');
            const sessionMatch = setCookieHeader.match(/session_id=([^;]+)/);
            const sessionId = sessionMatch[1];

            // Logout
            const request = new Request('http://localhost:3000/api/auth/logout', {
                method: 'POST',
                headers: {
                    'Cookie': `session_id=${sessionId}`
                }
            });

            const response = await handleLogout(request);
            const data = await response.json();

            expect(response.status).toBe(200);
            expect(data.success).toBe(true);
        });

        it('should clear session cookie on logout', async () => {
            // Register user
            const testUser = getUniqueTestUser();
            const regBody = JSON.stringify(testUser);
            const regRequest = new Request('http://localhost:3000/api/auth/register', {
                method: 'POST',
                body: regBody,
                headers: { 'Content-Type': 'application/json' }
            });
            const regResponse = await handleRegister(regRequest);
            const setCookieHeader = regResponse.headers.get('Set-Cookie');
            const sessionMatch = setCookieHeader.match(/session_id=([^;]+)/);
            const sessionId = sessionMatch[1];

            // Logout
            const request = new Request('http://localhost:3000/api/auth/logout', {
                method: 'POST',
                headers: {
                    'Cookie': `session_id=${sessionId}`
                }
            });

            const response = await handleLogout(request);
            const logoutSetCookie = response.headers.get('Set-Cookie');

            expect(logoutSetCookie).toContain('session_id=');
            expect(logoutSetCookie).toContain('Max-Age=0');
        });
    });

    describe('Session Management', () => {
        it('should extract session from cookie header', () => {
            const request = new Request('http://localhost:3000/api/auth/me', {
                method: 'GET',
                headers: {
                    'Cookie': 'session_id=test-session-123'
                }
            });

            const sessionId = getSessionFromRequest(request);
            expect(sessionId).toBe('test-session-123');
        });

        it('should return null when no session cookie', () => {
            const request = new Request('http://localhost:3000/api/auth/me', {
                method: 'GET',
                headers: {}
            });

            const sessionId = getSessionFromRequest(request);
            expect(sessionId).toBeNull();
        });

        it('should handle multiple cookies', () => {
            const request = new Request('http://localhost:3000/api/auth/me', {
                method: 'GET',
                headers: {
                    'Cookie': 'other_cookie=value; session_id=test-session-456; another=value'
                }
            });

            const sessionId = getSessionFromRequest(request);
            expect(sessionId).toBe('test-session-456');
        });
    });
});
