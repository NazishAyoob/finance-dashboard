import { subDays, subMonths, format } from "date-fns";

const categories = ["Food & Dining", "Transport", "Shopping", "Entertainment", "Health", "Utilities", "Freelance", "Salary", "Investments", "Rent"];

const categoryColors = {
  "Food & Dining": "#f97316",
  "Transport": "#3b82f6",
  "Shopping": "#a855f7",
  "Entertainment": "#ec4899",
  "Health": "#10b981",
  "Utilities": "#f59e0b",
  "Freelance": "#06b6d4",
  "Salary": "#22c55e",
  "Investments": "#6366f1",
  "Rent": "#ef4444",
};

const categoryIcons = {
  "Food & Dining": "🍜",
  "Transport": "🚇",
  "Shopping": "🛍️",
  "Entertainment": "🎬",
  "Health": "💊",
  "Utilities": "⚡",
  "Freelance": "💻",
  "Salary": "💰",
  "Investments": "📈",
  "Rent": "🏠",
};

const merchants = {
  "Food & Dining": ["Swiggy", "Zomato", "Cafe Coffee Day", "McDonald's", "Subway", "Local Dhaba"],
  "Transport": ["Ola", "Uber", "Metro Card", "Rapido", "IndiGo Airlines"],
  "Shopping": ["Amazon", "Flipkart", "Myntra", "H&M", "Zara", "D-Mart"],
  "Entertainment": ["Netflix", "Spotify", "BookMyShow", "Steam", "Disney+"],
  "Health": ["Apollo Pharmacy", "1mg", "Practo", "Gym Membership"],
  "Utilities": ["Airtel Broadband", "BESCOM", "BWSSB", "LPG Cylinder"],
  "Freelance": ["Upwork Client", "Fiverr", "Direct Client - Web Dev", "Design Project"],
  "Salary": ["Employer - Monthly Salary", "Bonus Credit"],
  "Investments": ["Zerodha SIP", "Groww MF", "SBI RD"],
  "Rent": ["House Rent", "Parking Charges"],
};

let idCounter = 1;

function makeTransaction(date, category, type) {
  const isIncome = type === "income";
  let amount;
  if (category === "Salary") amount = 65000 + Math.floor(Math.random() * 10000);
  else if (category === "Freelance") amount = 8000 + Math.floor(Math.random() * 20000);
  else if (category === "Investments") amount = 2000 + Math.floor(Math.random() * 8000);
  else if (category === "Rent") amount = 12000 + Math.floor(Math.random() * 3000);
  else if (category === "Utilities") amount = 500 + Math.floor(Math.random() * 1500);
  else if (category === "Food & Dining") amount = 200 + Math.floor(Math.random() * 1800);
  else if (category === "Transport") amount = 100 + Math.floor(Math.random() * 800);
  else amount = 300 + Math.floor(Math.random() * 3000);

  const merchantList = merchants[category];
  const merchant = merchantList[Math.floor(Math.random() * merchantList.length)];

  return {
    id: `txn_${String(idCounter++).padStart(4, "0")}`,
    date: format(date, "yyyy-MM-dd"),
    amount,
    category,
    type,
    merchant,
    note: "",
  };
}

function generateTransactions() {
  const txns = [];
  const today = new Date();

  // Generate 6 months of data
  for (let m = 5; m >= 0; m--) {
    const base = subMonths(today, m);

    // Salary always 1st
    txns.push(makeTransaction(new Date(base.getFullYear(), base.getMonth(), 1), "Salary", "income"));

    // Freelance random
    if (Math.random() > 0.3) {
      txns.push(makeTransaction(new Date(base.getFullYear(), base.getMonth(), 10 + Math.floor(Math.random() * 10)), "Freelance", "income"));
    }

    // Rent always 3rd
    txns.push(makeTransaction(new Date(base.getFullYear(), base.getMonth(), 3), "Rent", "expense"));

    // Utilities
    txns.push(makeTransaction(new Date(base.getFullYear(), base.getMonth(), 5 + Math.floor(Math.random() * 5)), "Utilities", "expense"));

    // Investments
    txns.push(makeTransaction(new Date(base.getFullYear(), base.getMonth(), 7), "Investments", "expense"));

    // Random expenses - 8 to 14 per month
    const expenseCount = 8 + Math.floor(Math.random() * 7);
    const expCats = ["Food & Dining", "Transport", "Shopping", "Entertainment", "Health"];
    for (let i = 0; i < expenseCount; i++) {
      const cat = expCats[Math.floor(Math.random() * expCats.length)];
      const day = 1 + Math.floor(Math.random() * 27);
      txns.push(makeTransaction(new Date(base.getFullYear(), base.getMonth(), day), cat, "expense"));
    }
  }

  return txns.sort((a, b) => new Date(b.date) - new Date(a.date));
}

export const INITIAL_TRANSACTIONS = generateTransactions();
export { categoryColors, categoryIcons, categories };
