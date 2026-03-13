# Propsoch Backend Assignment: Splitwise MVP

A robust, transaction-safe backend MVP for a Splitwise clone, built using Node.js, Express, Sequelize, and PostgreSQL. 

## Quick Start & Setup

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install

## Environment Setup:

Create a .env file in the root directory and add your local PostgreSQL credentials:


Code snippet
SERVER_PORT=3000
DB_DIALECT=postgres
DB_HOST=localhost
DB_USER=your_postgres_username
DB_PASS=your_postgres_password
DB_NAME=splitwise_mvp
Run the Application:

Bash
npm run dev
Note: Sequelize is configured to automatically sync and generate the Users, Expenses, Expense_Splits, and Balances tables upon starting the server. No manual SQL scripts are required.

## Database Architecture

To ensure high-speed lookups and prevent expensive aggregate queries every time a user checks their dashboard, the MVP utilizes four core relational tables:

Users: Stores account details and preferences.

Expenses: Records the overarching event metadata (e.g., "Dinner at Joe's", Date, Total Value).

ExpenseSplits: A junction table recording exactly how the specific expense is divided among members (Amount Paid vs. Amount Owed).

Balances (The Ledger): A continuous, high-speed ledger representing the simplified net owed amount between any two specific users. This allows GET /balances to operate at O(1) complexity.

## API Endpoints Implemented
As per the MVP constraints, the bolded use cases have been implemented. The core financial logic is wrapped in Database Transactions to ensure data integrity. Auth is simulated via a user-id header as instructed.

Users:

POST /users - Create a new user (passwords securely hashed via bcrypt).

GET /users/profile - View profile.

PUT /users/profile - Update email and default currency.

DELETE /users/profile - Delete account (with financial safety guardrails).

Expenses:

POST /expenses - Add a new expense, distribute splits, and dynamically update the continuous balance ledger safely via SQL Transactions.

GET /expenses/:id - View an expense and its exact splits.

PUT /expenses/:id - Update expense metadata.

DELETE /expenses/:id - Delete an expense.

Balances:

GET /balances - View a formatted report of friends who owe the user, and friends the user owes.

