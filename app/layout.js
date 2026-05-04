import './globals.css';

export const metadata = {
  title: 'AgentX — AI Agent Dashboard',
  description: 'AI-powered assistant with real-time weather, timezone, location, and crypto tools. Powered by Llama 3.1 on Groq.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" style={{ height: '100%', overflow: 'hidden' }}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />
      </head>
      <body style={{ height: '100%', overflow: 'hidden' }}>{children}</body>
    </html>
  );
}
