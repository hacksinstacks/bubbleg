import { NextRequest, NextResponse } from "next/server";
import { generateToken } from "@/lib/jwt";
import { getErrorMessage, getDatabaseErrorMessage } from "@/lib/api-error";
import { DatabaseAdapter } from "@/lib/db/adapter";
import { initializeDatabase } from "@/lib/db/index";
import bcryptjs from "bcryptjs";
import { supabaseAdmin, supabaseAuth } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { email, password, confirmPassword, name, phone } =
      await request.json(); //! took inputs from user

    //! Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }
    //! Determine database type from environment variable
    const DATABASE_TYPE = process.env.DATABASE_TYPE || "supabase";
    //! Call the appropriate signup function based on database type
    if (DATABASE_TYPE === "local") {
      // ✅ LOCAL POSTGRESQL SIGNUP
      return await signupLocal(email, password, confirmPassword, name, phone);
    } else {
      // ✅ SUPABASE SIGNUP
      return await signupSupabase(email, password);
    }
  } catch (error: unknown) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}

/**
 * Local PostgreSQL Signup with bcryptjs
 */
async function signupLocal(
  email: string,
  password: string,
  confirmPassword: string,
  name?: string,
  phone?: string,
) {
  // Validate passwords match
  //
  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "Passwords do not match" },
      { status: 400 },
    );
  }

  // Validate password strength
  if (password.length < 6) {
    return NextResponse.json(
      { error: "Password must be at least 6 characters" },
      { status: 400 },
    );
  }

  try {
    //^ Initialize database
    await initializeDatabase();

    //^ Check if email already exists
    const existingUser = await DatabaseAdapter.getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 },
      );
    }

    //^ Hash password using bcryptjs
    const passwordHash = await bcryptjs.hash(password, 10);

    //^ Create user in local PostgreSQL
    const user = await DatabaseAdapter.createUser({
      email,
      passwordHash,
      name: name || null,
      phone: phone || null,
      role: "customer",
    });

    // Generate JWT token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: "customer",
    });

    // Return response with token in cookie
    const response = NextResponse.json(
      {
        success: true,
        message: "Signed up successfully (Local PostgreSQL)",
        user: {
          id: user.id,
          email: user.email,
          role: "customer",
        },
      },
      { status: 201 },
    );

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
    });

    return response;
  } catch (error: unknown) {
    console.error("Local signup error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}

/**
 * Supabase Signup
 */
async function signupSupabase(email: string, password: string) {
  try {
    // Sign up with Supabase Auth
    const { data, error } = await supabaseAuth.auth.signUp({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Create user profile in Supabase database
    if (data.user) {
      const { error: profileError } = await supabaseAdmin.from("users").upsert(
        [
          {
            id: data.user.id,
            email: data.user.email,
            role: "customer",
          },
        ],
        { onConflict: "id" },
      );

      if (profileError) {
        return NextResponse.json(
          { error: getDatabaseErrorMessage(profileError) },
          { status: 400 },
        );
      }

      // Generate JWT token
      const token = generateToken({
        userId: data.user.id,
        email: data.user.email,
        role: "customer",
      });

      // Return response with token in cookie
      const response = NextResponse.json(
        {
          success: true,
          message: "Signed up successfully (Supabase)",
          user: {
            id: data.user.id,
            email: data.user.email,
            role: "customer",
          },
        },
        { status: 201 },
      );

      response.cookies.set("auth_token", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60, // 7 days
      });

      return response;
    }

    return NextResponse.json({ error: "Signup failed" }, { status: 400 });
  } catch (error: unknown) {
    console.error("Supabase signup error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}
