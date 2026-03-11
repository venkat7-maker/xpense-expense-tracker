# Xpense - Professional Expense Tracker

Xpense is a full-stack financial management application designed to provide users with a clean, intuitive, and secure way to track their personal finances. Built with a modern tech stack, it offers real-time analytics, budget management, and detailed expense tracking.

## 🚀 Features

- **Intuitive Dashboard**: At-a-glance view of total balance, monthly spending, and category-wise breakdowns.
- **Detailed Expense Tracking**: Easily log, categorize, and manage daily expenses with support for recurring transactions.
- **Budget Management**: Set monthly limits for specific categories and monitor progress with visual indicators.
- **Advanced Analytics**: Interactive charts and insights to visualize spending patterns over time.
- **Secure Authentication**: JWT-based user authentication with secure password hashing.
- **Data Export**: Export your financial data to CSV for external analysis.
- **Responsive Design**: Fully optimized for both desktop and mobile viewing.

## 🛠 Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS, Lucide React, Recharts, Framer Motion.
- **Backend**: Node.js, Express, JWT (JSON Web Tokens), Bcryptjs.
- **Database**: SQLite (via `better-sqlite3`) for lightweight and fast data persistence.
- **Security**: Helmet, Express Rate Limit, Zod (Validation), CORS.

## 🔐 Authentication Flow

1. **Registration**: User provides username, email, and password. Passwords are hashed using Bcrypt before storage.
2. **Login**: User provides credentials. The backend verifies the password and issues a signed JWT.
3. **Session Management**: The JWT is stored in `localStorage` and sent in the `Authorization` header for all protected API requests.
4. **Authorization**: Middleware on the backend verifies the JWT and attaches the user identity to the request object.

## 🛡 Security Practices

- **Parameterized Queries**: All database interactions use prepared statements to prevent SQL injection.
- **Input Validation**: Strict schema validation using Zod on both frontend and backend.
- **Secure Headers**: Helmet integration to set various security-related HTTP headers.
- **Rate Limiting**: Protection against brute-force attacks on authentication and API routes.
- **Error Handling**: Centralized error management that hides sensitive stack traces in production.
- **Data Isolation**: Users can only access, modify, or delete their own financial records.

## 📂 Project Structure

```text
├── server/               # Backend source code
│   ├── controllers/      # Route handlers
│   ├── middleware/       # Security and validation logic
│   ├── models/           # Database schema and connection
│   └── routes/           # API route definitions
├── src/                  # Frontend source code
│   ├── components/       # Reusable UI components
│   ├── pages/            # Main application views
│   ├── services/         # API interaction logic
│   └── AuthContext.tsx   # Global authentication state
├── server.ts             # Express server entry point
└── database.db           # SQLite database file
```

## ⚙️ Setup Instructions

### Prerequisites
- Node.js (v18+)
- npm or yarn

### Installation
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root directory (see Environment Variables).

### Running the Application
- **Development**:
  ```bash
  npm run dev
  ```
- **Production Build**:
  ```bash
  npm run build
  npm start
  ```

## 🔑 Environment Variables

The following environment variables are required for the application to run securely:

- `JWT_SECRET`: A strong, unique string used to sign authentication tokens.
- `NODE_ENV`: Set to `production` in live environments to enable optimizations and security hardening.

## 📈 Future Improvements

- **Multi-Currency Support**: Allow users to track expenses in different currencies with real-time conversion.
- **Receipt Scanning**: AI-powered OCR to automatically extract data from receipt images.
- **Bank Integration**: Securely connect bank accounts for automatic transaction syncing.
- **Collaborative Budgets**: Shared budget tracking for households or teams.

---
*Built with precision and care for financial clarity.*
