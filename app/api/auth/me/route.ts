import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/jwt';

export async function GET(request: NextRequest) {
  const adminToken = request.cookies.get('admin_token')?.value;
  const authToken = request.cookies.get('auth_token')?.value;

  const decoded = verifyToken(adminToken || '') || verifyToken(authToken || '');

  if (!decoded) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json(
    {
      user: {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role,
      },
    },
    { status: 200 }
  );
}
