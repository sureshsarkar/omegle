import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Send, Smile, Check, CheckCheck, AlertCircle, Clock, X, UserRound } from 'lucide-react';
import { useAppStore, useT } from '../context/useAppStore';
import { sendMessage } from '../services/chatController';

const EMOJIS = ['😀','😂','😍','🥰','😎','🤔','😅','😭','😮','🙌','👋','👍','👏','🔥','🎉','❤️','💯','🙏','😴','🤝','🌍','🎵','🍕','☕'];

const time = (ts) => new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

function Status({ status }) {
  if (status === 'sending') return <Clock size={12} aria-label="Sending" />;
  if (status === 'failed') return <AlertCircle size={12} className="text-red-300" aria-label="Failed" />;
  if (status === 'delivered') return <CheckCheck size={13} aria-label="Delivered" />;
  return <Check size={12} />;
}

const Bubble = memo(function Bubble({ m }) {
  const mine = m.from === 'me';
  return (
    <div className={`flex animate-pop ${mine ? 'justify-end' : 'justify-start'}`}>
      <div
        className={`max-w-[82%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed shadow-sm ${
          mine ? 'rounded-br-md bg-gradient-to-br from-brand-500 to-brand-600 text-white' : 'rounded-bl-md bg-surface2 text-ink'
        } ${m.status === 'failed' ? 'opacity-70 ring-1 ring-red-400' : ''}`}
      >
        <p className="whitespace-pre-wrap break-words">{m.text}</p>
        <div className={`mt-1 flex items-center justify-end gap-1 text-[10px] ${mine ? 'text-white/70' : 'text-muted'}`}>
          {time(m.ts)}
          {mine && <Status status={m.status} />}
        </div>
      </div>
    </div>
  );
});

function ChatPanel({ onClose, full = false }) {
  const t = useT();
  const messages = useAppStore((s) => s.messages);
  const phase = useAppStore((s) => s.phase);
  const [text, setText] = useState('');
  const [emojiOpen, setEmojiOpen] = useState(false);
  const listRef = useRef(null);
  const inputRef = useRef(null);
  const connected = phase === 'connected';

  // auto-scroll to latest
  useLayoutEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

  // reset composer whenever the conversation partner changes
  useEffect(() => { setEmojiOpen(false); setText(''); }, [phase]);

  const submit = () => {
    if (!text.trim() || !connected) return;
    if (sendMessage(text)) setText('');
    inputRef.current?.focus();
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  };

  const addEmoji = (e) => {
    setText((v) => (v + e).slice(0, 500));
    inputRef.current?.focus();
  };

  return (
    <aside className={`flex h-full min-h-0 flex-col bg-surface ${full ? '' : 'border-l border-line'}`} aria-label="Chat">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-accent text-white">
          <UserRound size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold">{t('stranger')}</p>
          <p className={`flex items-center gap-1.5 text-xs ${connected ? 'text-emerald-400' : 'text-muted'}`}>
            <span className={`h-1.5 w-1.5 rounded-full ${connected ? 'bg-emerald-400' : 'bg-muted'}`} />
            {connected ? t('connected') : phase === 'connecting' ? t('connecting') : 'Waiting for partner'}
          </p>
        </div>
        {onClose && (
          <button onClick={onClose} className="rounded-lg p-2 text-muted hover:bg-surface2 lg:hidden" aria-label="Close chat">
            <X size={18} />
          </button>
        )}
      </header>

      <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-4 py-4" role="log" aria-live="polite">
        {messages.length === 0 ? (
          <p className="mt-10 text-center text-sm text-muted">{connected ? t('chatEmpty') : 'Messages appear here once you are connected.'}</p>
        ) : (
          messages.map((m) => <Bubble key={m.id} m={m} />)
        )}
      </div>

      <div className="relative border-t border-line p-3 safe-bottom">
        {emojiOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-2 grid animate-pop grid-cols-8 gap-1 rounded-2xl border border-line bg-surface p-2 shadow-card">
            {EMOJIS.map((e) => (
              <button key={e} onClick={() => addEmoji(e)} className="rounded-lg p-1.5 text-xl transition hover:bg-surface2 active:scale-90" type="button">
                {e}
              </button>
            ))}
          </div>
        )}
        <div className="flex items-end gap-2 rounded-2xl border border-line bg-surface2 px-2 py-1.5 focus-within:border-brand/60">
          <button
            type="button"
            onClick={() => setEmojiOpen((v) => !v)}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl text-muted transition hover:text-ink"
            aria-label="Emoji"
            aria-expanded={emojiOpen}
          >
            <Smile size={20} />
          </button>
          <textarea
            ref={inputRef}
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 500))}
            onKeyDown={onKey}
            rows={1}
            disabled={!connected}
            placeholder={connected ? t('typeMessage') : 'Not connected'}
            className="max-h-24 min-h-9 flex-1 resize-none bg-transparent py-2 text-sm outline-none placeholder:text-muted disabled:cursor-not-allowed"
            style={{ fieldSizing: 'content' }}
          />
          <button
            type="button"
            onClick={submit}
            disabled={!connected || !text.trim()}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand text-white transition hover:bg-brand-400 disabled:opacity-40"
            aria-label={t('send')}
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
}

export default memo(ChatPanel);
