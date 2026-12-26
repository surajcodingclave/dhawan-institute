import { NextResponse } from 'next/server';
import { sameOrigin, endpoint } from '@/lib/server/http';

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development' && process.env.DEMO_LOGIN_ENABLED !== 'true') {
    return new NextResponse(null, { status: 404 });
  }
  return endpoint(async () => {
    sameOrigin(request);
    return {
      email: process.env.SUPER_ADMIN_EMAIL || '',
      password: process.env.SUPER_ADMIN_PASSWORD || '',
    };
  });
}
