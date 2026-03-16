# AI Expense Tracker

A full-stack expense tracking app that uses AI to parse natural language input. Type something like *"Spent 850 on lunch with client at Taj"* and the AI automatically extracts the amount, category, description, and merchant.

## Demo

**[Click me to see the video](https://www.youtube.com/shorts/iHMjrYQB_1A)**

## Tech Stack

- **Mobile:** React Native, Expo, TypeScript
- **Backend:** Node.js, Express, TypeScript
- **Database:** SQLite (better-sqlite3)
- **AI:** Groq API (LLaMA 3.1 70B)

## Project Structure

```
ai-expense-tracker/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express server entry point
│   │   ├── database/index.ts     # SQLite setup & CRUD operations
│   │   ├── services/aiParser.ts  # Groq AI expense parsing service
│   │   └── routes/expenses.ts    # REST API endpoints
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
├── mobile/
│   ├── App.tsx
│   ├── src/
│   │   ├── screens/ExpenseTrackerScreen.tsx  # Main app screen
│   │   ├── components/
│   │   │   ├── ExpenseInput.tsx    # Text input + submit button
│   │   │   ├── SuccessCard.tsx     # Animated success feedback
│   │   │   └── ExpenseItem.tsx     # Expense list item with delete
│   │   ├── services/api.ts        # API client with timeout handling
│   │   └── types/index.ts         # TypeScript interfaces
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js 18+
- npm
- Expo CLI (`npm install -g expo-cli`)
- A Groq API key (free at [console.groq.com](https://console.groq.com))

### Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env and add your GROQ_API_KEY
npm run dev
```

The server starts on `http://localhost:3000`.

### Mobile

```bash
cd mobile
npm install
npm start
# Scan the QR code with Expo Go (iOS/Android)
```

> **Note:** If running on a physical device, update `API_BASE_URL` in `mobile/src/services/api.ts` to your machine's local IP address (e.g., `http://192.168.1.100:3000`).

## API Endpoints


| Method | Endpoint            | Description                      |
| ------ | ------------------- | -------------------------------- |
| GET    | `/health`           | Health check                     |
| POST   | `/api/expenses`     | Add expense via natural language |
| GET    | `/api/expenses`     | List all expenses (newest first) |
| DELETE | `/api/expenses/:id` | Delete an expense                |


### Example Request

```bash
curl -X POST http://localhost:3000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"input": "Spent 850 on lunch at Taj Hotel"}'
```

## AI Prompt Design

The system uses a structured prompt that instructs the LLM to extract expense data into a strict JSON schema. Key design choices:

- **Low temperature (0.1)** for consistent, deterministic outputs
- **Strict category list** to keep categorization predictable
- **Fallback to "Other"** category if AI returns an unrecognized category
- **Error handling** for inputs missing an amount or unparseable text
- **JSON-only response** format to avoid parsing issues

## Supported Categories


| Emoji | Category          |
| ----- | ----------------- |
| 🍔    | Food & Dining     |
| 🚗    | Transport         |
| 🛒    | Shopping          |
| 📺    | Entertainment     |
| 📄    | Bills & Utilities |
| 💊    | Health            |
| ✈️    | Travel            |
| 📦    | Other             |


## AI Tools Used

- **Cursor (Claude):** Used for scaffolding the full project, writing all backend and mobile code, debugging TypeScript errors, and generating this README.

## License

MIT - Feel free to use this for your own projects!