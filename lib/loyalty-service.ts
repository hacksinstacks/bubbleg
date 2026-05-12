/**
 * Loyalty Rewards Service
 * Handles loyalty reward calculations and transaction management
 * 
 * Reward Formula: reward = orderAmount * 0.01
 * Example: ₹100 order = ₹1 loyalty reward
 */

import { DatabaseAdapter } from './db-bridge';

export interface LoyaltyRewardInput {
  userId: string;
  orderId: string;
  orderAmount: number; // Amount in smallest currency unit (e.g., paise)
}

export interface CreateRewardResult {
  success: boolean;
  rewardAmount: number;
  transactionId?: string;
  message: string;
}

const REWARD_RATE = 0.01; // 1% of order amount

/**
 * Calculate loyalty reward for an order
 * @param orderAmount - Amount in smallest currency unit
 * @returns Reward amount as a decimal number
 */
export function calculateReward(orderAmount: number): number {
  return orderAmount * REWARD_RATE;
}

/**
 * Create a loyalty reward for an order
 * Safely handles duplicate prevention and transaction creation
 * 
 * @param input - Loyalty reward input
 * @returns Result object with success status and details
 */
export async function createLoyaltyReward(input: LoyaltyRewardInput): Promise<CreateRewardResult> {
  const { userId, orderId, orderAmount } = input;

  try {
    // Check if loyalty reward already exists for this order
    const existingTransaction = await DatabaseAdapter.getLoyaltyTransactionByOrderId(orderId);
    
    if (existingTransaction) {
      return {
        success: false,
        rewardAmount: 0,
        message: 'Loyalty reward already exists for this order',
      };
    }

    // Calculate reward amount
    const rewardAmount = calculateReward(orderAmount);

    // Create loyalty transaction
    const transaction = await DatabaseAdapter.createLoyaltyTransaction({
      userId,
      orderId,
      orderAmount,
      rewardAmount: rewardAmount.toString(),
      rewardType: 'purchase',
    });

    return {
      success: true,
      rewardAmount,
      transactionId: transaction.id,
      message: 'Loyalty reward created successfully',
    };
  } catch (error) {
    console.error('Error creating loyalty reward:', error);
    return {
      success: false,
      rewardAmount: 0,
      message: 'Failed to create loyalty reward',
    };
  }
}

/**
 * Get user's loyalty summary
 * Includes total balance, total earned, and transaction count
 * 
 * @param userId - User ID
 * @returns Loyalty summary object
 */
export async function getUserLoyaltySummary(userId: string) {
  try {
    const transactions = await DatabaseAdapter.getUserLoyaltyTransactions(userId);
    const totalBalance = await DatabaseAdapter.getUserLoyaltyBalance(userId);
    
    // Calculate estimated Solana equivalent (for MVP, this is just the balance)
    // In future, this can fetch actual Solana conversion rates
    const estimatedSolanaReward = totalBalance;

    return {
      totalBalance,
      totalEarned: transactions.length,
      estimatedSolanaReward,
      transactionCount: transactions.length,
      recentTransactions: transactions.slice(0, 10), // Last 10 transactions
    };
  } catch (error) {
    console.error('Error getting loyalty summary:', error);
    throw error;
  }
}
