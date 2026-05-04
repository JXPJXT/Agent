# 🤖 AgentX — AI Agent Dashboard

An agentic AI assistant powered by **Llama 3.1 8B** on **Groq**, with real-time tool calling capabilities. Built with **Next.js** and deployable on **Vercel** as a single service.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![Groq](https://img.shields.io/badge/Groq-Llama%203.1-orange)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

- **🌤️ Weather** — Get current weather conditions for any city worldwide (Open-Meteo API)
- **📅 Forecast** — Multi-day weather forecast with highs, lows, and conditions
- **🕐 Timezone** — Look up current time in any timezone (WorldTimeAPI)
- **📍 Location** — Get geographic info, coordinates, population, and elevation
- **💰 Crypto** — Live cryptocurrency prices from CoinGecko (Bitcoin, Ethereum, etc.)
- **🔧 Agentic Tool Calling** — Llama 3.1 decides which tools to use automatically
- **📊 Dashboard UI** — Premium dark-themed dashboard with real-time stats

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18 + Next.js 14 |
| **Backend** | Next.js API Routes (serverless) |
| **LLM** | Llama 3.1 8B via Groq API |
| **APIs** | Open-Meteo, WorldTimeAPI, CoinGecko (all free) |
| **Deployment** | Vercel (single service) |

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ installed
- A free Groq API key from [console.groq.com](https://console.groq.com/keys)

### Setup

```bash
# 1. Clone / navigate to the project
cd f1

# 2. Install dependencies
npm install

# 3. Add your Groq API key
# Edit .env.local and replace 'your_groq_api_key_here' with your actual key
echo "GROQ_API_KEY=gsk_your_actual_key_here" > .env.local

# 4. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 🌐 Deploy to Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel

# Set environment variable on Vercel
vercel env add GROQ_API_KEY
```

Or use the Vercel Dashboard:
1. Import your GitHub repo
2. Add `GROQ_API_KEY` in Settings → Environment Variables
3. Deploy!

## 📁 Project Structure

```
f1/
├── .env.local              # Groq API key (not committed)
├── package.json            # Dependencies & scripts
├── next.config.mjs         # Next.js configuration
├── jsconfig.json           # Path aliases
├── app/
│   ├── layout.js           # Root layout with fonts
│   ├── page.js             # Main dashboard UI (client component)
│   ├── globals.css         # Complete design system
│   └── api/
│       └── chat/
│           └── route.js    # POST /api/chat — agent endpoint
└── lib/
    ├── agent.js            # Groq agent with tool-calling loop
    └── tools.js            # Tool definitions & free API integrations
```

## 🔧 How the Agent Works

1. User sends a message
2. Message is sent to Llama 3.1 8B via Groq with tool definitions
3. If the model decides to call a tool, the backend executes it
4. Tool results are sent back to the model for processing
5. This loop continues until the model gives a final text response
6. Response + tool call details are returned to the frontend

## 📝 Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GROQ_API_KEY` | Your Groq API key | ✅ Yes |

## 🆓 Free APIs Used

All external APIs are completely free with no API key required:

- **[Open-Meteo](https://open-meteo.com/)** — Weather data & geocoding
- **[WorldTimeAPI](https://worldtimeapi.org/)** — Timezone & time data
- **[CoinGecko](https://www.coingecko.com/en/api)** — Cryptocurrency prices

## 📄 License

MIT
