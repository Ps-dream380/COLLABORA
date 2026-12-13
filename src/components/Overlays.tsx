import { useState, useEffect } from 'react';
import { useCollabora } from '../context/CollaboraContext';

export function ToastBanner() {
  const { toast } = useCollabora();
  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 bg-success text-on-success px-4 py-3 rounded-md shadow-lg flex items-center gap-2.5"
    >
      <span className="material-symbols-outlined text-[20px]">check_circle</span>
      <span className="font-label text-label-lg">{toast}</span>
    </div>
  );
}

interface GroupChatCallModalProps {
  open: boolean;
  onClose: () => void;
  initialMode?: 'chat' | 'voice' | 'video';
}

export function GroupChatCallModal({ open, onClose, initialMode = 'chat' }: GroupChatCallModalProps) {
  const { activeProject, addChatMessage, lang, user, showToast } = useCollabora();
  const [mode, setMode] = useState<'chat' | 'voice' | 'video'>(initialMode);
  const [muted, setMuted] = useState(false);
  const [camOn, setCamOn] = useState(initialMode === 'video');
  const [msgText, setMsgText] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setCamOn(initialMode === 'video');
  }, [initialMode, open]);

  if (!open) return null;

  const messages = activeProject?.chatMessages || [];
  const members = activeProject?.members || [
    { name: user.name || 'You', role: 'Project Lead' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Group Chat & Team Call"
    >
      <div className="bg-surface rounded-2xl border border-outline-variant w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-[#201A19] dark:bg-[#19161C] text-[#FFF2EF] flex items-center justify-between gap-3 border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-full bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[18px]">forum</span>
            </span>
            <div className="min-w-0">
              <h2 className="font-title text-title-md text-[#FFF2EF] truncate">
                {activeProject ? `${activeProject.title} — Team Room` : lang === 'th' ? 'ห้องแชทและประชุมทีม' : 'Group Chat & Team Room'}
              </h2>
              <p className="text-[11px] text-[#FFF2EF]/70">
                {members.length} {lang === 'th' ? 'สมาชิกในทีม' : 'team members'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMode('chat')}
              className={`px-3 py-1 rounded-full text-label-sm font-label ${
                mode === 'chat' ? 'bg-white text-[#201A19]' : 'bg-white/15 text-[#FFF2EF]'
              }`}
            >
              Chat
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('voice');
                showToast(lang === 'th' ? 'เริ่มห้องสนทนาเสียงแล้ว' : 'Voice channel active');
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                mode === 'voice' ? 'bg-success text-on-success' : 'bg-white/15 text-[#FFF2EF] hover:bg-white/25'
              }`}
              title="Voice Call"
            >
              <span className="material-symbols-outlined text-[16px]">call</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('video');
                setCamOn(true);
                showToast(lang === 'th' ? 'เปิดห้องประชุมวิดีโอแล้ว' : 'Video room active');
              }}
              className={`w-8 h-8 rounded-full flex items-center justify-center ${
                mode === 'video' ? 'bg-primary text-on-primary' : 'bg-white/15 text-[#FFF2EF] hover:bg-white/25'
              }`}
              title="Video Call"
            >
              <span className="material-symbols-outlined text-[16px]">videocam</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="w-8 h-8 rounded-full hover:bg-white/15 flex items-center justify-center text-[#FFF2EF]"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {/* Active Call Stage when in Voice/Video */}
        {mode !== 'chat' && (
          <div className="bg-[#27201F] text-[#FFF2EF] px-5 py-4 border-b border-white/10 flex flex-col gap-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {members.map((m) => (
                <div
                  key={m.name}
                  className="rounded-xl bg-white/10 border border-white/15 p-3 flex flex-col items-center justify-center gap-1.5 text-center"
                >
                  <span className="w-10 h-10 rounded-full bg-primary text-on-primary flex items-center justify-center font-label text-label-md">
                    {m.name.slice(0, 2).toUpperCase()}
                  </span>
                  <span className="font-label text-label-md text-[#FFF2EF] truncate max-w-full">{m.name}</span>
                  <span className="text-[11px] text-[#FFF2EF]/70">{m.role}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setMuted(!muted)}
                className={`px-3 py-1.5 rounded-full font-label text-label-sm flex items-center gap-1 ${
                  muted ? 'bg-error text-on-error' : 'bg-white/20 text-[#FFF2EF]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{muted ? 'mic_off' : 'mic'}</span>
                <span>{muted ? 'Muted' : 'Mic On'}</span>
              </button>
              <button
                type="button"
                onClick={() => setCamOn(!camOn)}
                className={`px-3 py-1.5 rounded-full font-label text-label-sm flex items-center gap-1 ${
                  camOn ? 'bg-primary text-on-primary' : 'bg-white/20 text-[#FFF2EF]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{camOn ? 'videocam' : 'videocam_off'}</span>
                <span>{camOn ? 'Camera On' : 'Camera Off'}</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('chat')}
                className="px-3 py-1.5 rounded-full bg-error text-on-error font-label text-label-sm"
              >
                End Call
              </button>
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 bg-background flex flex-col gap-3 min-h-[240px]">
          {messages.length === 0 ? (
            <div className="m-auto text-center max-w-xs flex flex-col items-center gap-2 py-8">
              <span className="w-12 h-12 rounded-full bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined text-[24px]">chat_bubble_outline</span>
              </span>
              <p className="font-title text-title-md text-on-surface">
                {lang === 'th' ? 'ยังไม่มีข้อความในห้องนี้' : 'No messages yet'}
              </p>
              <p className="text-body-sm text-on-surface-variant">
                {lang === 'th'
                  ? 'พิมพ์ข้อความเพื่อเริ่มคุยกับเพื่อนร่วมทีมได้เลย'
                  : 'Send a message to start coordinating with your team.'}
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="rounded-xl bg-surface border border-outline-variant px-3.5 py-2.5 flex flex-col gap-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-md text-on-surface">{m.sender}</span>
                  <span className="text-[11px] text-on-surface-variant tabular-nums">{m.time}</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">{m.text}</p>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!msgText.trim()) return;
            if (activeProject) {
              addChatMessage(activeProject.id, msgText);
            } else {
              showToast(lang === 'th' ? 'สร้างหรือเลือกโปรเจกต์เพื่อบันทึกแชท' : 'Create or select a project first');
            }
            setMsgText('');
          }}
          className="p-4 bg-surface border-t border-outline-variant flex items-center gap-2"
        >
          <input
            type="text"
            value={msgText}
            onChange={(e) => setMsgText(e.target.value)}
            placeholder={lang === 'th' ? 'พิมพ์ข้อความถึงทีม...' : 'Message your team...'}
            className="flex-1 px-4 py-2 rounded-full bg-background border border-outline-variant text-body-sm text-on-surface focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={!msgText.trim()}
            className="px-4 py-2 rounded-full bg-primary text-on-primary font-label text-label-md disabled:opacity-50"
          >
            {lang === 'th' ? 'ส่ง' : 'Send'}
          </button>
        </form>
      </div>
    </div>
  );
}
