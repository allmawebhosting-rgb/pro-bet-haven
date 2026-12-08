export type Prize = { id: string; label: string; emoji: string; weight: number; color: "pine" | "berry" | "gold" | "snow" };

export const PRIZES: Prize[] = [
  { id: "smartphone", label: "Smartphone", emoji: "📱", weight: 2, color: "berry" },
  { id: "data", label: "500MB Data", emoji: "📶", weight: 24, color: "pine" },
  { id: "voucher", label: "Shopping Voucher UGX 5,000", emoji: "🛍️", weight: 20, color: "gold" },
  { id: "headphones", label: "Headphones", emoji: "🎧", weight: 8, color: "snow" },
  { id: "hamper", label: "Christmas Hamper", emoji: "🧺", weight: 10, color: "berry" },
  { id: "airtime", label: "Airtime UGX 2,000", emoji: "📞", weight: 24, color: "pine" },
  { id: "tv", label: "Smart TV", emoji: "📺", weight: 2, color: "gold" },
  { id: "mystery", label: "Mystery Gift", emoji: "🎁", weight: 10, color: "snow" },
];

/** Pick a prize index by weight. `r` is a number in [0, 1). */
export function pickPrizeIndex(r: number, prizes: Prize[] = PRIZES): number {
  const total = prizes.reduce((s, p) => s + p.weight, 0);
  let x = r * total;
  for (let i = 0; i < prizes.length; i++) {
    x -= prizes[i]?.weight ?? 0;
    if (x < 0) return i;
  }
  return prizes.length - 1;
}

/** Accepts 07XXXXXXXX, 7XXXXXXXX, 2567XXXXXXXX or +2567XXXXXXXX (spaces/dashes ok). Returns +2567XXXXXXXX or null. */
export function normalizeUgPhone(input: string): string | null {
  const s = input.replace(/[\s-]/g, "");
  const m = /^(?:\+?256|0)?(7\d{8})$/.exec(s);
  return m?.[1] ? `+256${m[1]}` : null;
}
