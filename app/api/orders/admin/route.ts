import { NextRequest, NextResponse } from 'next/server';
import { DatabaseAdapter, initializeDatabase } from '@/lib/db-bridge';
import { verifyToken } from '@/lib/jwt';
import { getErrorMessage } from '@/lib/api-error';
import { serializeOrder } from '@/lib/api-serializers';

const allowedStatuses = new Set(['pending', 'confirmed', 'shipped', 'delivered']);

export async function GET(request: NextRequest) {
  try {
    // Verify admin token
    const token = request.cookies.get('admin_token')?.value;
    const decoded = verifyToken(token || '');

    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    await initializeDatabase();
    const data = await DatabaseAdapter.getAllOrders();

    return NextResponse.json({ data: data.map(serializeOrder) }, { status: 200 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Verify admin token
    const token = request.cookies.get('admin_token')?.value;
    const decoded = verifyToken(token || '');

    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { orderId, order_id, status } = await request.json();
    const finalOrderId = orderId || order_id;

    if (!finalOrderId || !status) {
      return NextResponse.json(
        { error: 'Order ID and status are required' },
        { status: 400 }
      );
    }

    if (!allowedStatuses.has(status)) {
      return NextResponse.json(
        { error: 'Invalid order status' },
        { status: 400 }
      );
    }

    await initializeDatabase();
    const data = await DatabaseAdapter.updateOrder(finalOrderId, { status });

    return NextResponse.json({ data: serializeOrder(data) }, { status: 200 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
