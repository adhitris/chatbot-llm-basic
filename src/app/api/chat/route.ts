import { NextResponse } from 'next/server';
import { OpenAI } from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000',
    'X-Title': 'Chatbot LLM',
  },
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { message, conversationHistory = [] } = body;

    if (!message) {
      return NextResponse.json({ error: 'Message is required' }, { status: 400 });
    }

    // Build conversation messages
    const messages = [
      {
        role: 'system',
        content: 'You are a helpful AI assistant. Respond in a friendly and informative manner.'
      },
      // Include conversation history (limit to last 10 messages to avoid token limits)
      ...conversationHistory.slice(-10).map((msg: any) => ({
        role: msg.role,
        content: msg.text || msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ];

    // Generate response using OpenRouter
    const completion = await openai.chat.completions.create({
      model: 'deepseek/deepseek-chat-v3-0324:free',
      messages: messages,
      temperature: 0.7,
      max_tokens: 1000,
    });

    const reply = completion.choices[0].message.content || 'Sorry, I could not generate a response.';
    
    return NextResponse.json({ 
      reply,
      timestamp: new Date().toISOString(),
      model: 'deepseek/deepseek-chat-v3-0324:free'
    });

  } catch (error: any) {
    console.error('OpenRouter API Error:', error);
    return NextResponse.json({ 
      error: 'Failed to get response from AI model',
      details: error.message 
    }, { status: 500 });
  }
}
