import Groq from 'groq-sdk';

export interface ParsedExpense {
  amount: number;
  currency: string;
  category: string;
  description: string;
  merchant: string | null;
}

export interface ParseError {
  error: string;
  amount: null;
}

const SYSTEM_PROMPT = `You are an expense parser. Extract expense information from natural language input.

RULES:
1. Extract the amount as a number (no currency symbols)
2. Default currency is INR unless explicitly mentioned (USD, EUR, etc.)
3. Categorize into EXACTLY one of these categories:
   - Food & Dining (restaurants, cafes, food delivery, groceries)
   - Transport (uber, ola, taxi, fuel, parking, metro)
   - Shopping (clothes, electronics, amazon, flipkart)
   - Entertainment (movies, netflix, spotify, games)
   - Bills & Utilities (electricity, water, internet, phone)
   - Health (medicine, doctor, gym, pharmacy)
   - Travel (flights, hotels, trips)
   - Other (anything that doesn't fit above)
4. Description should be a clean summary (not the raw input)
5. Merchant is the company/store name if mentioned, null otherwise

RESPOND ONLY WITH VALID JSON, no other text:
{
  "amount": <number>,
  "currency": "<string>",
  "category": "<string>",
  "description": "<string>",
  "merchant": "<string or null>"
}

If the input is invalid or you cannot extract an amount, respond:
{
  "error": "Could not parse expense. Please include an amount.",
  "amount": null
}`;

const VALID_CATEGORIES = [
  'Food & Dining',
  'Transport',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Health',
  'Travel',
  'Other',
];

let groqClient: Groq;

function getClient(): Groq {
  if (!groqClient) {
    groqClient = new Groq({ apiKey: process.env.GROQ_API_KEY });
  }
  return groqClient;
}

export async function parseExpense(text: string): Promise<ParsedExpense | ParseError> {
  const trimmed = text.trim();
  if (!trimmed) {
    return { error: 'Input cannot be empty.', amount: null };
  }

  try {
    const client = getClient();

    const completion = await client.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: trimmed },
      ],
      temperature: 0.1,
      max_tokens: 200,
    });

    const content = completion.choices[0]?.message?.content?.trim();
    if (!content) {
      return { error: 'AI returned empty response. Please try again.', amount: null };
    }

    const parsed = JSON.parse(content);

    if (parsed.error || parsed.amount === null || parsed.amount === undefined) {
      return {
        error: parsed.error || 'Could not parse expense. Please include an amount.',
        amount: null,
      };
    }

    if (typeof parsed.amount !== 'number' || parsed.amount <= 0) {
      return { error: 'Invalid amount detected. Please include a valid amount.', amount: null };
    }

    if (!VALID_CATEGORIES.includes(parsed.category)) {
      parsed.category = 'Other';
    }

    return {
      amount: Math.round(parsed.amount * 100) / 100,
      currency: parsed.currency || 'INR',
      category: parsed.category,
      description: parsed.description || trimmed,
      merchant: parsed.merchant || null,
    };
  } catch (err) {
    if (err instanceof SyntaxError) {
      return { error: 'AI response was not valid JSON. Please try again.', amount: null };
    }
    console.error('AI parsing error:', err);
    return { error: 'Failed to parse expense. Please try again.', amount: null };
  }
}
