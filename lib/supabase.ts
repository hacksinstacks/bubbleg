// ? Title : Supabase Client Setup and Helpers
// ? Description: This file initializes the Supabase client for both authentication and database operations. It also provides helper functions for common tasks like signing up, signing in, signing out, fetching products, and managing orders. The code includes validation for environment variables and error handling for database operations.
import { createClient } from '@supabase/supabase-js';

// ? 1. Access environment variables for Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

//? 1.1 Validate environment variables
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials in environment variables!');
  console.error('Please add to .env.local:');
  console.error('  NEXT_PUBLIC_SUPABASE_URL');
  console.error('  NEXT_PUBLIC_SUPABASE_ANON_KEY');
  console.error('  SUPABASE_SERVICE_ROLE_KEY (for admin operations)');
}
//? 1.2 Checking for supabase service role key and warning if not set, 
//^ since it is required for admin operations but not for client-side auth operations.
if (!supabaseServiceRoleKey) {
  console.warn('⚠️  SUPABASE_SERVICE_ROLE_KEY not set. Admin operations may not work.');
}
//? 2. Creating Supabase clients for authentication and admin operations
export const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
//? 2.1 Creating an admin client. Ps - where we use the service role key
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
//? 2.1.1 Storing admin client in a separate variable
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
