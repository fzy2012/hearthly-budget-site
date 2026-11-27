// Hearthly sample data: the categories a household budgets with, a month of budgets, savings goals, and a
// believable ledger for the Morgan family. November 2026 is written out by hand; the four months before it are
// grown from the same merchants by a seeded generator, so every visitor sees the same, stable history and the
// trend charts have something real to draw. Amounts are integer cents.

export const EXPENSE_CATEGORIES = [
  { name: 'Housing', color: '#6366f1', icon: 'home' },
  { name: 'Groceries', color: '#16a34a', icon: 'cart' },
  { name: 'Dining Out', color: '#f97316', icon: 'cup' },
  { name: 'Transport', color: '#0284c7', icon: 'car' },
  { name: 'Utilities', color: '#ca8a04', icon: 'bolt' },
  { name: 'Healthcare', color: '#db2777', icon: 'heart' },
  { name: 'Kids & School', color: '#7c3aed', icon: 'book' },
  { name: 'Entertainment', color: '#0891b2', icon: 'play' },
  { name: 'Shopping', color: '#e11d48', icon: 'bag' },
  { name: 'Subscriptions', color: '#64748b', icon: 'refresh' },
  { name: 'Travel', color: '#0d9488', icon: 'plane' },
  { name: 'Personal Care', color: '#c026d3', icon: 'sparkle' },
];

export const INCOME_CATEGORIES = [
  { name: 'Salary', color: '#0b7a5c', icon: 'briefcase' },
  { name: 'Freelance', color: '#2563eb', icon: 'pen' },
  { name: 'Interest & Dividends', color: '#9333ea', icon: 'chart' },
  { name: 'Other Income', color: '#525252', icon: 'plus' },
];

export const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

export function categoryOf(name) {
  return ALL_CATEGORIES.find((c) => c.name === name) ?? { name, color: '#94a3b8', icon: 'dot' };
}

// Monthly budgets in cents, keyed by category. The same plan is the starting point for every month; the family
// can edit any month on the Budgets page and the edit is kept for that month only.
export const DEFAULT_BUDGETS = {
  Housing: 185000,
  Groceries: 88000,
  'Dining Out': 32000,
  Transport: 28000,
  Utilities: 36000,
  Healthcare: 25000,
  'Kids & School': 45000,
  Entertainment: 16000,
  Shopping: 32000,
  Subscriptions: 9500,
  Travel: 55000,
  'Personal Care': 14000,
};

export const DEFAULT_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 1500000, saved: 1124000, due: '2027-06', color: '#0b7a5c', note: 'Six months of essentials, held in a high-yield savings account.' },
  { id: 'g2', name: 'Family trip to Kyoto', target: 480000, saved: 315000, due: '2027-04', color: '#0284c7', note: 'Flights and a week in a machiya townhouse for four, cherry-blossom season.' },
  { id: 'g3', name: "Kids' college (529)", target: 2500000, saved: 986000, due: '2034-09', color: '#7c3aed', note: 'Automatic $350 a month, split between Mia and Noah.' },
  { id: 'g4', name: 'New car down payment', target: 800000, saved: 247500, due: '2027-12', color: '#f97316', note: 'Replacing the 2016 wagon before the next big road trip.' },
];

// November 2026, day by day: [day, type, category, payee, amount in dollars, note]
const NOVEMBER = [
  [1, 'expense', 'Housing', 'Maple Court Properties', 1850.0, 'November rent'],
  [1, 'expense', 'Subscriptions', 'Streamly', 15.49, 'Family plan'],
  [2, 'expense', 'Groceries', 'Green Basket Market', 132.47, 'Weekly shop'],
  [2, 'expense', 'Transport', 'City Transit', 34.0, 'Monthly pass top-up'],
  [3, 'income', 'Salary', 'Northwind Studio', 3412.5, 'Alex — November salary'],
  [3, 'expense', 'Utilities', 'City Power & Light', 96.18, 'Electricity, October use'],
  [4, 'expense', 'Dining Out', 'Noodle House', 42.6, 'Lunch with Sam'],
  [4, 'expense', 'Kids & School', 'Riverside Elementary', 85.0, 'After-school art club'],
  [5, 'income', 'Salary', 'Brightpath Health', 2890.0, 'Jordan — November salary'],
  [5, 'expense', 'Groceries', 'Green Basket Market', 88.23, 'Midweek top-up'],
  [6, 'expense', 'Healthcare', 'Dr. Patel — Dental', 120.0, "Noah's check-up"],
  [6, 'expense', 'Entertainment', 'Cinema City', 38.0, 'Family movie night'],
  [7, 'expense', 'Transport', 'Shell — Route 9', 52.31, 'Fuel'],
  [7, 'expense', 'Shopping', 'Northgate', 64.99, 'Winter boots for Mia'],
  [8, 'expense', 'Groceries', 'Farmers Market — Union Sq', 57.85, 'Vegetables and eggs'],
  [8, 'expense', 'Personal Care', 'The Barber Club', 35.0, "Alex's haircut"],
  [9, 'expense', 'Dining Out', 'Sakura Sushi', 78.4, 'Date night'],
  [9, 'expense', 'Subscriptions', 'Cloudkeep', 9.99, 'Photo storage'],
  [10, 'expense', 'Utilities', 'Aqua Municipal Water', 61.44, 'Water and sewer'],
  [10, 'expense', 'Kids & School', 'Little Kickers Soccer', 110.0, 'Winter league fees'],
  [11, 'income', 'Freelance', 'Freelance — logo project', 450.0, 'Jordan, final invoice'],
  [11, 'expense', 'Groceries', 'Green Basket Market', 121.66, 'Weekly shop'],
  [12, 'expense', 'Transport', 'City Parking', 18.5, 'Downtown parking'],
  [12, 'expense', 'Shopping', 'Bookhaven', 43.27, 'Books for the kids'],
  [13, 'expense', 'Healthcare', 'CVS Pharmacy', 27.84, 'Prescriptions'],
  [13, 'expense', 'Dining Out', 'Burger Barn', 36.25, 'Friday family dinner'],
  [14, 'expense', 'Entertainment', 'Spotify', 16.99, 'Family plan'],
  [14, 'expense', 'Utilities', 'Fiberline Internet', 59.99, 'Broadband'],
  [15, 'income', 'Interest & Dividends', 'High-yield savings', 38.42, 'October interest'],
  [15, 'expense', 'Groceries', 'Green Basket Market', 109.52, 'Weekly shop'],
  [16, 'expense', 'Travel', 'United Airlines', 412.0, 'Kyoto flights — deposit'],
  [16, 'expense', 'Personal Care', 'Glow Studio', 55.0, "Jordan's haircut"],
  [17, 'expense', 'Kids & School', 'Riverside Elementary', 46.5, 'Field trip and lunch account'],
  [17, 'expense', 'Dining Out', 'Noodle House', 28.9, 'Takeout Tuesday'],
  [18, 'expense', 'Transport', 'Shell — Route 9', 48.76, 'Fuel'],
  [18, 'expense', 'Subscriptions', 'The Daily Journal', 12.0, 'News subscription'],
  [19, 'expense', 'Groceries', 'Green Basket Market', 96.31, 'Weekly shop'],
  [19, 'expense', 'Shopping', 'Target', 82.14, 'Household supplies'],
  [20, 'expense', 'Utilities', 'National Grid — Gas', 74.2, 'Heating, October use'],
  [20, 'expense', 'Healthcare', 'Brightpath Optical', 89.0, 'New glasses for Jordan'],
  [21, 'expense', 'Entertainment', 'Riverside Theater', 64.0, 'School play tickets'],
  [21, 'expense', 'Dining Out', 'Sakura Sushi', 91.35, 'Anniversary dinner'],
  [22, 'expense', 'Groceries', 'Farmers Market — Union Sq', 63.4, 'Vegetables and bread'],
  [22, 'expense', 'Travel', 'Booking.com', 96.0, 'Kyoto townhouse — first night'],
  [23, 'expense', 'Kids & School', 'Code Camp Kids', 150.0, 'Winter break camp deposit'],
  [23, 'expense', 'Transport', 'Uber', 23.65, 'Ride to the airport'],
  [24, 'expense', 'Shopping', 'Amazon', 57.43, 'Kitchen organizer and filters'],
  [24, 'expense', 'Dining Out', 'Cafe Luna', 33.8, 'Brunch with the Patels'],
  [25, 'expense', 'Groceries', 'Green Basket Market', 118.9, 'Thanksgiving shop'],
  [25, 'expense', 'Personal Care', 'CVS Pharmacy', 21.36, 'Toiletries'],
  [26, 'expense', 'Dining Out', 'Burger Barn', 29.95, 'Lunch after the game'],
  [26, 'income', 'Other Income', 'Marketplace sale', 65.0, 'Sold the old stroller'],
];

// Merchants the seeded generator draws from for the earlier months.
const POOLS = {
  Groceries: [['Green Basket Market', 78, 148], ['Farmers Market — Union Sq', 38, 74], ['Trader Lane', 45, 92]],
  'Dining Out': [['Noodle House', 24, 48], ['Cafe Luna', 18, 42], ['Burger Barn', 26, 44], ['Sakura Sushi', 55, 96]],
  Transport: [['Shell — Route 9', 42, 58], ['City Transit', 34, 34], ['Uber', 14, 29], ['City Parking', 12, 22]],
  Utilities: [['City Power & Light', 82, 118], ['Aqua Municipal Water', 54, 68], ['Fiberline Internet', 59.99, 59.99], ['National Grid — Gas', 48, 96]],
  Healthcare: [['CVS Pharmacy', 14, 42], ['Dr. Patel — Dental', 95, 140], ['Brightpath Optical', 60, 110]],
  'Kids & School': [['Riverside Elementary', 40, 95], ['Little Kickers Soccer', 85, 110], ['Bookhaven', 22, 48]],
  Entertainment: [['Cinema City', 30, 44], ['Spotify', 16.99, 16.99], ['Riverside Theater', 40, 72]],
  Shopping: [['Target', 38, 96], ['Amazon', 24, 88], ['Northgate', 45, 120]],
  Subscriptions: [['Streamly', 15.49, 15.49], ['Cloudkeep', 9.99, 9.99], ['The Daily Journal', 12, 12]],
  Travel: [['United Airlines', 180, 460], ['Booking.com', 80, 210]],
  'Personal Care': [['The Barber Club', 35, 35], ['Glow Studio', 55, 55], ['CVS Pharmacy', 12, 30]],
  Housing: [['Maple Court Properties', 1850, 1850]],
};

// A tiny deterministic random source, so the generated months never change between visits.
function mulberry32(seed) {
  return function next() {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generatedMonth(year, month, seed) {
  const rnd = mulberry32(seed);
  const rows = [];
  const daysInMonth = new Date(year, month, 0).getDate();
  const ym = `${year}-${String(month).padStart(2, '0')}`;
  rows.push([`${ym}-03`, 'income', 'Salary', 'Northwind Studio', 341250, 'Monthly salary']);
  rows.push([`${ym}-05`, 'income', 'Salary', 'Brightpath Health', 289000, 'Monthly salary']);
  rows.push([`${ym}-15`, 'income', 'Interest & Dividends', 'High-yield savings', 3200 + Math.round(rnd() * 900), 'Monthly interest']);
  if (rnd() > 0.45) rows.push([`${ym}-18`, 'income', 'Freelance', 'Freelance — design work', 30000 + Math.round(rnd() * 30000), 'Side project']);
  const plan = [
    ['Housing', 1, 1], ['Groceries', 5, 6], ['Dining Out', 3, 4], ['Transport', 3, 4], ['Utilities', 4, 4],
    ['Healthcare', 1, 2], ['Kids & School', 2, 3], ['Entertainment', 1, 2], ['Shopping', 2, 3],
    ['Subscriptions', 3, 3], ['Personal Care', 1, 2], ['Travel', 0, 1],
  ];
  for (const [category, min, max] of plan) {
    const count = min + Math.floor(rnd() * (max - min + 1));
    for (let i = 0; i < count; i++) {
      const pool = POOLS[category];
      const [payee, lo, hi] = pool[Math.floor(rnd() * pool.length)];
      const day = 1 + Math.floor(rnd() * daysInMonth);
      const amount = Math.round((lo + rnd() * (hi - lo)) * 100);
      rows.push([`${ym}-${String(day).padStart(2, '0')}`, 'expense', category, payee, amount, '']);
    }
  }
  return rows;
}

let counter = 0;
function toTransaction([date, type, category, payee, amount, note]) {
  counter += 1;
  return { id: `t${counter}`, date, type, category, payee, amount: Math.round(amount), note: note || '' };
}

export function seedTransactions() {
  counter = 0;
  const rows = [];
  for (const [year, month, seed] of [[2026, 6, 60505], [2026, 7, 7101], [2026, 8, 8202], [2026, 9, 9303], [2026, 10, 10404]]) {
    rows.push(...generatedMonth(year, month, seed));
  }
  for (const [day, type, category, payee, dollars, note] of NOVEMBER) {
    rows.push([`2026-11-${String(day).padStart(2, '0')}`, type, category, payee, Math.round(dollars * 100), note]);
  }
  return rows.map(toTransaction).sort((a, b) => (a.date < b.date ? 1 : -1));
}

export const FAMILY = { name: 'The Morgan Family', members: 'Alex, Jordan, Mia (9) and Noah (6)', currency: 'USD' };
