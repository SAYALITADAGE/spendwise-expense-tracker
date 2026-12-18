import { Expense } from '../models/Expense.js';

export async function seedDatabase({ forceReset = false } = {}) {
  if (forceReset) {
    await Expense.deleteMany({});
  } else if ((await Expense.countDocuments()) > 0) {
    return { seeded: false };
  }

  const today = new Date();
  const daysAgo = (n) => new Date(today.getTime() - n * 24 * 60 * 60 * 1000);

  await Expense.create([
    {
      title: 'Grocery & Vegetables',
      amount: 650,
      category: 'Food',
      date: daysAgo(1),
      notes: 'Weekly supermarket run',
    },
    {
      title: 'Metro Card Recharge',
      amount: 300,
      category: 'Transport',
      date: daysAgo(2),
      notes: 'Daily commute pass',
    },
    {
      title: 'Internet Wi-Fi Bill',
      amount: 799,
      category: 'Bills',
      date: daysAgo(3),
      notes: 'Monthly broadband plan',
    },
    {
      title: 'Lunch with Team',
      amount: 420,
      category: 'Food',
      date: daysAgo(4),
      notes: 'Cafe meal',
    },
    {
      title: 'Pharmacy & Vitamins',
      amount: 280,
      category: 'Health',
      date: daysAgo(5),
      notes: '',
    },
    {
      title: 'USB-C Laptop Cable',
      amount: 550,
      category: 'Shopping',
      date: daysAgo(6),
      notes: 'Replacement charger cable',
    },
  ]);

  return { seeded: true, count: 6 };
}
