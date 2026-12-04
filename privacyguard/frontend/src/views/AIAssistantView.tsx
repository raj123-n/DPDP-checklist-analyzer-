import React, { useState } from 'react';
import {
  Bot,
  Send,
  Sparkles,
  HelpCircle,
  ShieldCheck,
  User,
  RefreshCw,
} from 'lucide-react';
import { ChatMessage } from '../types';

interface AIAssistantViewProps {
  onAskAI: (message: string) => Promise<string>;
}

export const AIAssistantView: React.FC<AIAssistantViewProps> = ({ onAskAI }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      content: `Hello! I am PrivacyGuard AI, your specialized DPDP Act 2023 compliance and Responsible AI governance assistant. 

How can I help you today? You can ask me about:
• Statutory mandates under the DPDP Act (Notice, Consent, Data Principal Rights)
• CERT-In 6-hour cybersecurity incident reporting requirements
• AI Ethics, Model Cards, and Bias mitigation techniques
• Human-in-the-Loop (HITL) workflows for algorithmic decisions`,
      timestamp: 'Just now',
      suggestions: [
        "What are the requirements for children's data under Section 9?",
        "Explain CERT-In 6-hour incident reporting rules",
        "How do I create a DPDP-compliant bilingual privacy notice?",
        "What are the top AI governance controls for credit underwriting models?",
      ],
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await onAskAI(text);
      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: 'assistant',
        content: response,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        content: 'Unable to process your request at this moment. Please check server logs.',
        timestamp: 'Just now',
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fade-in" style={{ height: 'calc(100vh - 120px)', display: 'flex', flexDirection: 'column' }}>
      <div style={{ marginBottom: '16px' }}>
        <h1 className="page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Bot size={28} color="var(--primary)" /> PrivacyGuard AI Compliance Advisor
        </h1>
        <p className="page-subtitle" style={{ marginBottom: '0' }}>
          Interactive generative & rule-verified assistant providing clause citations and remediation guidance.
        </p>
      </div>

      {/* Chat Messages Panel */}
      <div className="glass-card" style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '20px',
        overflowY: 'auto',
        marginBottom: '16px',
        gap: '16px',
      }}>
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div style={{
              display: 'flex',
              gap: '10px',
              maxWidth: '80%',
              flexDirection: msg.sender === 'user' ? 'row-reverse' : 'row',
            }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: msg.sender === 'user' ? 'var(--primary)' : 'rgba(99, 102, 241, 0.2)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}>
                {msg.sender === 'user' ? <User size={16} color="#fff" /> : <Bot size={16} color="var(--primary)" />}
              </div>

              <div>
                <div style={{
                  padding: '14px 18px',
                  borderRadius: 'var(--radius-lg)',
                  background: msg.sender === 'user' ? 'var(--primary)' : 'var(--bg-surface)',
                  color: '#fff',
                  fontSize: '0.875rem',
                  lineHeight: 1.5,
                  whiteSpace: 'pre-wrap',
                  border: msg.sender === 'user' ? 'none' : '1px solid var(--border-subtle)',
                  boxShadow: 'var(--shadow-sm)',
                }}>
                  {msg.content}
                </div>
                <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '4px', textAlign: msg.sender === 'user' ? 'right' : 'left' }}>
                  {msg.timestamp}
                </div>
              </div>
            </div>

            {/* Suggestions Chips */}
            {msg.suggestions && msg.suggestions.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px', paddingLeft: '42px' }}>
                {msg.suggestions.map((sug, idx) => (
                  <button
                    key={idx}
                    className="btn btn-secondary btn-sm"
                    style={{ fontSize: '0.75rem', padding: '6px 12px' }}
                    onClick={() => handleSend(sug)}
                  >
                    <Sparkles size={12} color="var(--accent-cyan)" /> {sug}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(99, 102, 241, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={16} color="var(--primary)" />
            </div>
            <div style={{ padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-surface)', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
              Analyzing DPDP Act statutes and Responsible AI guidance...
            </div>
          </div>
        )}
      </div>

      {/* Input Box */}
      <div style={{ display: 'flex', gap: '10px' }}>
        <input
          type="text"
          className="text-input"
          style={{ flex: 1, padding: '12px 16px', fontSize: '0.9rem' }}
          placeholder="Ask a question about the DPDP Act 2023 or AI governance framework..."
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') handleSend();
          }}
        />
        <button
          className="btn btn-primary"
          style={{ padding: '0 24px' }}
          onClick={() => handleSend()}
          disabled={isLoading || !inputText.trim()}
        >
          <Send size={16} /> Send
        </button>
      </div>
    </div>
  );
};
