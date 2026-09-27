import { NextRequest, NextResponse } from "next/server";
import { generateToken } from "@/lib/jwt";
import { getErrorMessage, getDatabaseErrorMessage } from "@/lib/api-error";
import { DatabaseAdapter } from "@/lib/db/adapter";
import { initializeDatabase } from "@/lib/db/index";
import bcryptjs from "bcryptjs";
import { supabaseAdmin, supabaseAuth } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json(); //! took inputs from user

    //! Validation
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    //! Deciding database to configure
    const isLocal = process.env.DATABASE_TYPE;
    if (isLocal) {
      return userLoginLocal(email, password);
    }

    // return userLoginSupabase(email, password)
  } catch (error: unknown) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}

async function userLoginLocal(email: string, password: string) {
  try {
    await initializeDatabase();

    const existingUser = await DatabaseAdapter.getUserByEmail(email);

    if (!existingUser) {
      console.error("This email is not registered with us,please signup first");
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 400 },
      );
    }

    const isPasswordValid = await bcryptjs.compare(
      password,
      existingUser.passwordHash,
    );
    if (!isPasswordValid) {
      return NextResponse.json({ error: "Wrong Password!" }, { status: 401 });
    }

    // Customer route should only allow customer role.
    if (existingUser.role !== "customer") {
      return NextResponse.json(
        { error: "Customer login required" },
        { status: 403 },
      );
    }
    // * GENERATING TOKEN TO STORE IN COOKIES
    const token = generateToken({
      userId: existingUser.id,
      email: existingUser.email,
      role: existingUser.role,
    });
    console.log(token);
    // * STORING USER DETAILS TO CONFIRM SUCCESSFUL RESPONSE
    const response = NextResponse.json(
      {
        success: true,
        user: {
          userId: existingUser.id,
          email: existingUser.email,
          role: existingUser.role,
        },
      },
      { status: 200 },
    );
    // * STORING JWT TOKEN IN RESPONSE BROWSER COOKIE AREA
    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
    return response;
  } catch (error: unknown) {
    console.error("login error Local ", error);
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}
