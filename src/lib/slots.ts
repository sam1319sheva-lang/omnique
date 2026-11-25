export const toMin = (t: string) => {
  const [h = "0", m = "0"] = t.split(":");
  return Number(h) * 60 + Number(m);
};
export const toTime = (m: number) =>
  `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export interface Window { jam_mulai: string; jam_selesai: string }
export interface Taken { jam: string; durasi: number }

/** Start times (every `step` min) where a service of `durasi` fits inside a schedule window
 *  and does not overlap an existing booking. `notBefore` (minutes) hides past times today. */
export function availableSlots(windows: Window[], durasi: number, taken: Taken[], step = 30, notBefore = -1): string[] {
  const out: string[] = [];
  for (const w of windows) {
    const end = toMin(w.jam_selesai);
    for (let s = toMin(w.jam_mulai); s + durasi <= end; s += step) {
      if (s <= notBefore) continue;
      const clash = taken.some((t) => { const ts = toMin(t.jam); return s < ts + t.durasi && ts < s + durasi; });
      if (!clash) out.push(toTime(s));
    }
  }
  return [...new Set(out)].sort();
}

export const rupiah = (n: number) => "Rp " + Number(n).toLocaleString("id-ID");
