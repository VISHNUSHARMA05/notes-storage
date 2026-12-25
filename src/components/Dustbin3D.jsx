import { useEffect, useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Folder, Sparkles, Trash2 } from 'lucide-react';

const BURST_PARTICLES = Array.from({ length: 12 }, (_, idx) => {
  const angle = (idx / 12) * Math.PI * 2;
  return {
    id: idx,
    dx: Math.cos(angle) * (38 + (idx % 3) * 14),
    dy: Math.sin(angle) * (34 + (idx % 2) * 16) - 18,
    color: idx % 2 === 0 ? '#F3D37A' : '#60A5FA',
  };
});

export default function Dustbin3D({ isDraggingAny, crumpleEvent }) {
  const [showIdleHint, setShowIdleHint] = useState(false);
  const { isOver, setNodeRef } = useDroppable({
    id: 'dustbin-3d',
    data: { accepts: ['folder', 'file'], isDustbin: true },
  });

  useEffect(() => {
    if (!showIdleHint) return undefined;
    const timer = setTimeout(() => setShowIdleHint(false), 2400);
    return () => clearTimeout(timer);
  }, [showIdleHint]);

  const isLidOpen = isOver;
  const isBursting = Boolean(crumpleEvent);

  return (
    <div
      ref={setNodeRef}
      onClick={() => {
        if (!isDraggingAny) setShowIdleHint(true);
      }}
      aria-label="3D Dustbin Drop Zone"
      className="fixed bottom-4 right-4 z-40 cursor-pointer select-none p-2 sm:bottom-6 sm:right-6"
    >
      {/* Contextual Hint Pill */}
      <AnimatePresence>
        {(isDraggingAny || showIdleHint) && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.9 }}
            className={`mb-2.5 whitespace-nowrap rounded-full border px-3 py-1 text-center text-[11px] font-semibold shadow-lg backdrop-blur-md ${
              isOver
                ? 'border-rose-400/70 bg-rose-500/25 text-rose-100 shadow-rose-500/30'
                : 'border-[#D4AF37]/50 bg-[#0B132B]/90 text-[#F3D37A]'
            }`}
          >
            {isOver
              ? 'Release to crumple & delete'
              : isDraggingAny
                ? 'Drop here to delete'
                : 'Drag files or folders here to delete'}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Interactive 3D Metallic/Glass Dustbin Assembly */}
      <motion.div
        animate={{
          scale: isOver ? 1.22 : isDraggingAny ? 1.12 : 1,
          y: isOver ? -8 : isDraggingAny ? -4 : 0,
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 22 }}
        className="relative mx-auto flex h-24 w-24 items-end justify-center perspective-1000"
      >
        {/* Floor Ambient Glow Ring */}
        <motion.div
          animate={{
            scale: isOver ? 1.35 : isDraggingAny ? 1.18 : 0.95,
            opacity: isOver ? 0.95 : isDraggingAny ? 0.72 : 0.35,
          }}
          className="pointer-events-none absolute -bottom-2 h-8 w-24 rounded-full blur-md"
          style={{
            background: isOver
              ? 'radial-gradient(circle, rgba(244, 63, 94, 0.75) 0%, rgba(212, 175, 55, 0.45) 55%, transparent 75%)'
              : 'radial-gradient(circle, rgba(212, 175, 55, 0.55) 0%, rgba(59, 130, 246, 0.35) 55%, transparent 75%)',
          }}
        />

        {/* Particle Burst on Drop */}
        <AnimatePresence>
          {isBursting && (
            <div
              key={`burst-${crumpleEvent.timestamp}`}
              className="pointer-events-none absolute top-4 z-30"
            >
              {BURST_PARTICLES.map((p) => (
                <motion.span
                  key={p.id}
                  initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
                  animate={{ x: p.dx, y: p.dy, scale: 0, opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.62, ease: 'easeOut' }}
                  className="absolute h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: p.color,
                    boxShadow: `0 0 10px ${p.color}`,
                  }}
                />
              ))}
            </div>
          )}
        </AnimatePresence>

        {/* Crumpling Ghost Item Falling Into Bin */}
        <AnimatePresence>
          {crumpleEvent && (
            <motion.div
              key={`crumple-${crumpleEvent.timestamp}`}
              initial={{ y: -58, scale: 1.05, rotate: 0, opacity: 1 }}
              animate={{ y: 12, scale: 0.14, rotate: 280, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-none absolute top-1 z-20 flex h-12 w-12 items-center justify-center rounded-xl border border-[#F3D37A]/70 bg-gradient-to-br from-[#F3D37A]/35 to-blue-600/40 shadow-royal-gold backdrop-blur-md"
            >
              {crumpleEvent.type === 'folder' ? (
                <Folder className="h-6 w-6 text-[#F3D37A]" />
              ) : (
                <FileText className="h-6 w-6 text-blue-200" />
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* 3D Bin Container */}
        <div className="relative flex flex-col items-center preserve-3d">
          {/* Hinged 3D Metallic Lid */}
          <motion.div
            animate={{
              rotateX: isLidOpen ? -118 : 0,
              y: isLidOpen ? -5 : 0,
            }}
            transition={
              isLidOpen
                ? { type: 'spring', stiffness: 260, damping: 20 }
                : { type: 'spring', stiffness: 520, damping: 16 }
            }
            style={{
              transformOrigin: '50% 100%',
              transformStyle: 'preserve-3d',
            }}
            className="relative z-20 -mb-1 flex flex-col items-center"
          >
            {/* Top Lid Handle */}
            <div className="h-2 w-7 rounded-t-md border border-[#F3D37A]/70 border-b-0 bg-gradient-to-r from-[#9E7B1C] via-[#F3D37A] to-[#9E7B1C] shadow-sm" />
            {/* Lid Dome */}
            <div
              className="relative h-4 w-[76px] rounded-t-xl border border-[#D4AF37]/65 shadow-lg"
              style={{
                background:
                  'linear-gradient(180deg, rgba(46, 62, 114, 0.96) 0%, rgba(15, 23, 52, 0.98) 65%, rgba(212, 175, 55, 0.45) 100%)',
                boxShadow:
                  'inset 0 2px 4px rgba(255,255,255,0.28), 0 4px 12px rgba(0,0,0,0.65)',
              }}
            >
              <div className="mx-auto mt-1 h-[2px] w-10 rounded-full bg-white/30" />
            </div>
          </motion.div>

          {/* Bin Mouth / Inner Energy Core */}
          <div
            className="relative z-10 h-3 w-[72px] rounded-[50%] border transition-colors duration-200"
            style={{
              borderColor: isOver ? 'rgba(244, 63, 94, 0.85)' : 'rgba(212, 175, 55, 0.55)',
              background: isOver
                ? 'radial-gradient(ellipse at center, rgba(244,63,94,0.65) 0%, #050814 75%)'
                : 'radial-gradient(ellipse at center, rgba(59,130,246,0.35) 0%, #040712 75%)',
            }}
          />

          {/* Tapered 3D Metallic/Glass Body */}
          <div
            className="relative -mt-1.5 flex h-16 w-[66px] items-center justify-center overflow-hidden rounded-b-2xl border border-t-0 transition-all duration-200"
            style={{
              clipPath: 'polygon(0% 0%, 100% 0%, 88% 100%, 12% 100%)',
              borderColor: isOver ? 'rgba(244, 63, 94, 0.6)' : 'rgba(255, 255, 255, 0.18)',
              background:
                'linear-gradient(90deg, rgba(10,16,38,0.95) 0%, rgba(35,54,108,0.8) 28%, rgba(86,120,196,0.36) 46%, rgba(16,25,58,0.92) 72%, rgba(7,11,26,0.98) 100%)',
              boxShadow: isOver
                ? '0 14px 28px rgba(244, 63, 94, 0.45)'
                : isDraggingAny
                  ? '0 14px 28px rgba(212, 175, 55, 0.35)'
                  : '0 14px 24px rgba(0, 0, 0, 0.8)',
            }}
          >
            {/* Vertical Glass Ribs */}
            <div className="pointer-events-none absolute inset-0 flex justify-evenly px-2.5 opacity-45">
              <div className="h-full w-[2px] bg-gradient-to-b from-[#F3D37A]/60 via-blue-300/20 to-transparent" />
              <div className="h-full w-[2px] bg-gradient-to-b from-white/50 via-blue-300/20 to-transparent" />
              <div className="h-full w-[2px] bg-gradient-to-b from-[#F3D37A]/60 via-blue-300/20 to-transparent" />
            </div>

            {/* Center Emblem */}
            <div className="relative z-10 flex flex-col items-center">
              {isOver ? (
                <Sparkles className="h-5 w-5 animate-pulse text-rose-300" />
              ) : (
                <Trash2
                  className={`h-5 w-5 transition-colors ${
                    isDraggingAny ? 'text-[#F3D37A]' : 'text-slate-300/80'
                  }`}
                />
              )}
            </div>

            {/* Bottom Gold Metallic Collar */}
            <div className="pointer-events-none absolute bottom-0 inset-x-2 h-1.5 rounded-full bg-gradient-to-r from-[#9E7B1C] via-[#F3D37A] to-[#9E7B1C] opacity-85" />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
