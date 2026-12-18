# SpendWise — Personal Expense & Budget Tracker (MERN Stack)

**SpendWise** is a clean, lightweight full-stack personal expense and budget tracker built with **MongoDB, Express.js, React.js, and Node.js**. It helps users log daily expenses, filter spending by category or month, and track remaining monthly budget at a glance.

---

## Features & Functionality

- **Add, Edit & Delete Expenses**: Full CRUD workflow with title, amount, category (`Food`, `Transport`, `Bills`, `Shopping`, `Health`, `Other`), date, and optional notes.
- **Monthly Budget & Summary**: View total spent, editable monthly budget remaining (with over-budget alert), top spending category, and category-wise percentage bars.
- **Search & Filters**: Filter expenses by keyword search, category, or month (`YYYY-MM`).
- **Validation & Error Handling**: Both client-side and Mongoose/Express server-side validation (`amount > 0`, required fields, valid ObjectId check) with clear JSON error responses.
- **Zero-Config Local Mode**: Supports MongoDB Atlas / local `mongod` via `MONGO_URI` and an automatic `mongodb-memory-server` mode (`USE_MEMORY_DB=true`) with sample seed data.

---

## Technologies Used

- **Frontend**: React 18, Vite, Fetch API, Custom CSS
- **Backend**: Node.js, Express.js, Mongoose, CORS, dotenv
- **Database**: MongoDB (`MONGO_URI` or `mongodb-memory-server`)
- **Testing**: Node.js built-in test runner (`node --test`), Supertest

---

## Application Architecture

```text
spendwise-expense-tracker/
├── client/                     # React.js frontend (Vite)
│   └── src/
│       ├── api/expensesApi.js  # Fetch wrapper for /api/expenses
│       ├── components/         # SummaryCards, ExpenseForm, ExpenseList
│       ├── App.jsx             # Main state & handlers
│       └── index.css           # Clean responsive layout
├── server/                     # Node.js + Express REST API
│   ├── src/
│   │   ├── config/db.js        # MongoDB / in-memory DB connector
│   │   ├── models/Expense.js   # Mongoose Expense schema
│   │   ├── controllers/        # expenseController.js (CRUD + summary)
│   │   ├── routes/             # expenseRoutes.js
│   │   ├── middleware/         # errorHandler.js
│   │   ├── utils/              # seed.js, seedCli.js
│   │   ├── app.js              # Express app factory
│   │   └── server.js           # Server entry point
│   └── tests/expense.test.js   # Supertest integration tests
└── README.md
```

---

## Setup & Installation

```bash
git clone https://github.com/SAYALITADAGE/spendwise-expense-tracker.git
cd spendwise-expense-tracker
npm run install:all
```

Copy `server/.env.example` to `server/.env`:
- To use **MongoDB Atlas / local MongoDB**, set `MONGO_URI=...` and `USE_MEMORY_DB=false`, then run `npm run seed`.
- To run **without installing MongoDB**, set `USE_MEMORY_DB=true` (sample expenses seed automatically on startup).

---

## Running the Application

Open two terminals in `spendwise-expense-tracker`:

**Terminal 1 — Backend API (`http://localhost:5000`):**
```bash
npm run dev:server
```

**Terminal 2 — React Frontend (`http://localhost:5173`):**
```bash
npm run dev:client
```

---

## API Reference

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Server & database connectivity check |
| `GET` | `/api/expenses` | List expenses (filters: `category`, `month`, `search`) |
| `GET` | `/api/expenses/summary` | Total spent, count, top category, category breakdown |
| `POST` | `/api/expenses` | Create an expense |
| `PUT` | `/api/expenses/:id` | Update an expense |
| `DELETE` | `/api/expenses/:id` | Delete an expense |

---

## Testing & Known Limitations

Run automated API integration tests:
```bash
npm test
```
All **5 integration tests** in `server/tests/expense.test.js` verify:
- `/api/health` API and MongoDB connectivity
- Validation rejections (`amount <= 0`, malformed `ObjectId`)
- Update edge cases (`date: null`, `category: null`, empty/whitespace category returning `400`)
- Keyword search (`?search=...`) and invalid month filter rejection (`?month=bad-month` returning `400`)
- Full Expense CRUD, category filtering, and `/api/expenses/summary` totals

**Known Limitations:**
- Single-user demo without authentication; the monthly budget limit is stored in browser state rather than persisted to MongoDB.
- Returns all matching expenses in one list without pagination.

---

## Screenshots

**Summary & Category Breakdown:**
![SpendWise Summary](docs/spendwise-summary-no-taskbar.png)

**Add Expense & Filtered Expenses Table:**
![SpendWise Dashboard](docs/spendwise-dashboard-no-taskbar.png)


---

## AI Development Experience (Code0 VS Code Extension)

During development in VS Code, I used the **Code0 / CodeZero (`frigga.code0`)** extension across 4 specific tasks and independently verified every output:

1. **Task 1 — Mongoose Schema & Validation Edge-Case Review (`server/src/models/Expense.js`)**
   - *How Code0 helped:* Reviewed the `Expense` schema constraints (`title`, `amount`, `category`, `date`, `notes`, compound index) and flagged edge cases in controller coercion (`date: null` resolving to `1970-01-01` via `new Date(null)`, and `category: null` bypassing enum checks on updates).
   - *Independently verified:* Inspected `createExpense` and `updateExpense` in `server/src/controllers/expenseController.js` line-by-line to confirm how `req.body` values were passed into Mongoose.
   - *Outcome:* Identified real update-path validation gaps before writing the fix.

2. **Task 2 — Fixing Update Validation Edge Cases (`server/src/controllers/expenseController.js`)**
   - *How Code0 helped:* Updated `updateExpense` to explicitly throw a `400 AppError` when `date === null` or when `category` is `null`, empty, or whitespace-only, and added matching test cases.
   - *Independently verified:* Read the diff in `expenseController.js` and ran `npm test` in `server/` to verify all 4 tests passed.
   - *Outcome:* Prevented silent `1970-01-01` date corruption and invalid null/empty category updates on `PUT /api/expenses/:id`.

3. **Task 3 — Adding Conditional "Clear" Filter Button (`client/src/components/ExpenseList.jsx`, `client/src/App.jsx`)**
   - *How Code0 helped:* Added `hasActiveFilters` detection and a `Clear` button in `ExpenseList.jsx` wired to `handleClearFilters` in `App.jsx` so users can reset search, category, and month filters in one click.
   - *Independently verified:* Reviewed the component props and ran `npm run build` (`vite build`) in `client/` to confirm zero bundle or syntax errors.
   - *Outcome:* Cleaner filtering UX where the `Clear` button only renders when at least one filter is active.

4. **Task 4 — Expanding Integration Tests for Search & Month Filters (`server/tests/expense.test.js`)**
   - *How Code0 helped:* Added an integration test covering keyword search (`?search=...` matching notes) and invalid month format rejection (`?month=bad-month` returning HTTP `400`).
   - *Independently verified:* Executed `npm test` independently and confirmed all **5/5 tests** passed with `0` failures and `0` skipped tests.
   - *Outcome:* Full test coverage across CRUD, summary calculations, update validation, keyword search, and query parameter validation.
