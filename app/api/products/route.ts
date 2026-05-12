import { NextRequest, NextResponse } from 'next/server';
import { DatabaseAdapter, initializeDatabase } from '@/lib/db-bridge';
import { verifyToken } from '@/lib/jwt';
import { getErrorMessage } from '@/lib/api-error';
console.log('Products API route loaded');
export async function GET() {
  try {
    await initializeDatabase();
    const data = await DatabaseAdapter.getAllProducts();
    return NextResponse.json({ data }, { status: 200 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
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

    const { name, description, price, categoryId, category_id, imageUrl, image_url, stockQuantity, stock_quantity } = await request.json();

    // Support both camelCase and snake_case from frontend
    const finalCategoryId = categoryId || category_id;
    const finalImageUrl = imageUrl || image_url;
    const finalStockQuantity = stockQuantity || stock_quantity || 0;

    if (!name || !price) {
      return NextResponse.json(
        { error: 'Name and price are required' },
        { status: 400 }
      );
    }

    await initializeDatabase();
    
    const data = await DatabaseAdapter.createProduct({
      name,
      description,
      price,
      categoryId: finalCategoryId,
      imageUrl: finalImageUrl,
      stockQuantity: finalStockQuantity,
      createdBy: decoded.userId,
    });

    return NextResponse.json({ data }, { status: 201 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
