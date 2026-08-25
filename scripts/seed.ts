#!/usr/bin/env node

/**
 * Seed Database with Sample Data + Admin User
 */

import { config } from "dotenv";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

// Load env from .env.local
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
config({ path: resolve(__dirname, "../.env.local") });

import { initializeDatabase, closeDatabase } from "../lib/db/index";
import { DatabaseAdapter } from "../lib/db/adapter";
import bcryptjs from "bcryptjs";

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

function errorMessageIncludes(error: unknown, text: string) {
  return getErrorMessage(error).includes(text);
}

async function seedDatabase() {
  console.log("🌱 Seeding database with sample data...\n");

  try {
    // Initialize database
    await initializeDatabase();
    const dbInfo = DatabaseAdapter.getInfo();
    console.log(
      `📊 Using ${dbInfo.isLocal ? "Local PostgreSQL" : "Supabase"} database\n`,
    );

    // Create admin user
    console.log("👤 Creating admin user...");
    const passwordHash = await bcryptjs.hash("123456", 10);

    try {
      await DatabaseAdapter.createUser({
        email: "hacksinstacks@gmail.com",
        passwordHash: passwordHash,
        role: "admin",
      });
      console.log("   ✓ Admin created");
      console.log(`   📧 Email: hacksinstacks@gmail.com`);
      console.log(`   🔑 Password: 123456\n`);
    } catch (err: unknown) {
      if (errorMessageIncludes(err, "unique")) {
        console.log("   ⚠️  Admin already exists\n");
      } else {
        throw err;
      }
    }

    // Create sample categories
    console.log("📁 Creating categories...");
    const categories = [];

    const catNames = ["Groceries", "Spices", "Household"];
    for (const name of catNames) {
      try {
        const cat = await DatabaseAdapter.createCategory({
          name,
          description: `${name} category`,
          imageUrl: null,
          createdBy: null,
        });
        categories.push(cat);
        console.log(`   ✓ ${name} created`);
      } catch (err: unknown) {
        if (!errorMessageIncludes(err, "unique")) throw err;
      }
    }
    console.log();

    // Create sample products
    console.log("🛍️  Creating products...");
    const products = [
      { name: "Organic Wheat", price: 250, cat: 0, qty: 100 },
      { name: "Rice", price: 150, cat: 0, qty: 150 },
      { name: "Turmeric", price: 120, cat: 1, qty: 50 },
      { name: "Cumin Seeds", price: 100, cat: 1, qty: 75 },
      { name: "Dish Soap", price: 80, cat: 2, qty: 200 },
      { name: "Cleaning Powder", price: 60, cat: 2, qty: 250 },
    ];

    for (const prod of products) {
      try {
        await DatabaseAdapter.createProduct({
          name: prod.name,
          description: `${prod.name} product`,
          price: prod.price,
          categoryId: categories[prod.cat]?.id,
          imageUrl: null,
          stockQuantity: prod.qty,
          createdBy: null,
        });
        console.log(`   ✓ ${prod.name} created`);
      } catch (err: unknown) {
        if (!errorMessageIncludes(err, "unique")) throw err;
      }
    }

    // Create sample customer user
    console.log("👥 Creating customer user...");
    let customerUser;
    const customerPasswordHash = await bcryptjs.hash("password123", 10);

    try {
      customerUser = await DatabaseAdapter.createUser({
        email: "customer@bubble-g.com",
        passwordHash: customerPasswordHash,
        name: "Rajesh Kumar",
        phone: "9876543210",
        role: "customer",
      });
      console.log("   ✓ Customer created");
      console.log(`   📧 Email: customer@bubble-g.com`);
      console.log(`   🔑 Password: password123`);
      console.log(`   👤 Name: Rajesh Kumar\n`);
    } catch (err: unknown) {
      if (errorMessageIncludes(err, "unique")) {
        console.log("   ⚠️  Customer already exists\n");
        // Try to fetch existing customer
        const existingCustomer = await DatabaseAdapter.getUserByEmail(
          "customer@bubble-g.com",
        );
        customerUser = existingCustomer;
      } else {
        throw err;
      }
    }

    // Create sample orders with loyalty transactions
    if (customerUser) {
      console.log("📦 Creating sample orders...");

      const allProducts = await DatabaseAdapter.getAllProducts();

      const orderData = [
        { productIdx: 0, quantity: 2, amount: 500 }, // Organic Wheat x2 = ₹500
        { productIdx: 1, quantity: 3, amount: 450 }, // Rice x3 = ₹450
        { productIdx: 2, quantity: 1, amount: 120 }, // Turmeric x1 = ₹120
      ];

      for (const ord of orderData) {
        try {
          if (!allProducts[ord.productIdx]) continue;

          const product = allProducts[ord.productIdx];
          const order = await DatabaseAdapter.createOrder({
            customerId: customerUser.id,
            productId: product.id,
            quantity: ord.quantity,
            totalPrice: ord.amount,
            customerName: customerUser.name || "Rajesh Kumar",
            phoneNumber: customerUser.phone || "9876543210",
            address: "123 Main Street",
            city: "Bangalore",
            state: "Karnataka",
            pincode: "560001",
            status: "delivered",
          });

          // Create loyalty transaction
          const rewardAmount = (ord.amount * 0.01).toFixed(2);
          await DatabaseAdapter.createLoyaltyTransaction({
            userId: customerUser.id,
            orderId: order.id,
            orderAmount: ord.amount,
            rewardAmount,
            rewardType: "purchase",
          });

          console.log(
            `   ✓ Order created: ${product.name} x${ord.quantity} = ₹${ord.amount} (+₹${rewardAmount} reward)`,
          );
        } catch (err: unknown) {
          console.log(`   ⚠️  Order skipped: ${getErrorMessage(err)}`);
        }
      }
      console.log();
    }

    console.log("\n✅ Database seeded!\n");
    console.log("📋 Summary:");
    console.log("   • 1 admin user (hacksinstacks@gmail.com / 123456)");
    console.log("   • 1 customer user (customer@bubble-g.com / password123)");
    console.log("   • 3 categories");
    console.log("   • 6 products");
    console.log("   • 3 sample orders with loyalty rewards\n");
    console.log("🚀 Next:\n   npm run dev\n");
    console.log("💡 Test the profile/rewards API:");
    console.log("   1. Login as customer@bubble-g.com / password123");
    console.log("   2. Visit /customer/profile to see loyalty dashboard\n");
  } catch (error) {
    console.error("❌ Seed error:", error);
    process.exit(1);
  } finally {
    await closeDatabase();
  }
}

seedDatabase();
