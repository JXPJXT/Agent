import { NextResponse } from 'next/server';
import { runAgent } from '@/lib/agent';

// In-memory stats (resets on cold start, fine for demo)
let stats = { totalQueries: 0, totalToolCalls: 0, toolBreakdown: {} };

export async function POST(request) {
  try {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
      return NextResponse.json({ error: 'GROQ_API_KEY not configured. Set it in environment variables.' }, { status: 500 });
    }

    const { messages } = await request.json();
    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json({ error: 'messages array is required' }, { status: 400 });
    }

    const cleanMessages = messages.map(m => ({ role: m.role, content: m.content })).filter(m => m.role === 'user' || m.role === 'assistant');

    const result = await runAgent(cleanMessages, apiKey);

    // Update stats
    stats.totalQueries++;
    stats.totalToolCalls += result.toolCalls.length;
    for (const tc of result.toolCalls) {
      stats.toolBreakdown[tc.name] = (stats.toolBreakdown[tc.name] || 0) + 1;
    }

    return NextResponse.json({ message: result.message, toolCalls: result.toolCalls, usage: result.usage, stats });
  } catch (err) {
    console.error('Chat error:', err);
    if (err.status === 401) return NextResponse.json({ error: 'Invalid Groq API key.' }, { status: 401 });
    if (err.status === 429) return NextResponse.json({ error: 'Rate limited. Wait a moment.' }, { status: 429 });
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 });
  }
}
