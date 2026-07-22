function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' }
  });
}

function isEmail(value) {
  return typeof value === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request) {
  const body = await request.json().catch(() => ({}));

  if (!isEmail(body.email) || typeof body.password !== 'string' || body.password.length < 8) {
    return json({
      ok: false,
      code: 'INVALID_CREDENTIALS',
      error: 'Provide a valid email and a password with at least 8 characters.'
    }, 400);
  }

  return json({
    ok: true,
    user: {
      id: 'usr_demo_001',
      email: body.email,
      role: 'customer',
      kycStatus: 'verified'
    },
    session: {
      type: 'httpOnly-cookie',
      sameSite: 'Strict',
      expiresIn: 3600
    }
  });
}

export function GET() {
  return json({
    ok: true,
    authenticated: false,
    session: null
  });
}
