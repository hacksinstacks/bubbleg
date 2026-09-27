import { NextRequest, NextResponse } from "next/server";
import { DatabaseAdapter, initializeDatabase } from "@/lib/db-bridge";
import { verifyToken } from "@/lib/jwt";
import { getErrorMessage } from "@/lib/api-error";
import { getUserLoyaltySummary } from "@/lib/loyalty-service";

export async function GET(request: NextRequest) {
  try {
    // Verify auth token
    const token = request.cookies.get("auth_token")?.value;
    const decoded = verifyToken(token);
    console.log("Decoded JWT Payload:", decoded); //* Debugging line
    if (!decoded) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await initializeDatabase();

    // Get user loyalty summary
    const loyaltySummary = await getUserLoyaltySummary(decoded.userId);

    // Get user info for context
    const user = await DatabaseAdapter.getUserById(decoded.userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Get total orders and total spent
    const userOrders = await DatabaseAdapter.getUserOrders(decoded.userId);
    const totalOrders = userOrders.length;
    const totalSpent = userOrders.reduce(
      (sum, order) => sum + order.totalPrice,
      0,
    );

    return NextResponse.json(
      {
        data: {
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
          },
          loyalty: loyaltySummary,
          orders: {
            totalOrders,
            totalSpent,
          },
        },
      },
      { status: 200 },
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 },
    );
  }
}
