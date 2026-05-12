# Order System - Code Cleanup & Architecture Fixes

## Issues Resolved

### 1. **Schema Issue: Missing User Profile Fields**
- **Problem**: Orders stored `customerName` and `phoneNumber` but users table didn't have these fields
- **Solution**: Added `name` and `phone` fields to users table

### 2. **API Over-requesting Data**
- **Problem**: Orders API required 9+ fields from request (`productId`, `product_id`, `quantity`, `customerName`, `phone`, `address`, `city`, `state`, `pincode`)
- **Solution**: Reduced to 3 essential fields: `productId`, `quantity`, `address` (+ optional: `city`, `state`, `pincode`)

### 3. **Frontend-Backend Mismatch**
- **Problem**: OrderForm sent snake_case (`product_id`, `customer_name`, `phone_number`) but API expected camelCase
- **Solution**: Updated OrderForm to send `productId` and removed unnecessary user data from form

### 4. **Customer Data Redundancy**
- **Problem**: Forcing users to re-enter name/phone on every order
- **Solution**: Now fetches from user profile created during signup

### 5. **Debug Code in Production**
- **Problem**: Multiple `console.log` statements and duplicate validation
- **Solution**: Cleaned up all debug logs and removed redundant checks

## Files Changed

### 1. **lib/db/schema.ts**
```diff
export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  email: text('email').unique().notNull(),
  passwordHash: text('password_hash').notNull(),
+ name: text('name'),
+ phone: text('phone'),
  role: text('role').notNull().default('customer'),
  ...
});
```

### 2. **app/api/orders/route.ts** (POST)
**Before**: Validated 9 fields, had duplicate DB calls, debug logs
**After**: 
- Fetches user profile once
- Only requires: `productId`, `quantity`, `address`
- Uses user's stored name/phone as defaults
- Clean, single DB query pattern

### 3. **components/OrderForm.tsx**
**Removed from form**:
- `customer_name` field
- `phone_number` field

**Kept minimal shipping data**:
- `address` (required)
- `city`, `state`, `pincode` (optional)

**Fixed data format**:
- Changed `product_id` → `productId`
- Changed snake_case to camelCase

### 4. **app/api/auth/signup/route.ts**
- Added optional `name` and `phone` parameters
- Stores user profile data during signup

### 5. **app/auth/register/page.tsx**
- Added name field (optional)
- Added phone field (optional)
- Updated form submission to include these fields

### 6. **drizzle/0001_add_user_fields.sql** (NEW)
Migration file to add missing columns:
```sql
ALTER TABLE users ADD COLUMN IF NOT EXISTS name text;
ALTER TABLE users ADD COLUMN IF NOT EXISTS phone text;
```

## Data Flow (Updated)

### Order Creation Flow:
```
1. User signup → name + phone stored in users table
2. User places order → sends only: productId, quantity, address, city, state, pincode
3. API → fetches user profile for customerName & phoneNumber
4. Order created with complete data
```

### Before vs After:
**BEFORE**: 9 request fields, redundant data, API errors on missing fields
**AFTER**: 3-6 request fields, data from user profile, clean architecture

## What You Can Now Do

✅ Start development on clean codebase
✅ Users capture profile on signup (won't lose data)
✅ Order form focused on shipping info only
✅ API is simpler and more maintainable
✅ No redundant database queries
✅ Consistent naming conventions (camelCase)

## Next Steps

1. Run migration: `pnpm drizzle-kit push` (or equivalent for your setup)
2. Test signup flow with name/phone
3. Test order placement - should auto-populate from user profile
4. Frontend can be extended with user profile/settings page later

---

**Status**: Ready for development 🚀
