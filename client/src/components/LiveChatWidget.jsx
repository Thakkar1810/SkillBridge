import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { api, formatINR, formatTimeAgo, useAuth } from '../lib/api';
import { UserAvatar } from './Visuals';

export function LiveChatWidget() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState('guide'); // 'guide' | 'messages'
  const [guideMessages, setGuideMessages] = useState([
    {
      id: 'welcome',
      from: 'bot',
      text: 'Hi! Need help finding a verified professional, estimating project cost, or booking a service?',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [threads, setThreads] = useState([]);

  useEffect(() => {
    if (!open || tab !== 'messages' || !user) return;
    let active = true;
    const load = () =>
      api('/chats')
        .then((res) => active && setThreads(res))
        .catch(() => {});
    load();
    const timer = setInterval(load, 5000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [open, tab, user]);

  const askGuide = async (promptText) => {
    const query = String(promptText || input).trim();
    if (!query || loading) return;
    setInput('');
    setGuideMessages((prev) => [...prev, { id: `u-${Date.now()}`, from: 'user', text: query }]);
    setLoading(true);
    try {
      const res = await api('/assistant/ask', { method: 'POST', data: { text: query } });
      setGuideMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          from: 'bot',
          text: res.reply,
          services: res.suggestedServices || [],
          quickLinks: res.quickLinks || [],
        },
      ]);
    } catch {
      setGuideMessages((prev) => [
        ...prev,
        { id: `e-${Date.now()}`, from: 'bot', text: 'Try searching services or posting your idea in Post a Project!' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="no-print fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {open && (
        <div className="mb-3 w-[22rem] sm:w-[24rem] overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
                <Sparkles size={16} />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">SkillBridge Live Chat</p>
                <p className="flex items-center gap-1.5 text-[11px] text-blue-50">
                  <span className="h-2 w-2 rounded-full bg-emerald-300" /> Online • Smart Guide
                </p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-full p-1 hover:bg-white/20 cursor-pointer">
              <X size={17} />
            </button>
          </div>

          {/* Tabs */}
          {user && (
            <div className="flex border-b border-slate-100 bg-slate-50 p-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-800/70">
              <button
                onClick={() => setTab('guide')}
                className={`flex-1 rounded-lg py-1.5 transition cursor-pointer ${
                  tab === 'guide' ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-900 dark:text-sky-400' : 'text-slate-500'
                }`}
              >
                Smart Guide
              </button>
              <button
                onClick={() => setTab('messages')}
                className={`flex-1 rounded-lg py-1.5 transition cursor-pointer ${
                  tab === 'messages' ? 'bg-white text-blue-600 shadow-sm dark:bg-slate-900 dark:text-sky-400' : 'text-slate-500'
                }`}
              >
                Direct Chats ({threads.reduce((s, t) => s + (t.unreadCount || 0), 0)})
              </button>
            </div>
          )}

          {tab === 'guide' ? (
            <>
              <div className="max-h-72 space-y-3 overflow-y-auto p-3.5 text-sm">
                {guideMessages.map((m) => (
                  <div key={m.id} className={`flex flex-col ${m.from === 'user' ? 'items-end' : 'items-start'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                        m.from === 'user'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-100'
                      }`}
                    >
                      <p>{m.text.replace(/\*\*/g, '')}</p>
                      {m.services?.length > 0 && (
                        <div className="mt-2 space-y-1.5 border-t border-slate-200/70 pt-2 dark:border-slate-700">
                          {m.services.map((s) => (
                            <button
                              key={s._id}
                              onClick={() => {
                                setOpen(false);
                                navigate(`/services/${s._id}`);
                              }}
                              className="flex w-full items-center justify-between rounded-lg bg-white px-2.5 py-1.5 text-left text-xs shadow-sm hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-700 cursor-pointer"
                            >
                              <span className="truncate font-semibold text-blue-700 dark:text-sky-300">{s.title}</span>
                              <span className="ml-2 shrink-0 font-bold text-slate-600 dark:text-slate-300">
                                {formatINR(s.priceMin)}
                              </span>
                            </button>
                          ))}
                        </div>
                      )}
                      {m.quickLinks?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {m.quickLinks.map((ql) => (
                            <button
                              key={ql.label}
                              onClick={() => {
                                setOpen(false);
                                navigate(ql.to);
                              }}
                              className="inline-flex items-center gap-1 rounded-full bg-blue-600/10 px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:bg-blue-600/20 dark:bg-sky-500/20 dark:text-sky-300 cursor-pointer"
                            >
                              {ql.label} <ArrowRight size={10} />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {loading && <p className="text-xs text-slate-400">Translating your request…</p>}

                {/* Quick Chips */}
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {[
                    'Website for my bakery shop',
                    'Need home AC repair',
                    'Find a graphic designer',
                  ].map((chip) => (
                    <button
                      key={chip}
                      onClick={() => askGuide(chip)}
                      className="rounded-full border border-blue-200 bg-blue-50/70 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-sky-300 cursor-pointer"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  askGuide();
                }}
                className="flex items-center gap-2 border-t border-slate-100 p-2.5 dark:border-slate-800"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Describe what you need in simple words…"
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-blue-500 dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-blue-700 cursor-pointer"
                >
                  <Send size={14} />
                </button>
              </form>
            </>
          ) : (
            <div className="max-h-80 overflow-y-auto p-3 space-y-2">
              {threads.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500">
                  <Bot size={26} className="mx-auto mb-2 text-blue-500" />
                  No conversations yet. Click <strong>Chat Now</strong> on any professional or business!
                </div>
              ) : (
                threads.map((t) => (
                  <button
                    key={t.peer._id}
                    onClick={() => {
                      setOpen(false);
                      navigate(`/app/chat?peer=${t.peer._id}`);
                    }}
                    className="flex w-full items-center gap-3 rounded-xl border border-slate-100 p-2.5 text-left hover:bg-blue-50/60 dark:border-slate-800 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    <UserAvatar name={t.peer.businessName || t.peer.name} size="sm" online />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between">
                        <p className="truncate text-xs font-bold">{t.peer.businessName || t.peer.name}</p>
                        <span className="text-[10px] text-slate-400">{formatTimeAgo(t.lastAt)}</span>
                      </div>
                      <p className="truncate text-xs text-slate-500">{t.lastMessage}</p>
                    </div>
                  </button>
                ))
              )}
              <button
                onClick={() => {
                  setOpen(false);
                  navigate('/app/chat');
                }}
                className="sb-btn-outline w-full text-xs py-2"
              >
                Open Full Inbox
              </button>
            </div>
          )}
        </div>
      )}

      {/* Floating Launcher Pill */}
      <div className="flex items-center gap-2">
        {!open && (
          <div className="hidden sm:flex items-center gap-2 rounded-2xl border border-blue-100 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 shadow-lg dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
            <MessageCircle size={14} className="text-blue-600" /> Need help? Chat with us
          </div>
        )}
        <button
          onClick={() => setOpen((v) => !v)}
          aria-label="Open SkillBridge Live Chat"
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-xl transition hover:scale-105 cursor-pointer"
        >
          {open ? <X size={22} /> : <MessageCircle size={24} />}
          <span className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />
        </button>
      </div>
    </div>
  );
}
