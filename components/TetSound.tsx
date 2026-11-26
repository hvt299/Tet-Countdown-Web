'use client';

import { useEffect, useRef, useState } from 'react';
import { checkTetState } from '@/utils/tetHelper';
import { useMusicStore } from '@/store/useMusicStore';
import { Disc3, Music2, Sparkles, Volume2, VolumeX } from 'lucide-react';

const FIREWORK_SOUND_URL = '/audio/phao-no.mp3';

export default function TetSound() {
  const { isPlaying, currentSongUrl, togglePlay } = useMusicStore();
  const bgMusicRef = useRef<HTMLAudioElement | null>(null);
  const fireworkRef = useRef<HTMLAudioElement | null>(null);

  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [showVolume, setShowVolume] = useState(false);

  useEffect(() => {
    if (bgMusicRef.current) {
      bgMusicRef.current.volume = isMuted ? 0 : volume;
    }
    if (fireworkRef.current) {
      // Âm lượng tiếng pháo êm dịu, nhỏ hơn nhạc nền để giữ sự du dương của bài hát
      fireworkRef.current.volume = isMuted ? 0 : Math.min(0.35, volume * 0.35);
    }
  }, [volume, isMuted]);

  useEffect(() => {
    let fireworkTimer: NodeJS.Timeout | null = null;

    const handleAudioPlay = async () => {
      const { isTet } = checkTetState();

      if (!bgMusicRef.current || !fireworkRef.current) return;

      if (!isPlaying) {
        bgMusicRef.current.pause();
        fireworkRef.current.pause();
        if (fireworkTimer) clearInterval(fireworkTimer);
      } else {
        try {
          await bgMusicRef.current.play();

          if (isTet) {
            // Nổ 1 tràng ngắn mừng năm mới thay vì loop liên tục
            try {
              fireworkRef.current.currentTime = 0;
              await fireworkRef.current.play();
              setTimeout(() => {
                if (fireworkRef.current) fireworkRef.current.pause();
              }, 6000);
            } catch {
              // ignore
            }

            // Định kỳ mỗi 35 giây nổ nhẹ 1 tràng ngắn tạo không khí
            fireworkTimer = setInterval(() => {
              if (fireworkRef.current && isPlaying && !isMuted) {
                fireworkRef.current.currentTime = 0;
                fireworkRef.current.play().catch(() => {});
                setTimeout(() => {
                  if (fireworkRef.current) fireworkRef.current.pause();
                }, 6000);
              }
            }, 35000);
          } else {
            fireworkRef.current.pause();
            if (fireworkTimer) clearInterval(fireworkTimer);
          }
        } catch (error) {
          // Autoplay was blocked
        }
      }
    };

    handleAudioPlay();

    return () => {
      if (fireworkTimer) clearInterval(fireworkTimer);
    };
  }, [isPlaying, currentSongUrl, isMuted]);

  const handleVolumeChange = (val: number) => {
    setVolume(val);
    if (val > 0 && isMuted) setIsMuted(false);
  };

  const handleMute = () => {
    if (isMuted || volume === 0) {
      setIsMuted(false);
      if (volume === 0) setVolume(0.5);
    } else {
      setIsMuted(true);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 md:bottom-6 md:right-6">
      <audio ref={bgMusicRef} src={currentSongUrl || ''} loop preload="auto" />
      <audio ref={fireworkRef} src={FIREWORK_SOUND_URL} preload="auto" />

      {/* VOLUME POPOVER */}
      {showVolume && (
        <div className="absolute bottom-16 right-0 w-60 rounded-2xl border border-yellow-400/35 bg-gradient-to-br from-red-950/95 via-red-900/95 to-amber-950/95 p-4 shadow-[0_0_30px_rgba(234,179,8,0.25)] backdrop-blur-xl animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-yellow-400" />
            <span className="font-serif text-sm font-bold text-yellow-300">Âm Lượng Nhạc Xuân</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleMute}
              aria-label={isMuted || volume === 0 ? 'Bật tiếng' : 'Tắt tiếng'}
              className="shrink-0 rounded-full p-1.5 text-yellow-200/80 transition hover:bg-white/10 hover:text-yellow-100 focus-visible:outline-none"
            >
              {isMuted || volume === 0 ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
            </button>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={(e) => handleVolumeChange(Number(e.target.value))}
              className="h-1.5 min-w-0 flex-1 cursor-pointer appearance-none rounded-full bg-white/20 accent-yellow-400 focus-visible:outline-none"
            />

            <span className="w-9 text-right text-xs font-semibold tabular-nums text-yellow-100">
              {Math.round((isMuted ? 0 : volume) * 100)}%
            </span>
          </div>

          <p className="mt-3 text-center text-[11px] text-yellow-100/50">Giai điệu rước tài lộc vào nhà 🌸</p>
        </div>
      )}

      {/* CALL TO ACTION TOOLTIP */}
      {!isPlaying && !showVolume && (
        <div className="absolute bottom-16 right-0 w-52 animate-bounce rounded-2xl border border-yellow-400/30 bg-gradient-to-br from-red-900/95 via-red-950/95 to-amber-950/95 p-3 text-center shadow-[0_0_25px_rgba(234,179,8,0.2)] backdrop-blur-xl md:bottom-18">
          <div className="mb-1 flex items-center justify-center gap-1.5 text-yellow-300">
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="text-xs font-bold tracking-wide text-yellow-200">Giai Điệu Đón Xuân</span>
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
          </div>
          <p className="text-xs leading-snug text-red-100/90">Bật chút nhạc xuân, cho lòng thêm rộn ràng nhé! 🧧</p>
          <div className="absolute -bottom-1.5 right-5 h-3 w-3 rotate-45 border-b border-r border-yellow-400/30 bg-red-950" />
        </div>
      )}

      {/* MAIN MUSIC TOGGLE BUTTON */}
      <div className="relative">
        <button
          type="button"
          onClick={togglePlay}
          title={isPlaying ? 'Tạm dừng nhạc Tết' : 'Phát nhạc Tết rộn ràng'}
          aria-label={isPlaying ? 'Tạm dừng nhạc Tết' : 'Phát nhạc Tết rộn ràng'}
          aria-pressed={isPlaying}
          className={`group relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-yellow-400/80 shadow-[0_0_25px_rgba(234,179,8,0.25)] backdrop-blur-xl transition-all duration-300 hover:scale-110 hover:border-yellow-300 md:h-14 md:w-14 ${
            isPlaying
              ? 'bg-gradient-to-br from-yellow-300 via-amber-500 to-yellow-600 shadow-[0_0_30px_rgba(234,179,8,0.4)]'
              : 'bg-gradient-to-br from-red-900/95 via-red-950/95 to-amber-950/95'
          }`}
        >
          <span className="pointer-events-none absolute inset-1 rounded-full border border-white/15" />
          {isPlaying ? (
            <Disc3 className="relative z-10 h-6 w-6 animate-spin text-red-950" />
          ) : (
            <Music2 className="relative z-10 h-6 w-6 animate-pulse text-yellow-300 transition-colors group-hover:text-yellow-100" />
          )}
        </button>

        {/* VOLUME TRIGGER BUTTON */}
        <button
          type="button"
          onClick={() => setShowVolume((prev) => !prev)}
          title={showVolume ? 'Đóng chỉnh âm lượng' : 'Chỉnh âm lượng'}
          className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full border border-yellow-300/80 bg-red-950 text-yellow-300 shadow-md transition hover:scale-110 hover:bg-red-900"
        >
          {showVolume ? (
            <span className="text-xs font-bold">×</span>
          ) : isMuted || volume === 0 ? (
            <VolumeX className="h-3 w-3" />
          ) : (
            <Volume2 className="h-3 w-3" />
          )}
        </button>
      </div>
    </div>
  );
}
