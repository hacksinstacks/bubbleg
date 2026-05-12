import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin, supabaseAuth } from '@/lib/supabase';
import { generateToken } from '@/lib/jwt';
import { getDatabaseErrorMessage, getErrorMessage } from '@/lib/api-error';
import { DatabaseAdapter } from '@/lib/db/adapter';
import { initializeDatabase } from '@/lib/db/index';
import bcrypt from 'bcryptjs';

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email and password are required' },
        { status: 400 }
      );
    }

    // Initialize database
    await initializeDatabase();

    const isLocal = process.env.DATABASE_TYPE === 'local';

    if (isLocal) {
      //* ✅ LOCAL POSTGRESQL LOGIN
      const user = await DatabaseAdapter.getUserByEmail(email);

      if (!user) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      const passwordMatch = await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatch) {
        return NextResponse.json(
          { error: 'Invalid email or password' },
          { status: 401 }
        );
      }

      const role = user.role === 'admin' ? 'admin' : 'customer';

      // Generate JWT token
      const token = generateToken({
        userId: user.id,
        email: user.email,
        role,
      });

      const response = NextResponse.json(
        {
          success: true,
          user: {
            id: user.id,
            email: user.email,
            role,
            token,
          },
        },
        { status: 200 }
      );

      response.cookies.set('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60,
      });

      return response;
    }
/**
 * *If not local, use Supabase for authentication
 */
    // ✅ SUPABASE LOGIN
    const { data, error } = await supabaseAuth.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    if (data.user) {
      const { data: userData, error: userError } = await supabaseAdmin
        .from('users')
        .select('role')
        .eq('id', data.user.id)
        .maybeSingle();

      if (userError) {
        return NextResponse.json(
          { error: getDatabaseErrorMessage(userError) },
          { status: 500 }
        );
      }

      const role = userData?.role === 'admin' ? 'admin' : 'customer';

      if (!userData) {
        const { error: profileError } = await supabaseAdmin
          .from('users')
          .upsert(
            [
              {
                id: data.user.id,
                email: data.user.email || email,
                role,
              },
            ],
            { onConflict: 'id' }
          );

        if (profileError) {
          return NextResponse.json(
            { error: getDatabaseErrorMessage(profileError) },
            { status: 500 }
          );
        }
      }

      // Generate JWT token
      const token = generateToken({
        userId: data.user.id,
        email: data.user.email,
        role,
      });
console.log('Generated token:', token);
      // Set token in cookie
      const response = NextResponse.json(
        {
          success: true,
          user: {
            id: data.user.id,
            email: data.user.email,
            role,
            
          },
        },
        { status: 200 }
      );

      response.cookies.set('auth_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 7 * 24 * 60 * 60, // 7 days
      });

      return response;
    }

    return NextResponse.json(
      { error: 'Login failed' },
      { status: 401 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
