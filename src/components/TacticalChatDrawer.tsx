import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, X, Send, Bot, User as UserIcon, Loader2, Sparkles, Zap, Brain, ShieldAlert } from 'lucide-react';
import { hudAudio } from '../utils/audioHud';

interface Message {
  role: 'user' | 'model';
  content: string;
  modelUsed?: string;
  timestamp: string;
}

interface TacticalChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  scenarioContext?: string;
}

export const TacticalChatDrawer: React.FC<TacticalChatDrawerProps> = ({
  isOpen,
  onClose,
  scenarioContext,
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      content: 'Omni-Sense Tactical Advisory AI online. I am synced to your 5-to-60 minute micro-future simulation. State your impending decision or inquiry.',
      modelUsed: 'gemini-3.5-flash',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [modelPreference, setModelPreference] = useState<'general' | 'complex' | 'fast'>('general');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userText = input.trim();
    setInput('');

    const newMsg: Message = {
      role: 'user',
      content: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...messages, newMsg];
    setMessages(updatedHistory);
    setIsLoading(true);
    hudAudio.playBlip(900, 0.04);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: updatedHistory.map((m) => ({ role: m.role, content: m.content })),
          modelPreference,
          scenarioContext,
        }),
      });

      const data = await res.json();
      const modelReply: Message = {
        role: 'model',
        content: data.reply || 'No tactical advice generated.',
        modelUsed: data.model || 'gemini-3.5-flash',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, modelReply]);
      hudAudio.playScanComplete();
    } catch (err) {
      console.error('Chat error:', err);
      setMessages((prev) => [
        ...prev,
        {
          role: 'model',
          content: 'Communications link degraded. Re-attempting tactical link...',
          modelUsed: 'offline-link',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-slate-950 border-l border-cyan-500/50 w-full max-w-lg h-full flex flex-col shadow-2xl font-mono text-slate-200">
        {/* Chat Drawer Header */}
        <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-200">
                TACTICAL AI ADVISOR
              </h2>
              <span className="text-[10px] text-slate-400">Multi-Turn Predictive Co-Pilot</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Model Selector Bar */}
        <div className="px-4 py-2.5 bg-slate-950 border-b border-slate-800/80 flex items-center justify-between gap-2 text-xs">
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">AI Role Engine:</span>
          <div className="flex items-center gap-1 bg-slate-900 p-1 rounded-lg border border-slate-800">
            <button
              onClick={() => setModelPreference('fast')}
              className={`px-2 py-0.5 rounded text-[11px] flex items-center gap-1 transition ${
                modelPreference === 'fast'
                  ? 'bg-cyan-600 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="gemini-3.1-flash-lite: Ultra-fast responses"
            >
              <Zap className="w-3 h-3" />
              <span>Fast</span>
            </button>
            <button
              onClick={() => setModelPreference('general')}
              className={`px-2 py-0.5 rounded text-[11px] flex items-center gap-1 transition ${
                modelPreference === 'general'
                  ? 'bg-cyan-600 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="gemini-3.5-flash: General tactical tasks"
            >
              <Sparkles className="w-3 h-3" />
              <span>General</span>
            </button>
            <button
              onClick={() => setModelPreference('complex')}
              className={`px-2 py-0.5 rounded text-[11px] flex items-center gap-1 transition ${
                modelPreference === 'complex'
                  ? 'bg-cyan-600 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
              title="gemini-3.1-pro-preview: Deep complex reasoning"
            >
              <Brain className="w-3 h-3" />
              <span>Deep Pro</span>
            </button>
          </div>
        </div>

        {/* Message Thread */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={index}
                className={`flex gap-3 text-xs leading-relaxed ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`w-7 h-7 rounded-lg shrink-0 flex items-center justify-center border ${
                    isUser
                      ? 'bg-cyan-950 border-cyan-500/60 text-cyan-300'
                      : 'bg-slate-900 border-slate-700 text-slate-300'
                  }`}
                >
                  {isUser ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4 text-cyan-400" />}
                </div>

                <div
                  className={`max-w-[82%] p-3 rounded-xl border ${
                    isUser
                      ? 'bg-cyan-950/50 border-cyan-500/40 text-cyan-100 rounded-tr-none'
                      : 'bg-slate-900/90 border-slate-800 text-slate-200 rounded-tl-none'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1 pb-1 border-b border-white/5 text-[10px] text-slate-400">
                    <span className="font-bold text-slate-300">{isUser ? 'OPERATOR' : 'OMNI-ADVISOR'}</span>
                    <div className="flex items-center gap-1.5">
                      {msg.modelUsed && (
                        <span className="px-1.5 py-0.2 rounded bg-slate-950 text-cyan-400 text-[9px] border border-slate-800">
                          {msg.modelUsed}
                        </span>
                      )}
                      <span>{msg.timestamp}</span>
                    </div>
                  </div>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3 text-xs">
              <div className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center border bg-slate-900 border-slate-700 text-slate-300">
                <Bot className="w-4 h-4 text-cyan-400 animate-pulse" />
              </div>
              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 rounded-tl-none flex items-center gap-2 text-cyan-400">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Simulating probability forks and tactical recommendations...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Form */}
        <form onSubmit={handleSendMessage} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask tactical advisor for specific counter-strategies..."
            className="flex-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="px-3.5 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold text-xs transition disabled:opacity-40 flex items-center justify-center"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
