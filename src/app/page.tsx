'use client';

import { useState } from 'react';

type ChatMessage = {
  role: 'user' | 'assistant';
  text: string;
  timestamp?: string;
};

export default function Home() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    const newMessages = [...messages, { role: 'user' as const, text: userMessage }];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      // Prepare conversation history (last 10 messages)
      const conversationHistory = messages.slice(-10).map(msg => ({
        role: msg.role,
        text: msg.text
      }));

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: userMessage,
          conversationHistory 
        }),
      });

      const data = await res.json();
      
      if (data.error) {
        throw new Error(data.error);
      }

      setMessages([...newMessages, { 
        role: 'assistant', 
        text: data.reply,
        timestamp: data.timestamp
      }]);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessages([...newMessages, { 
        role: 'assistant', 
        text: 'Sorry, there was an error processing your message. Please try again.',
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <main style={{ padding: '2rem', maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '1rem' }}>
        <h1 style={{ color: '#212121', fontSize: '2rem', marginBottom: '0.5rem' }}>🤖 AI Chatbot</h1>
        <p style={{ color: '#424242', fontSize: '0.9rem' }}>Powered by OpenRouter.ai</p>
      </div>

      <div style={{ 
        border: '1px solid #ddd', 
        borderRadius: '8px',
        padding: '1rem', 
        height: '500px', 
        overflowY: 'auto',
        backgroundColor: '#ffffff',
        marginBottom: '1rem'
      }}>
        {messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#424242', marginTop: '2rem' }}>
            <h3 style={{ color: '#212121', marginBottom: '1rem' }}>👋 Welcome to AI Chatbot!</h3>
            <p style={{ color: '#616161' }}>Start a conversation by typing a message below.</p>
          </div>
        )}
        
        {messages.map((msg, i) => (
          <div key={i} style={{ 
            marginBottom: '1rem',
            padding: '0.75rem',
            borderRadius: '8px',
            backgroundColor: msg.role === 'user' ? '#e3f2fd' : '#f1f8e9',
            border: '1px solid ' + (msg.role === 'user' ? '#bbdefb' : '#c8e6c9')
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <strong style={{ color: msg.role === 'user' ? '#1976d2' : '#2e7d32', fontSize: '0.9rem' }}>
                  {msg.role === 'user' ? '🧑 You' : '🤖 Assistant'}
                </strong>
                <div style={{ 
                  marginTop: '0.5rem', 
                  whiteSpace: 'pre-wrap',
                  color: '#212121',
                  fontSize: '0.95rem',
                  lineHeight: '1.5'
                }}>
                  {msg.text}
                </div>
              </div>
              {msg.timestamp && (
                <span style={{ fontSize: '0.7rem', color: '#757575', marginLeft: '1rem' }}>
                  {new Date(msg.timestamp).toLocaleTimeString()}
                </span>
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div style={{ 
            textAlign: 'center', 
            color: '#424242',
            padding: '1rem'
          }}>
            <div style={{ fontSize: '1rem', fontWeight: '500' }}>🤔 AI is thinking...</div>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: '0.5rem' }}>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type your message here... (Press Enter to send)"
          disabled={isLoading}
          style={{ 
            flex: 1,
            padding: '0.75rem',
            border: '1px solid #ddd',
            borderRadius: '8px',
            fontSize: '1rem',
            minHeight: '60px',
            maxHeight: '120px',
            resize: 'vertical'
          }}
        />
        <button 
          onClick={sendMessage} 
          disabled={isLoading || !input.trim()}
          style={{ 
            padding: '0.75rem 1.5rem',
            backgroundColor: isLoading || !input.trim() ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: isLoading || !input.trim() ? 'not-allowed' : 'pointer',
            fontSize: '1rem',
            minWidth: '80px'
          }}
        >
          {isLoading ? '⏳' : '📤'}
        </button>
      </div>
      
      <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: '#616161', textAlign: 'center' }}>
        Simple AI Chatbot • OpenRouter.ai • Next.js
      </div>
    </main>
  );
}
