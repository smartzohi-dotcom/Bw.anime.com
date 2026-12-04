import {useEffect, useState} from 'react';
import {Check, ChevronDown, ChevronUp, Layers, Lock, RotateCcw, Shield, Terminal} from 'lucide-react';
import {ControlCard} from './components/ControlCard';
import {FloatingMenu} from './components/FloatingMenu';
import type {GameTitle, SwitchKey, SwitchState} from './types/panel';

const STORAGE_KEY = 'bw_anime_x_panel_v1';

const INITIAL_SWITCHES: SwitchState = {
  aimbot: false,
  exp: false,
  antiban: false,
};

const GAMES: GameTitle[] = ['FREE FIRE', 'FREE FIRE MAX'];

interface PersistedPanelState {
  permissionChecked: boolean;
  shizukuChecked: boolean;
  selectedGame: GameTitle | null;
  isFloatingMenuOpen: boolean;
  isFloatingMinimized: boolean;
  floatingPosition: {x: number; y: number} | null;
  switches: SwitchState;
  menuStatusText: string;
}

function loadPersistedState(): PersistedPanelState {
  const defaults: PersistedPanelState = {
    permissionChecked: false,
    shizukuChecked: false,
    selectedGame: null,
    isFloatingMenuOpen: false,
    isFloatingMinimized: false,
    floatingPosition: null,
    switches: INITIAL_SWITCHES,
    menuStatusText: 'All options OFF',
  };

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PersistedPanelState>;
    return {
      permissionChecked: Boolean(parsed.permissionChecked),
      shizukuChecked: Boolean(parsed.shizukuChecked),
      selectedGame:
        parsed.selectedGame === 'FREE FIRE' || parsed.selectedGame === 'FREE FIRE MAX'
          ? parsed.selectedGame
          : null,
      isFloatingMenuOpen: Boolean(parsed.isFloatingMenuOpen),
      isFloatingMinimized: Boolean(parsed.isFloatingMinimized),
      floatingPosition:
        parsed.floatingPosition &&
        typeof parsed.floatingPosition.x === 'number' &&
        typeof parsed.floatingPosition.y === 'number'
          ? parsed.floatingPosition
          : null,
      switches: {
        aimbot: Boolean(parsed.switches?.aimbot),
        exp: Boolean(parsed.switches?.exp),
        antiban: Boolean(parsed.switches?.antiban),
      },
      menuStatusText:
        typeof parsed.menuStatusText === 'string' && parsed.menuStatusText
          ? parsed.menuStatusText
          : 'All options OFF',
    };
  } catch {
    return defaults;
  }
}

export default function App() {
  const [initial] = useState<PersistedPanelState>(() => loadPersistedState());

  const [permissionChecked, setPermissionChecked] = useState(initial.permissionChecked);
  const [shizukuChecked, setShizukuChecked] = useState(initial.shizukuChecked);

  const [showGames, setShowGames] = useState(false);
  const [selectedGame, setSelectedGame] = useState<GameTitle | null>(initial.selectedGame);

  const [isFloatingMenuOpen, setIsFloatingMenuOpen] = useState(initial.isFloatingMenuOpen);
  const [isFloatingMinimized, setIsFloatingMinimized] = useState(initial.isFloatingMinimized);
  const [floatingPosition, setFloatingPosition] = useState<{x: number; y: number} | null>(
    initial.floatingPosition,
  );
  const [switches, setSwitches] = useState<SwitchState>(initial.switches);
  const [menuStatusText, setMenuStatusText] = useState(initial.menuStatusText);

  useEffect(() => {
    try {
      const payload: PersistedPanelState = {
        permissionChecked,
        shizukuChecked,
        selectedGame,
        isFloatingMenuOpen,
        isFloatingMinimized,
        floatingPosition,
        switches,
        menuStatusText,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors
    }
  }, [
    permissionChecked,
    shizukuChecked,
    selectedGame,
    isFloatingMenuOpen,
    isFloatingMinimized,
    floatingPosition,
    switches,
    menuStatusText,
  ]);

  const permissionStatus = permissionChecked
    ? 'Permission status: Demo only'
    : 'Permission not granted';
  const shizukuStatus = shizukuChecked ? 'Shizuku is not connected' : 'Not connected';

  const handleGrantPermission = () => {
    setPermissionChecked(true);
  };

  const handleApplyShizuku = () => {
    setShizukuChecked(true);
  };

  const handleSelectGame = (game: GameTitle) => {
    setSelectedGame(game);
  };

  const handleToggleSwitch = (key: SwitchKey, label: string) => {
    setSwitches((prev) => {
      const next = {...prev, [key]: !prev[key]};
      const anyActive = Object.values(next).some(Boolean);
      if (!anyActive && !next[key]) {
        setMenuStatusText('All options OFF');
      } else {
        setMenuStatusText(`${label}: ${next[key] ? 'ON' : 'OFF'}`);
      }
      return next;
    });
  };

  const handleReset = () => {
    setPermissionChecked(false);
    setShizukuChecked(false);
    setShowGames(false);
    setSelectedGame(null);
    setIsFloatingMenuOpen(false);
    setIsFloatingMinimized(false);
    setFloatingPosition(null);
    setSwitches(INITIAL_SWITCHES);
    setMenuStatusText('All options OFF');
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage removal errors
    }
  };

  const activeSwitchLabels = (Object.keys(switches) as SwitchKey[])
    .filter((k) => switches[k])
    .map((k) => (k === 'antiban' ? 'ANTI BAN' : k.toUpperCase()));

  return (
    <div className="bg-crimson-radial min-h-screen w-full text-neutral-100">
      <main className="mx-auto max-w-5xl px-4 pt-8 pb-28 sm:px-6 lg:px-8 lg:pt-12">
        <header className="mb-8 text-center lg:mb-10">
          <h1 className="font-display text-4xl font-extrabold tracking-[0.14em] text-white drop-shadow-[0_0_22px_rgba(255,32,32,0.7)] sm:text-5xl">
            BW ANIME <span className="text-[#ff3030]">X</span>
          </h1>
          <p className="mt-2 text-xs font-semibold tracking-[0.26em] text-[#ff8888] uppercase">
            Gaming Control Panel
          </p>
        </header>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start lg:gap-6">
          <div className="space-y-4 lg:col-span-6">
            <ControlCard
              index="01"
              title="Permission"
              status={permissionStatus}
              statusTone={permissionChecked ? 'active' : 'default'}
            >
              <button
                type="button"
                onClick={handleGrantPermission}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a80000] to-[#ff3030] px-4 py-3 text-sm font-bold tracking-wide text-white transition-transform duration-150 hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5555]"
              >
                <Shield className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Grant Permission</span>
              </button>
            </ControlCard>

            <ControlCard
              index="02"
              title="Shizuku"
              status={shizukuStatus}
              statusTone={shizukuChecked ? 'active' : 'default'}
            >
              <button
                type="button"
                onClick={handleApplyShizuku}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#444444] bg-[#262626] px-4 py-3 text-sm font-bold tracking-wide text-white transition-colors duration-150 hover:border-[#666666] hover:bg-[#303030] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5555]"
              >
                <Terminal className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Apply Shizuku</span>
              </button>
            </ControlCard>

            <ControlCard index="03" title="Start Panel" status="Locked">
              <button
                type="button"
                disabled
                aria-disabled="true"
                className="flex min-h-[48px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a80000] to-[#ff3030] px-4 py-3 text-sm font-bold tracking-wide text-white opacity-40"
              >
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Start</span>
              </button>
            </ControlCard>
          </div>

          <div className="space-y-4 lg:col-span-6">
            <ControlCard
              index="04"
              title="Select Game"
              status={selectedGame ? `Selected: ${selectedGame}` : 'No game selected'}
              statusTone={selectedGame ? 'active' : 'default'}
            >
              <button
                type="button"
                aria-expanded={showGames}
                onClick={() => setShowGames((prev) => !prev)}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#444444] bg-[#262626] px-4 py-3 text-sm font-bold tracking-wide text-white transition-colors duration-150 hover:border-[#666666] hover:bg-[#303030] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5555]"
              >
                <span className="whitespace-nowrap">Select Game</span>
                {showGames ? (
                  <ChevronUp className="h-4 w-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
                )}
              </button>

              {showGames && (
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  {GAMES.map((game) => {
                    const isSelected = selectedGame === game;
                    return (
                      <button
                        key={game}
                        type="button"
                        onClick={() => handleSelectGame(game)}
                        aria-pressed={isSelected}
                        className={`flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-3 text-xs font-bold tracking-wide transition-colors duration-150 sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5555] ${
                          isSelected
                            ? 'border-[#ff3030] bg-[#3a1212] text-white'
                            : 'border-[#444444] bg-[#262626] text-neutral-200 hover:border-[#666666] hover:bg-[#303030]'
                        }`}
                      >
                        {isSelected && <Check className="h-4 w-4 shrink-0 text-[#ff4d4d]" aria-hidden="true" />}
                        <span className="truncate">{game}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </ControlCard>

            <ControlCard
              index="05"
              title="Floating Menu"
              status={isFloatingMenuOpen ? 'Floating menu is open' : 'Floating menu is hidden'}
              statusTone={isFloatingMenuOpen ? 'active' : 'default'}
            >
              <button
                type="button"
                onClick={() => setIsFloatingMenuOpen(true)}
                className="flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#a80000] to-[#ff3030] px-4 py-3 text-sm font-bold tracking-wide text-white transition-transform duration-150 hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5555]"
              >
                <Layers className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Open Floating Menu</span>
              </button>
            </ControlCard>

            <section className="rounded-2xl border border-[#2d2d2d] bg-[#161616] p-5 shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold tracking-wide text-[#ff7070]">
                  Panel Overview
                </h2>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 text-xs font-medium text-neutral-400 transition-colors duration-150 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff5555]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>

              <dl className="divide-y divide-[#262626] text-xs">
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-neutral-400">Game Target</dt>
                  <dd className="font-medium text-neutral-100">
                    {selectedGame ?? 'None selected'}
                  </dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-neutral-400">Panel State</dt>
                  <dd className="font-medium text-neutral-100">Locked</dd>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <dt className="text-neutral-400">Overlay Toggles</dt>
                  <dd className="font-medium text-neutral-100">
                    {activeSwitchLabels.length > 0 ? activeSwitchLabels.join(' · ') : 'All OFF'}
                  </dd>
                </div>
              </dl>
            </section>
          </div>
        </div>

        <footer className="mt-10 text-center text-xs text-neutral-500">
          Unofficial fan-made visual panel
        </footer>
      </main>

      <FloatingMenu
        isOpen={isFloatingMenuOpen}
        isMinimized={isFloatingMinimized}
        position={floatingPosition}
        switches={switches}
        lastActionText={menuStatusText}
        onToggleSwitch={handleToggleSwitch}
        onToggleMinimize={() => setIsFloatingMinimized((prev) => !prev)}
        onPositionChange={setFloatingPosition}
        onClose={() => setIsFloatingMenuOpen(false)}
      />
    </div>
  );
}
