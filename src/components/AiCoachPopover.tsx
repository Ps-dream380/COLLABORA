import { useState, useRef, useEffect } from 'react';
import { useCollabora } from '../context/CollaboraContext';

interface AiMessage {
  id: string;
  isUser: boolean;
  text: string;
  isError?: boolean;
}

interface AiCoachPopoverProps {
  title: string;
  subtitle: string;
  welcomeMessage: string;
  placeholder: string;
  chips: { label: string; prompt: string }[];
  roleName: string;
  contextInfo?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  showTriggerButton?: boolean;
  triggerLabel?: string;
  triggerAvatar?: string;
}

export function AiCoachPopover({
  title,
  subtitle,
  welcomeMessage,
  placeholder,
  chips,
  roleName,
  contextInfo,
  open: controlledOpen,
  onOpenChange,
  showTriggerButton = false,
  triggerLabel = 'AI Coach',
  triggerAvatar,
}: AiCoachPopoverProps) {
  const { askAi, lang } = useCollabora();
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;
  const setOpen = (next: boolean) => {
    if (onOpenChange) onOpenChange(next);
    else setInternalOpen(next);
  };

  const [messages, setMessages] = useState<AiMessage[]>([
    { id: 'welcome', isUser: false, text: welcomeMessage },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages((prev) => {
      const rest = prev.filter((m) => m.id !== 'welcome');
      return [{ id: 'welcome', isUser: false, text: welcomeMessage }, ...rest];
    });
  }, [welcomeMessage]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, loading]);

  const handleResetChat = () => {
    if (loading) return;
    setMessages([{ id: 'welcome', isUser: false, text: welcomeMessage }]);
  };

  const formatErrorText = (raw?: string) => {
    if (!raw) {
      return lang === 'th'
        ? 'ไม่สามารถเชื่อมต่อ AI ได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง'
        : 'Unable to reach AI assistant right now.';
    }
    if (raw.includes('GEMINI_API_KEY')) {
      return lang === 'th'
        ? 'ยังไม่ได้ตั้งค่า GEMINI_API_KEY กรุณาเพิ่ม API Key ในเมนู Settings > Secrets เพื่อเริ่มใช้งาน AI Chatbot'
        : 'GEMINI_API_KEY is not configured yet. Please add it in Settings > Secrets to enable the AI Chatbot.';
    }
    return raw;
  };

  const sendPrompt = async (promptText: string) => {
    const clean = promptText.trim();
    if (!clean || loading) return;

    const history = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .map((m) => ({
        role: (m.isUser ? 'user' : 'model') as 'user' | 'model',
        text: m.text,
      }));

    const userMsg: AiMessage = { id: 'u-' + Date.now(), isUser: true, text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const res = await askAi(clean, roleName, contextInfo, history);
    setLoading(false);

    if (res.reply) {
      setMessages((prev) => [
        ...prev,
        { id: 'a-' + Date.now(), isUser: false, text: res.reply as string },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          id: 'e-' + Date.now(),
          isUser: false,
          text: formatErrorText(res.error),
          isError: true,
        },
      ]);
    }
  };

  return (
    <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-40 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          className="w-[330px] sm:w-[385px] bg-surface rounded-2xl border border-outline-variant p-4 shadow-2xl flex flex-col gap-3"
          role="dialog"
          aria-label={title}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[17px]">auto_awesome</span>
              </span>
              <div className="min-w-0">
                <h2 className="font-title text-title-md text-on-surface truncate">{title}</h2>
                <p className="text-[11px] text-on-surface-variant truncate">{subtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  disabled={loading}
                  title={lang === 'th' ? 'เริ่มแชทใหม่' : 'New chat'}
                  aria-label={lang === 'th' ? 'เริ่มแชทใหม่' : 'New chat'}
                  className="w-7 h-7 rounded-full hover:bg-surface-container-low flex items-center justify-center text-on-surface-variant disabled:opacity-40"
                >
                  <span className="material-symbols-outlined text-[16px]">refresh</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={`Close ${title}`}
                className="w-7 h-7 rounded-full hover:bg-surface-container-low flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {chips.map((chip, idx) => (
              <button
                key={chip.label}
                type="button"
                disabled={loading}
                onClick={() => sendPrompt(chip.prompt)}
                className={`px-2.5 py-1 rounded-full border border-outline-variant hover:border-primary text-[11px] font-label text-on-surface disabled:opacity-50 ${
                  idx === 0
                    ? 'bg-primary-container/45'
                    : idx === 1
                    ? 'bg-orange-container/55'
                    : 'bg-secondary-container/50'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div
            ref={scrollRef}
            className="rounded-xl bg-surface-container-low border border-outline-variant/70 p-3 flex flex-col gap-2.5 max-h-64 overflow-y-auto"
          >
            {messages.map((msg) =>
              msg.isUser ? (
                <div
                  key={msg.id}
                  className="self-end max-w-[85%] rounded-2xl rounded-tr-sm bg-on-surface text-surface px-3 py-2 text-body-sm"
                >
                  {msg.text}
                </div>
              ) : (
                <div key={msg.id} className="flex items-start gap-2 max-w-[92%]">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                      msg.isError ? 'bg-error text-on-error' : 'bg-primary text-on-primary'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[14px]">
                      {msg.isError ? 'error' : 'smart_toy'}
                    </span>
                  </span>
                  <div
                    className={`rounded-2xl rounded-tl-sm border px-3 py-2 text-body-sm whitespace-pre-line ${
                      msg.isError
                        ? 'bg-error-container border-error/30 text-on-error-container'
                        : 'bg-background border-outline-variant text-on-surface'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              )
            )}
            {loading && (
              <div className="flex items-center gap-2 text-body-sm text-on-surface-variant">
                <span className="w-6 h-6 rounded-full bg-primary/15 text-primary flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[14px] animate-spin">progress_activity</span>
                </span>
                <span>{lang === 'th' ? 'กำลังคิดคำตอบ...' : 'Thinking...'}</span>
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendPrompt(input);
            }}
            className="flex items-center gap-2 rounded-full bg-background border border-outline-variant px-3 py-1 focus-within:border-primary"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={placeholder}
              aria-label={placeholder}
              className="flex-1 bg-transparent border-0 focus:ring-0 focus:outline-none py-1 text-body-sm text-on-surface placeholder:text-on-surface-variant/75"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send"
              className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[15px]">send</span>
            </button>
          </form>
        </section>
      )}

      {showTriggerButton && (
        <button
          type="button"
          onClick={() => setOpen(!isOpen)}
          className="inline-flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full bg-on-surface text-surface font-label text-label-md shadow-lg hover:opacity-90"
        >
          {triggerAvatar ? (
            <img
              src={triggerAvatar}
              alt={triggerLabel}
              className="w-7 h-7 rounded-full object-cover border border-surface/30 shrink-0"
              referrerPolicy="no-referrer"
            />
          ) : (
            <span className="w-7 h-7 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
            </span>
          )}
          <span>{triggerLabel}</span>
        </button>
      )}
    </div>
  );
}
