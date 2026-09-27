import jwt, { type JwtPayload } from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRY = "1h"; // Token expiry time (1 hour)

export interface AppJwtPayload extends JwtPayload {
  userId: string;
  email?: string;
  role: "customer" | "admin";
}

export const generateToken = (
  payload: Omit<AppJwtPayload, "exp" | "iat">,
): string => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
};

export const verifyToken = (token: string): AppJwtPayload | null => {
  try {
    const decoded = jwt.verify(token, JWT_SECRET);

    if (typeof decoded === "string") {
      return null;
    }

    if (
      typeof decoded.userId === "string" &&
      (decoded.role === "customer" || decoded.role === "admin")
    ) {
      return decoded as AppJwtPayload;
    }

    return null;
  } catch {
    return null;
  }
};

export const setTokenCookie = async (token: string) => {
  const cookieStore = await cookies();
  cookieStore.set("auth_token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60, // 7 days
  });
};

export const getTokenFromCookie = async (): Promise<string | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  return token || null;
};

export const clearTokenCookie = async () => {
  const cookieStore = await cookies();
  cookieStore.delete("auth_token");
};
