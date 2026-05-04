'use client';
import React, { useState, useRef, useEffect, Fragment } from 'react';
import ReactMarkdown from 'react-markdown';
import './globals.css';

const TOOLS_INFO = [
  { name: 'Weather', desc: 'Current conditions', icon: '🌤️', cls: 'weather' },
  { name: 'Forecast', desc: 'Multi-day outlook', icon: '📅', cls: 'forecast' },
  { name: 'Timezone', desc: 'World clocks', icon: '🕐', cls: 'timezone' },
  { name: 'Location', desc: 'Geo info & coords', icon: '📍', cls: 'location' },
  { name: 'Crypto', desc: 'Live prices', icon: '💰', cls: 'crypto' },
];

const QUICK_PROMPTS = [
  "What's the weather in Tokyo right now?",
  "What time is it in New York?",
  "Compare weather in London vs Paris",
  "What's Bitcoin's current price?",
  "Tell me about Mumbai — weather, time, and location",
];

const WELCOME_CHIPS = [
  "🌤️ Weather in Delhi",
  "🕐 Time in London",
  "💰 Bitcoin price",
  "📍 Info about Tokyo",
  "📅 5-day forecast NYC",
  "⛈️ Weather in Sydney",
];

const TOOL_ICONS = {
  get_weather: '🌤️', get_forecast: '📅', get_timezone: '🕐',
  get_location_info: '📍', get_crypto_price: '💰',
};

function ToolCallCard({ toolCall }) {
  const [expanded, setExpanded] = useState(true);
  const resultData = toolCall.result || {};
  const entries = Object.entries(resultData).filter(([k]) => !['coordinates'].includes(k));

  return (
    <div className="tool-call-card">
      <div className="tool-call-header" onClick={() => setExpanded(!expanded)}>
        <span className="tool-call-icon">{TOOL_ICONS[toolCall.name] || '🔧'}</span>
        <span className="tool-call-name">{toolCall.name}</span>
        <span className="tool-call-args">{Object.values(toolCall.args).join(', ')}</span>
        <span className={`tool-call-status ${toolCall.status}`}>
          {toolCall.status === 'success' ? '✓' : toolCall.status === 'error' ? '✗' : '⋯'}
        </span>
      </div>
      {expanded && toolCall.status === 'success' && (
        <div className="tool-call-result">
          {toolCall.name === 'get_forecast' && resultData.days ? (
            <div>
              <div style={{ marginBottom: 6, color: 'var(--text-primary)' }}>{resultData.city}, {resultData.country}</div>
              {resultData.days.map((day, i) => (
                <div key={i} style={{ marginBottom: 4 }}>
                  <span style={{ color: 'var(--cyan)' }}>{day.date}</span>:{' '}
                  {day.condition} | {day.high}/{day.low} | 💨 {day.max_wind}
                </div>
              ))}
            </div>
          ) : (
            <div className="tool-result-grid">
              {entries.map(([key, value]) => (
                <React.Fragment key={key}>
                  <span className="tool-result-key">{key.replace(/_/g, ' ')}:</span>
                  <span className="tool-result-value">{typeof value === 'object' ? JSON.stringify(value) : String(value)}</span>
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      )}
      {expanded && toolCall.status === 'error' && (
        <div className="tool-call-result" style={{ color: 'var(--red)' }}>
          Error: {toolCall.error}
        </div>
      )}
    </div>
  );
}



export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({ totalQueries: 0, totalToolCalls: 0 });
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    setError(null);

    const userMsg = { role: 'user', content: text.trim(), toolCalls: [], id: Date.now() };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages.map(m => ({ role: m.role, content: m.content }))
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Something went wrong');

      const assistantMsg = {
        role: 'assistant',
        content: data.message,
        toolCalls: data.toolCalls || [],
        id: Date.now() + 1,
      };
      setMessages(prev => [...prev, assistantMsg]);
      if (data.stats) setStats(data.stats);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div>
          <div className="sidebar-section-title">Available Tools</div>
          <div className="tool-list">
            {TOOLS_INFO.map(tool => (
              <div key={tool.name} className="tool-item">
                <div className={`tool-icon ${tool.cls}`}>{tool.icon}</div>
                <div>
                  <div className="tool-name">{tool.name}</div>
                  <div className="tool-desc">{tool.desc}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="sidebar-section-title">Session Stats</div>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{stats.totalQueries}</div>
              <div className="stat-label">Queries</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">{stats.totalToolCalls}</div>
              <div className="stat-label">Tool Calls</div>
            </div>
          </div>
        </div>

        <div>
          <div className="sidebar-section-title">Quick Prompts</div>
          <div className="quick-prompts">
            {QUICK_PROMPTS.map((prompt, i) => (
              <button key={i} className="quick-prompt" onClick={() => sendMessage(prompt)}>
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Chat */}
      <main className="chat-panel">
        {/* Header */}
        <header className="header">
          <div className="header-left">
            <div className="header-logo">A</div>
            <div>
              <div className="header-title">AgentX</div>
              <div className="header-subtitle">Powered by Llama 3.1 · Groq</div>
            </div>
          </div>
          <div className="header-right">
            <div className="header-stat">
              <span className="status-dot"></span>
              <span>Online</span>
            </div>
            <div className="header-stat">
              ⚡ <span className="header-stat-value">{stats.totalQueries}</span> queries
            </div>
            <div className="header-stat">
              🔧 <span className="header-stat-value">{stats.totalToolCalls}</span> tools
            </div>
          </div>
        </header>

        {/* Messages */}
        <div className="chat-messages">
          {messages.length === 0 && !loading ? (
            <div className="welcome">
              <div className="welcome-icon">🤖</div>
              <h2>Welcome to AgentX</h2>
              <p>
                I'm your AI assistant with access to real-time tools.
                Ask me about weather, time zones, locations, or crypto prices — I'll fetch live data for you!
              </p>
              <div className="welcome-chips">
                {WELCOME_CHIPS.map((chip, i) => (
                  <button key={i} className="welcome-chip" onClick={() => sendMessage(chip.replace(/^[^\s]+\s/, '').trim() || chip)}>
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {messages.map(msg => (
                <div key={msg.id} className={`message ${msg.role}`}>
                  <div className="message-avatar">
                    {msg.role === 'user' ? '👤' : '🤖'}
                  </div>
                  <div className="message-content">
                    {msg.toolCalls && msg.toolCalls.length > 0 && (
                      <div className="tool-calls">
                        {msg.toolCalls.map((tc, i) => (
                          <ToolCallCard key={i} toolCall={tc} />
                        ))}
                      </div>
                    )}
                    <div className="message-bubble">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>
                </div>
              ))}

              {loading && (
                <div className="typing-indicator">
                  <div className="message-avatar" style={{ background: 'rgba(34,211,238,0.2)', border: '1px solid rgba(34,211,238,0.3)' }}>
                    🤖
                  </div>
                  <div className="typing-dots">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              )}
            </>
          )}
          {error && (
            <div className="error-banner">
              ⚠️ {error}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <div className="chat-input-wrapper">
            <input
              ref={inputRef}
              className="chat-input"
              placeholder="Ask me about weather, time, locations, crypto..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              id="chat-input"
              autoFocus
            />
            <button
              className="chat-send-btn"
              onClick={() => sendMessage(input)}
              disabled={!input.trim() || loading}
              id="send-button"
            >
              →
            </button>
          </div>
          <div className="chat-input-hint">
            Press Enter to send · Llama 3.1 8B on Groq · Free APIs
          </div>
        </div>
      </main>
    </div>
  );
}
