// Ambient background sounds. Drop a matching audio file (mp3/ogg) for each
// into `public/music/` — the `file` path just needs to point at it. Add or
// remove entries here to change what shows up in the picker; it loops
// whichever one is selected.
export const SOUNDSCAPES = [
  { id: "rain", label: "Raining", icon: "CloudRain", file: "/music/rain.mp3" },
  { id: "wind", label: "Wind", icon: "Wind", file: "/music/wind.mp3" },
  { id: "grass", label: "Grass", icon: "Trees", file: "/music/grass.mp3" },
  { id: "waves", label: "Ocean Waves", icon: "Waves", file: "/music/waves.mp3" },
  { id: "fire", label: "Fireplace", icon: "Flame", file: "/music/fireplace.mp3" },
  { id: "birds", label: "Birds", icon: "Bird", file: "/music/birds.mp3" },
  { id: "cafe", label: "Cafe", icon: "Coffee", file: "/music/cafe.mp3" },
];

// Playback volume (0-1). Kept low since this plays behind reading, not as
// the main focus.
export const DEFAULT_VOLUME = 0.3;
