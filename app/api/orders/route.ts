import { NextRequest, NextResponse } from 'next/server';
import { DatabaseAdapter, initializeDatabase } from '@/lib/db-bridge';
import { verifyToken } from '@/lib/jwt';
import { getErrorMessage } from '@/lib/api-error';
import { createLoyaltyReward } from '@/lib/loyalty-service';
import { serializeOrder } from '@/lib/api-serializers';

export async function GET(request: NextRequest) {
  try {
    // Verify auth token
    const token = request.cookies.get('auth_token')?.value;
    const decoded = verifyToken(token || '');

    if (!decoded) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await initializeDatabase();
    const data = await DatabaseAdapter.getUserOrders(decoded.userId);

    return NextResponse.json({ data: data.map(serializeOrder) }, { status: 200 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value;
    const decoded = verifyToken(token || '');

    if (!decoded) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    await initializeDatabase();

    const user = await DatabaseAdapter.getUserById(decoded.userId);
    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      );
    }

    const { productId, quantity, address, city, state, pincode } = await request.json();

    // Validate required fields
    if (!productId) {
      return NextResponse.json(
        { error: 'Missing required field: productId' },
        { status: 400 }
      );
    }

    const finalQuantity = Number(quantity);
    if (!Number.isFinite(finalQuantity) || finalQuantity < 1) {
      return NextResponse.json(
        { error: 'Quantity must be a positive number' },
        { status: 400 }
      );
    }

    if (!address) {
      return NextResponse.json(
        { error: 'Missing required field: address' },
        { status: 400 }
      );
    }

    const product = await DatabaseAdapter.getProductById(productId);
    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    const totalPrice = product.price * finalQuantity;

    const data = await DatabaseAdapter.createOrder({
      customerId: decoded.userId,
      productId,
      quantity: finalQuantity,
      totalPrice,
      customerName: user.name || user.email,
      phoneNumber: user.phone || '',
      address,
      city,
      state,
      pincode,
      status: 'pending',
    });

    // Create loyalty reward for this order
    const rewardResult = await createLoyaltyReward({
      userId: decoded.userId,
      orderId: data.id,
      orderAmount: totalPrice,
    });

    return NextResponse.json(
      { data: serializeOrder(data), reward: rewardResult },
      { status: 201 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
