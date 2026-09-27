import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin, supabaseAuth } from "@/lib/supabase";
import { generateToken } from "@/lib/jwt";
import { getDatabaseErrorMessage, getErrorMessage } from "@/lib/api-error";
import { DatabaseAdapter } from "@/lib/db/adapter";
import { initializeDatabase } from "@/lib/db/index";
import bcrypt from "bcryptjs";

export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();
    console.log("Admin login attempt:", password);
    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 },
      );
    }

    // ✅ INITIALIZE DATABASE FIRST
    await initializeDatabase();

    const isLocal = process.env.DATABASE_TYPE === "local";

    let userId: string;
    let userRole: string;

    if (isLocal) {
      const user = await DatabaseAdapter.getUserByEmail(email);

      if (!user) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 },
        );
      }

      const passwordMatch = await bcrypt.compare(password, user.passwordHash);
      if (!passwordMatch) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 },
        );
      }

      if (user.role !== "admin") {
        return NextResponse.json(
          { error: "Admin access required" },
          { status: 403 },
        );
      }

      userId = user.id;
      userRole = user.role;
    } else {
      const { data, error } = await supabaseAuth.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return NextResponse.json(
          { error: "Invalid email or password" },
          { status: 401 },
        );
      }

      if (!data.user) {
        return NextResponse.json({ error: "Login failed" }, { status: 401 });
      }

      const { data: userData, error: userError } = await supabaseAdmin
        .from("users")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();

      if (userError) {
        return NextResponse.json(
          { error: getDatabaseErrorMessage(userError) },
          { status: 500 },
        );
      }

      if (userData?.role !== "admin") {
        return NextResponse.json(
          { error: "Admin access required" },
          { status: 403 },
        );
      }

      userId = data.user.id;
      userRole = userData.role;
    }

    const token = generateToken({
      userId,
      email,
      role: userRole,
    });

    const response = NextResponse.json(
      {
        success: true,
        user: {
          id: userId,
          email,
          role: userRole,
        },
      },
      { status: 200 },
    );

    response.cookies.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}
