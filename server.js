require('dotenv').config();
const express = require('express');
const fetch = require('node-fetch');
const path = require('path');
const { getDb, SCHEMA_DESCRIPTION } = require('./db');

const app = express();
const PORT = process.env.PORT || 3003;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

const FORBIDDEN_KEYWORDS = [
  'insert', 'update', 'delete', 'drop', 'alter', 'create',
  'replace', 'attach', 'detach', 'pragma', 'vacuum', 'reindex'
];

function isSafeSelect(sql) {
  const trimmed = sql.trim().replace(/;\s*$/, ''); // allow one trailing semicolon
  if (!/^select\s/i.test(trimmed)) return false;
  if (trimmed.includes(';')) return false; // no stacked statements
  const lower = trimmed.toLowerCase();
  return !FORBIDDEN_KEYWORDS.some(word => new RegExp(`\\b${word}\\b`).test(lower));
}

app.post('/api/query', async (req, res) => {
  const { question } = req.body;

  if (!question || !question.trim()) {
    return res.status(400).json({ error: 'A question is required.' });
  }

  const systemPrompt = `You translate plain-English questions into a single safe SQLite SELECT query, given this database schema:

${SCHEMA_DESCRIPTION}

Respond ONLY with valid JSON, no markdown fences, in this exact format:
{
  "sql": "the SQLite SELECT query, using only the tables and columns above",
  "explanation": "one sentence, plain English, explaining what the query does"
}

Rules:
- Only generate SELECT queries. Never generate INSERT, UPDATE, DELETE, DROP, ALTER, or any other statement.
- Only reference tables and columns that exist in the schema above.
- If the question cannot be answered with this schema, return {"sql": "", "explanation": "explain briefly why this cannot be answered with the available data"}.`;

  let aiResult;
  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': process.env.ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-sonnet-5',
        max_tokens: 500,
        system: systemPrompt,
        messages: [{ role: 'user', content: question }]
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error('--- Anthropic API error ---');
      console.error('Status:', response.status);
      console.error('Body:', errText);
      console.error('----------------------------');
      return res.status(502).json({ error: `Anthropic API error (status ${response.status}). Check your terminal.` });
    }

    const data = await response.json();
    const rawText = data.content.find(block => block.type === 'text')?.text || '{}';

    try {
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      aiResult = JSON.parse(cleaned);
    } catch (e) {
      console.error('Failed to parse model output:', rawText);
      return res.status(500).json({ error: 'Model returned an unexpected format. Try again.' });
    }
  } catch (err) {
    console.error('Server error calling Anthropic:', err);
    return res.status(500).json({ error: 'Something went wrong generating the query.' });
  }

  if (!aiResult.sql || !aiResult.sql.trim()) {
    return res.json({ sql: '', explanation: aiResult.explanation || 'Could not answer this question with the available data.', columns: [], rows: [] });
  }

  if (!isSafeSelect(aiResult.sql)) {
    console.error('Blocked unsafe query:', aiResult.sql);
    return res.status(400).json({ error: 'The generated query was blocked for safety reasons. Try rephrasing your question.' });
  }

  try {
    const db = await getDb();
    const stmt = db.prepare(aiResult.sql);
    const rows = [];
    let columns = [];
    while (stmt.step()) {
      const rowObj = stmt.getAsObject();
      if (columns.length === 0) columns = Object.keys(rowObj);
      rows.push(rowObj);
    }
    stmt.free();

    res.json({ sql: aiResult.sql, explanation: aiResult.explanation, columns, rows });
  } catch (err) {
    console.error('SQL execution error:', err.message);
    res.status(400).json({ error: `The generated query failed to run: ${err.message}` });
  }
});

app.listen(PORT, async () => {
  await getDb(); // warm up the database on startup
  console.log(`NL-to-SQL Agent running on http://localhost:${PORT}`);
});
