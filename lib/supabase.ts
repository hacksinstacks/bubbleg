import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

// Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials in environment variables!');
  console.error('Please add to .env.local:');
  console.error('  NEXT_PUBLIC_SUPABASE_URL');
  console.error('  NEXT_PUBLIC_SUPABASE_ANON_KEY');
  console.error('  SUPABASE_SERVICE_ROLE_KEY (for admin operations)');
}

if (!supabaseServiceRoleKey) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY not set. Admin operations may not work.');
}

export const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

export const supabaseAdmin = createClient(
  supabaseUrl,
  supabaseServiceRoleKey || supabaseAnonKey,
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  }
);

export const supabase = supabaseAdmin;

// Auth helpers
export const signUp = async (email: string, password: string) => {
  return await supabaseAuth.auth.signUp({ email, password });
};

export const signIn = async (email: string, password: string) => {
  return await supabaseAuth.auth.signInWithPassword({ email, password });
};

export const signOut = async () => {
  return await supabaseAuth.auth.signOut();
};

export const getCurrentUser = async () => {
  const { data: { user } } = await supabaseAuth.auth.getUser();
  return user;
};

// Database helpers
export const getProducts = async () => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};

export const getProductById = async (id: string) => {
  const { data, error } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
};

interface OrderInsert {
  customer_id: string;
  product_id: string;
  quantity: number;
  total_price: number;
  customer_name: string;
  phone_number: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  status?: string;
}

export const createOrder = async (orderData: OrderInsert) => {
  const { data, error } = await supabase
    .from('orders')
    .insert([orderData])
    .select()
    .single();
  if (error) throw error;
  return data;
};

export const getUserOrders = async (userId: string) => {
  const { data, error } = await supabase
    .from('orders')
    .select('*')
    .eq('customer_id', userId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data;
};
