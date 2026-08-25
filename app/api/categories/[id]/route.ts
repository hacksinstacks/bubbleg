import { NextRequest, NextResponse } from 'next/server';
import { DatabaseAdapter, initializeDatabase } from '@/lib/db-bridge';
import { verifyToken } from '@/lib/jwt';
import { getErrorMessage } from '@/lib/api-error';
import { serializeCategory } from '@/lib/api-serializers';
import type { Category } from '@/lib/db/schema';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    await initializeDatabase();

    const data = await DatabaseAdapter.getCategoryById(id);

    if (!data) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ data: serializeCategory(data) }, { status: 200 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const { name, description, imageUrl, image_url } = await request.json();

    await initializeDatabase();

    const updateData = {
      name,
      description,
      imageUrl: imageUrl ?? image_url,
    };

    const data = await DatabaseAdapter.updateCategory(
      id,
      Object.fromEntries(
        Object.entries(updateData).filter(([, value]) => value !== undefined)
      ) as Partial<Category>
    );

    return NextResponse.json({ data: serializeCategory(data) }, { status: 200 });
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    await initializeDatabase();

    await DatabaseAdapter.deleteCategory(id);

    return NextResponse.json(
      { message: 'Category deleted successfully' },
      { status: 200 }
    );
  } catch (error: unknown) {
    return NextResponse.json(
      { error: getErrorMessage(error) },
      { status: 500 }
    );
  }
}
