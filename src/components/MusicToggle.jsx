import { useEffect, useRef, useState } from "react";
import {
  Bird,
  Check,
  CloudRain,
  Coffee,
  Flame,
  Trees,
  VolumeX,
  Waves,
  Wind,
} from "lucide-react";
import { DEFAULT_VOLUME, SOUNDSCAPES } from "../lib/music";

const ICONS = { CloudRain, Wind, Trees, Waves, Flame, Bird, Coffee };

export default function MusicToggle() {
  const audioRef = useRef(null);
  const menuRef = useRef(null);
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState(null);

  const active = SOUNDSCAPES.find((s) => s.id === activeId) ?? null;
  const ActiveIcon = active ? ICONS[active.icon] : VolumeX;

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = DEFAULT_VOLUME;
    audio.play().catch(() => setActiveId(null));
  }, [activeId]);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  const handleError = () => {
    console.warn(`Could not load ambient sound: ${active?.file}`);
    setActiveId(null);
  };

  // Belt-and-braces alongside the `loop` attribute: some mobile browsers
  // don't reliably honor native looping, so restart manually if an `ended`
  // event ever slips through.
  const handleEnded = (e) => {
    const audio = e.currentTarget;
    audio.currentTime = 0;
    audio.play().catch(() => {});
  };

  const selectScene = (id) => {
    setActiveId((current) => (current === id ? null : id));
    setOpen(false);
  };

  if (SOUNDSCAPES.length === 0) return null;

  return (
    <div ref={menuRef} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className={`icon-btn ${active ? "text-indigo-400 dark:text-indigo-300" : ""}`}
        title="Background sound"
      >
        <ActiveIcon className="h-5 w-5" />
      </button>

      {open && (
        <div className="surface-card absolute right-0 z-20 mt-2 w-44 overflow-hidden p-1.5">
          <button
            onClick={() => selectScene(null)}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-gray-500 transition hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-slate-700"
          >
            None
            {!active && <Check className="h-4 w-4" />}
          </button>
          {SOUNDSCAPES.map((scene) => {
            const Icon = ICONS[scene.icon];
            return (
              <button
                key={scene.id}
                onClick={() => selectScene(scene.id)}
                className={`flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-gray-100 dark:hover:bg-slate-700 ${
                  activeId === scene.id
                    ? "text-indigo-500 dark:text-indigo-300"
                    : "text-gray-600 dark:text-gray-300"
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{scene.label}</span>
                {activeId === scene.id && <Check className="h-4 w-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      )}

      {active && (
        <audio
          key={active.id}
          ref={audioRef}
          src={active.file}
          loop
          onEnded={handleEnded}
          onError={handleError}
        />
      )}
    </div>
  );
}
