/**
 * User Profile Endpoint
 * GET /api/user - Get current user from session
 * PUT /api/user - Update user profile
 */

import { getSessionUser } from '../../core/server/auth.js';
import { User } from '../../core/db.js';
import { Validation } from '../../core/validation.js';
import { z } from 'zod';

const updateUserSchema = z.object({
  name: z.string()
    .min(2, 'Name must be at least 2 characters')
    .max(50, 'Name must be less than 50 characters')
    .regex(/^[a-zA-Z\s'-]+$/, 'Name can only contain letters, spaces, hyphens, and apostrophes')
}).passthrough();

export async function GET(request) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return new Response(JSON.stringify({ error: 'Not authenticated' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const fullUser = User.findById(user.id);
        if (!fullUser) {
            return new Response(JSON.stringify({ error: 'User not found' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const { password_hash: _password_hash, ...safeUser } = fullUser;
        return new Response(JSON.stringify({ user: safeUser }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('GET /api/user error:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}

export async function PUT(request) {
    try {
        const user = await getSessionUser(request);
        if (!user) {
            return new Response(JSON.stringify({ error: 'Not authenticated' }), {
                status: 401,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        let body;
        try {
            body = await request.json();
        } catch {
            return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const validation = Validation.validate(updateUserSchema, body);
        if (!validation.success) {
            return new Response(JSON.stringify({ error: 'Validation failed', details: validation.errors }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        // Manual validation for optional fields
        const cleanData = {
          name: validation.data.name,
          bio: null,
          avatar_url: null
        };

        // Validate bio if provided
        if (body.bio !== undefined && body.bio !== null && body.bio !== '') {
          if (typeof body.bio !== 'string' || body.bio.length < 10 || body.bio.length > 1000) {
            return new Response(JSON.stringify({ error: 'Validation failed', details: { bio: 'Bio must be 10-1000 characters' } }), {
              status: 400,
              headers: { 'Content-Type': 'application/json' }
            });
          }
          cleanData.bio = body.bio;
        }

        // Validate avatar_url if provided
        if (body.avatar_url !== undefined && body.avatar_url !== null && body.avatar_url !== '') {
          if (typeof body.avatar_url !== 'string') {
            return new Response(JSON.stringify({ error: 'Validation failed', details: { avatar_url: 'Avatar URL must be a string' } }), {
              status: 400,
              headers: { 'Content-Type': 'application/json' }
            });
          }
          try {
            new URL(body.avatar_url);
          } catch {
            return new Response(JSON.stringify({ error: 'Validation failed', details: { avatar_url: 'Please enter a valid URL' } }), {
              status: 400,
              headers: { 'Content-Type': 'application/json' }
            });
          }
          cleanData.avatar_url = body.avatar_url;
        }


        const updates = {
            full_name: cleanData.name,
            bio: cleanData.bio,
            avatar_url: cleanData.avatar_url,
            updated_at: new Date().toISOString()
        };

        try {
            User.update(user.id, updates);
        } catch (dbErr) {
            console.error('User.update error:', dbErr);
            return new Response(JSON.stringify({ error: 'Database update failed' }), {
                status: 500,
                headers: { 'Content-Type': 'application/json' }
            });
        }

        const updatedUser = User.findById(user.id);
        const { password_hash: _password_hash, ...safeUser } = updatedUser;

        return new Response(JSON.stringify({ user: safeUser }), {
            headers: { 'Content-Type': 'application/json' }
        });
    } catch (error) {
        console.error('PUT /api/user error:', error);
        return new Response(JSON.stringify({ error: 'Internal server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' }
        });
    }
}
