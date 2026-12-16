import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'crypto';
import { ORDERS_COOKIE, ORDERS_PASSWORD, jetonSession } from '@/helpers/shopServer';

export async function POST(req: Request) {
  const { password } = await req.json().catch(() => ({ password: '' }));
  const expected = ORDERS_PASSWORD;
  const a = Buffer.from(String(password || ''));
  const b = Buffer.from(expected);
  const ok = expected && a.length === b.length && timingSafeEqual(a, b);
  if (!ok) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: 'Mot de passe incorrect.' }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ORDERS_COOKIE, jetonSession(), {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 12,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(ORDERS_COOKIE);
  return res;
}
