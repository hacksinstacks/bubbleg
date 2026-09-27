import { NextRequest, NextResponse } from "next/server";
import { generateToken } from "@/lib/jwt";
import { getErrorMessage, getDatabaseErrorMessage } from "@/lib/api-error";
import { DatabaseAdapter } from "@/lib/db/adapter";
import { initializeDatabase } from "@/lib/db/index";
import bcryptjs from "bcryptjs";
import { supabaseAdmin, supabaseAuth } from "@/lib/supabase";
//? HOW TO CREATE AN API IN NEXT.JS 13 APP ROUTER?
//1. Route
export async function POST(request: NextRequest) {
  try {
    //! Get the request body and extract email, password, confirmPassword, name, and phone
    const { email, password, confirmPassword, name, phone } =
      await request.json(); //! took inputs from admin
    //2. Validation -  INPUTS ARE PRESENT OR NOT
    if (!email || !password || !phone) {
      return NextResponse.json(
        { error: "Email, password, and phone are required" },
        { status: 400 },
      );
    }

    //! Determine database type from environment variable
    const DATABASE_TYPE = process.env.DATABASE_TYPE || "local";

    if (DATABASE_TYPE === "local") {
      // ✅ LOCAL POSTGRESQL SIGNUP
      return await signupLocal(email, password, confirmPassword, name, phone);
    } else {
      // ✅ SUPABASE SIGNUP
      return await signupSupabase(email, password);
    }
  } catch (error: unknown) {
    console.error("admin Signup error:", error);
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }

  async function signupLocal(
    email: string,
    password: string,
    confirmPassword: string,
    name?: string,
    phone?: string,
  ) {
    // Validate passwords match
    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 },
      );
    }

    // Validate password strength
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long" },
        { status: 400 },
      );
    }

    // Hash the password
    const passwordHash = await bcryptjs.hash(password, 10);

    // Initialize the database before inserting the user
    await initializeDatabase();

    try {
      const newUser = await DatabaseAdapter.createUser({
        email,
        passwordHash,
        name,
        phone,
        role: "admin", // Set role to admin for admin signup
      });

      // Generate JWT token for the new user
      const token = generateToken({ userId: newUser.id });

      const response = NextResponse.json(
        {
          message: "Admin signup successful",
          data: {
            user: {
              id: newUser.id,
              email: newUser.email,
              name: newUser.name,
              phone: newUser.phone,
              role: newUser.role,
            },
            token,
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
      console.error("Database error during admin signup:", error);
      return NextResponse.json(
        { error: getDatabaseErrorMessage(error) },
        { status: 500 },
      );
    }
  }

  async function signupSupabase(email: string, password: string) {
    const { data, error } = await supabaseAuth.auth.signUp({
      email,
      password,
    });

    if (error) {
      return NextResponse.json(
        { error: getErrorMessage(error) },
        { status: 500 },
      );
    }

    // Generate JWT token for the new user
    const token = generateToken({ userId: data.user?.id || "" });

    return NextResponse.json(
      {
        message: "Admin signup successful",
        data: {
          user: {
            id: data.user?.id,
            email: data.user?.email,
          },
          token,
        },
      },
      { status: 201 },
    );
  }
}
