# NL-to-SQL Agent

An AI agent that translates plain-English questions into SQL, runs them
against a database, and returns the results — a self-serve analytics
pattern used widely in enterprise data teams to let non-technical staff
query data without writing SQL themselves.

## Problem it solves

Most people who need answers from a database can't write SQL. This agent
lets anyone ask a question in plain English ("who are the top 3 highest
paid employees?") and get back the generated query, an explanation, and
the actual results — no SQL knowledge required.

## How it works

1. A generic corporate dataset (departments, employees, projects) is
   seeded into an in-memory SQLite database on startup using `sql.js`
   (pure JavaScript/WASM — no native compilation needed, which means it
   runs on shared hosting too, not just VPS/cloud platforms).
2. Your question + the database schema are sent to Claude, which returns
   a generated SQL query and a plain-English explanation.
3. The server validates the query is a safe, single SELECT statement
   (blocks INSERT/UPDATE/DELETE/DROP/ALTER and stacked statements) before
   running it.
4. Results are returned as a table alongside the generated SQL.

## Run it locally

1. Install [Node.js](https://nodejs.org) if you don't have it (v18+).
2. Open a terminal in this folder and run:
   ```
   npm install
   ```
3. Copy `.env.example` to `.env` and add your Anthropic API key:
   ```
   cp .env.example .env
   ```
   Edit `.env` and paste your key from https://console.anthropic.com
4. Start the server:
   ```
   npm start
   ```
5. Open http://localhost:3003, try one of the sample questions or ask
   your own.

## Deploy it live

Same as the other agents — push to GitHub, then deploy on Railway (or
Render, or your own cPanel Node.js hosting), setting `ANTHROPIC_API_KEY`
as an environment variable. Because `sql.js` doesn't need native
compilation, this one is the safest of the four to deploy on shared
hosting if the others give you build trouble.

## Tech stack

- Node.js + Express (backend)
- sql.js (in-memory SQLite via WASM, no native build required)
- Vanilla HTML/CSS/JS (frontend)
- Claude API (Anthropic) for natural language to SQL translation
