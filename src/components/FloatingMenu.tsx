import {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {GripHorizontal, Minus, PictureInPicture2, Plus, X} from 'lucide-react';
import type {FloatingSwitchOption, SwitchKey, SwitchState} from '../types/panel';

const SWITCH_OPTIONS: FloatingSwitchOption[] = [
  {key: 'aimbot', label: 'AIMBOT'},
  {key: 'exp', label: 'EXP'},
  {key: 'antiban', label: 'ANTI BAN'},
];

interface DocumentPictureInPictureAPI {
  requestWindow: (options?: {width?: number; height?: number}) => Promise<Window>;
}

interface FloatingMenuProps {
  isOpen: boolean;
  isMinimized: boolean;
  position: {x: number; y: number} | null;
  switches: SwitchState;
  lastActionText: string;
  onToggleSwitch: (key: SwitchKey, label: string) => void;
  onToggleMinimize: () => void;
  onPositionChange: (pos: {x: number; y: number} | null) => void;
  onClose: () => void;
}

export function FloatingMenu({
  isOpen,
  isMinimized,
  position,
  switches,
  lastActionText,
  onToggleSwitch,
  onToggleMinimize,
  onPositionChange,
  onClose,
}: FloatingMenuProps) {
  const [pipWindow, setPipWindow] = useState<Window | null>(null);
  const [pipNotice, setPipNotice] = useState<string | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    dragging: boolean;
    startX: number;
    startY: number;
    startLeft: number;
    startTop: number;
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    startLeft: 0,
    startTop: 0,
  });

  useEffect(() => {
    if (!isOpen && pipWindow) {
      pipWindow.close();
      setPipWindow(null);
    }
  }, [isOpen, pipWindow]);

  useEffect(() => {
    return () => {
      if (pipWindow && !pipWindow.closed) {
        pipWindow.close();
      }
    };
  }, [pipWindow]);

  useEffect(() => {
    if (!isOpen || !position || pipWindow) return;

    const handleResize = () => {
      if (!menuRef.current) return;
      const rect = menuRef.current.getBoundingClientRect();
      const maxX = Math.max(0, window.innerWidth - rect.width);
      const maxY = Math.max(0, window.innerHeight - rect.height);
      onPositionChange({
        x: Math.max(0, Math.min(maxX, position.x)),
        y: Math.max(0, Math.min(maxY, position.y)),
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isOpen, position, pipWindow, onPositionChange]);

  if (!isOpen) return null;

  const activeCount = Object.values(switches).filter(Boolean).length;

  const handlePopOut = async () => {
    if (pipWindow && !pipWindow.closed) {
      pipWindow.close();
      setPipWindow(null);
      return;
    }

    const dPip = (
      window as Window & {documentPictureInPicture?: DocumentPictureInPictureAPI}
    ).documentPictureInPicture;

    if (!dPip) {
      setPipNotice(
        'Overlaying other apps requires a native Android app (SYSTEM_ALERT_WINDOW) or desktop Chrome/Edge.',
      );
      return;
    }

    try {
      const newPip = await dPip.requestWindow({width: 300, height: 320});

      document.head.querySelectorAll('style, link[rel="stylesheet"]').forEach((node) => {
        newPip.document.head.appendChild(node.cloneNode(true));
      });
      newPip.document.title = 'BW ANIME X';
      newPip.document.body.className = 'bg-[#151515] text-white m-0 p-0 overflow-hidden';

      newPip.addEventListener('pagehide', () => {
        setPipWindow(null);
      });

      setPipNotice(null);
      setPipWindow(newPip);
    } catch {
      setPipNotice(
        'Pop-out window was blocked by the preview frame or browser. Overlaying other apps natively requires an Android app.',
      );
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pipWindow) return;
    if ((e.target as HTMLElement).closest('button')) return;
    if (!menuRef.current) return;

    const rect = menuRef.current.getBoundingClientRect();
    dragStateRef.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: rect.left,
      startTop: rect.top,
    };

    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging || !menuRef.current) return;

    const {startX, startY, startLeft, startTop} = dragStateRef.current;
    const rawX = startLeft + (e.clientX - startX);
    const rawY = startTop + (e.clientY - startY);

    const maxX = Math.max(0, window.innerWidth - menuRef.current.offsetWidth);
    const maxY = Math.max(0, window.innerHeight - menuRef.current.offsetHeight);

    onPositionChange({
      x: Math.max(0, Math.min(maxX, rawX)),
      y: Math.max(0, Math.min(maxY, rawY)),
    });
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const switchListContent = (
    <div className="space-y-2.5 p-3.5">
      {SWITCH_OPTIONS.map((option) => {
        const isActive = switches[option.key];
        return (
          <div
            key={option.key}
            className="flex min-h-[48px] items-center justify-between rounded-xl border border-[#353535] bg-[#222222] px-3.5 py-2"
          >
            <span className="text-sm font-semibold tracking-wide text-neutral-100">
              {option.label}
            </span>

            <button
              type="button"
              role="switch"
              aria-checked={isActive}
              aria-label={`Toggle ${option.label}`}
              onClick={() => onToggleSwitch(option.key, option.label)}
              className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5555] ${
                isActive ? 'bg-[#e21b1b]' : 'bg-[#525252]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-150 ${
                  isActive ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        );
      })}

      <div className="flex items-center justify-between pt-1 text-xs text-[#ff9999]">
        <span aria-live="polite">{lastActionText}</span>
        <span className="tabular-nums text-neutral-400">{activeCount}/3 active</span>
      </div>

      {pipNotice && (
        <p className="rounded-lg border border-[#3a2020] bg-[#1e1212] px-2.5 py-2 text-[11px] leading-relaxed text-neutral-300">
          {pipNotice}
        </p>
      )}
    </div>
  );

  if (pipWindow && !pipWindow.closed) {
    return (
      <>
        {createPortal(
          <div className="flex min-h-screen flex-col bg-[#151515] text-white">
            <div className="flex items-center justify-between bg-gradient-to-r from-[#850000] to-[#ed2020] px-3.5 py-2.5">
              <span className="font-display text-base font-bold tracking-wider text-white">
                BW ANIME X
              </span>
              <button
                type="button"
                onClick={handlePopOut}
                className="rounded-lg bg-[#570000] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#3d0000]"
              >
                Dock
              </button>
            </div>
            {switchListContent}
          </div>,
          pipWindow.document.body,
        )}
        <aside className="fixed right-4 bottom-5 z-50 rounded-2xl border border-[#ff3030] bg-[#151515] px-4 py-3 text-xs text-neutral-200 shadow-lg">
          <div className="flex items-center gap-3">
            <span>Floating in external window</span>
            <button
              type="button"
              onClick={handlePopOut}
              className="rounded-lg bg-[#a80000] px-2.5 py-1 font-semibold text-white hover:bg-[#c80000]"
            >
              Dock Back
            </button>
          </div>
        </aside>
      </>
    );
  }

  return (
    <aside
      ref={menuRef}
      aria-label="Floating Control Overlay"
      style={
        position
          ? {left: `${position.x}px`, top: `${position.y}px`, right: 'auto', bottom: 'auto'}
          : undefined
      }
      className={`fixed right-4 bottom-5 z-50 overflow-hidden rounded-2xl border border-[#ff3030] bg-[#151515] shadow-[0_14px_40px_rgba(0,0,0,0.8)] transition-[width] duration-150 ${
        isMinimized ? 'w-[210px]' : 'w-[288px]'
      }`}
    >
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="flex cursor-grab touch-none select-none items-center justify-between gap-2 bg-gradient-to-r from-[#850000] to-[#ed2020] px-3.5 py-2.5 active:cursor-grabbing"
      >
        <div className="flex min-w-0 items-center gap-1.5">
          <GripHorizontal className="h-4 w-4 shrink-0 text-white/75" aria-hidden="true" />
          <span className="truncate font-display text-base font-bold tracking-wider text-white">
            BW ANIME X
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={handlePopOut}
            title="Pin as floating always-on-top window (where supported)"
            aria-label="Pop out floating window"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#570000] text-white transition-colors duration-150 hover:bg-[#3d0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <PictureInPicture2 className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMinimize}
            aria-label={isMinimized ? 'Restore floating menu' : 'Minimize floating menu'}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#570000] text-white transition-colors duration-150 hover:bg-[#3d0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isMinimized ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close floating menu"
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#570000] text-white transition-colors duration-150 hover:bg-[#3d0000] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {!isMinimized && switchListContent}
    </aside>
  );
}
