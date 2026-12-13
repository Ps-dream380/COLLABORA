import { useCollabora } from '../context/CollaboraContext';
import { TopBar } from '../components/TopBar';
import { MobileBottomNav } from '../components/AppChrome';
import { ASSETS } from '../constants/assets';

export function Error404() {
  const { navigate, lang } = useCollabora();

  return (
    <div className="bg-background text-on-surface font-body min-h-screen flex flex-col">
      <TopBar activeTab="error-404" activeLabel="404" activeIcon="error_outline" />

      <main className="flex-1 flex items-center justify-center px-6 py-12 pb-24 md:pb-12">
        <div className="max-w-md w-full flex flex-col items-center text-center gap-5">
          {/* 3D COLLABORA Mascot Illustration */}
          <div className="mascot-float w-80 h-60 sm:w-[380px] sm:h-[270px] flex items-center justify-center">
            <img
              src={ASSETS.errorMascot}
              alt="COLLABORA mascot searching with a magnifying glass"
              className="w-full h-full object-contain drop-shadow-sm"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="flex flex-col items-center gap-2">
            <h1 className="font-display text-display-lg text-primary tracking-tight">Whoops!</h1>
            <p className="text-body-lg text-on-surface-variant">
              {lang === 'th'
                ? 'ดูเหมือนหน้านี้จะหลงทางไปแล้ว หรือลิงก์โปรเจกต์อาจถูกย้ายที่อยู่'
                : 'The page got lost in space, or the project link has moved.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('explore')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-primary text-on-primary font-label text-label-lg hover:opacity-90 transition-opacity shadow-sm"
            >
              <span className="material-symbols-outlined text-[18px]">explore</span>
              <span>{lang === 'th' ? 'กลับหน้า Explore' : 'Back to Explore'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('landing')}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-surface border border-outline-variant text-on-surface font-label text-label-lg hover:bg-surface-container-low transition-colors"
            >
              <span className="material-symbols-outlined text-[18px]">refresh</span>
              <span>{lang === 'th' ? 'ลองใหม่อีกครั้ง' : 'Try Again'}</span>
            </button>
          </div>
        </div>
      </main>

      <MobileBottomNav activeTab="explore" />
    </div>
  );
}
