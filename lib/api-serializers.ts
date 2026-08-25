type ApiRecord = Record<string, unknown>;

function isRecord(value: unknown): value is ApiRecord {
  return typeof value === 'object' && value !== null;
}

function serializeDate(value: unknown) {
  return value instanceof Date ? value.toISOString() : value;
}

export function serializeCategory<T>(category: T): T {
  if (!isRecord(category)) {
    return category;
  }

  return {
    ...category,
    image_url: category.imageUrl ?? category.image_url ?? null,
    created_by: category.createdBy ?? category.created_by ?? null,
    created_at: serializeDate(category.createdAt ?? category.created_at),
    updated_at: serializeDate(category.updatedAt ?? category.updated_at),
  } as T;
}

export function serializeProduct<T>(product: T): T {
  if (!isRecord(product)) {
    return product;
  }

  const category = isRecord(product.category)
    ? serializeCategory(product.category)
    : product.category;

  return {
    ...product,
    category_id: product.categoryId ?? product.category_id ?? null,
    image_url: product.imageUrl ?? product.image_url ?? null,
    stock_quantity: product.stockQuantity ?? product.stock_quantity ?? 0,
    created_by: product.createdBy ?? product.created_by ?? null,
    created_at: serializeDate(product.createdAt ?? product.created_at),
    updated_at: serializeDate(product.updatedAt ?? product.updated_at),
    category,
  } as T;
}

export function serializeOrder<T>(order: T): T {
  if (!isRecord(order)) {
    return order;
  }

  const product = isRecord(order.product)
    ? serializeProduct(order.product)
    : order.product;

  return {
    ...order,
    customer_id: order.customerId ?? order.customer_id ?? null,
    product_id: order.productId ?? order.product_id ?? null,
    total_price: order.totalPrice ?? order.total_price ?? 0,
    customer_name: order.customerName ?? order.customer_name ?? '',
    phone_number: order.phoneNumber ?? order.phone_number ?? '',
    created_at: serializeDate(order.createdAt ?? order.created_at),
    updated_at: serializeDate(order.updatedAt ?? order.updated_at),
    product,
    products: product ?? order.products,
  } as T;
}
