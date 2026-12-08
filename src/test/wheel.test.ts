import { describe, expect, it } from "vitest";
import { PRIZES, pickPrizeIndex, normalizeUgPhone } from "../lib/wheel";

describe("wheel", () => {
  it("has exactly the 8 prizes and no try-again", () => {
    expect(PRIZES.map((p) => p.label)).toEqual([
      "Smartphone", "500MB Data", "Shopping Voucher UGX 5,000", "Headphones",
      "Christmas Hamper", "Airtime UGX 2,000", "Smart TV", "Mystery Gift",
    ]);
  });
  it("everyday prizes are more likely than smartphone and TV", () => {
    const counts = new Array(PRIZES.length).fill(0);
    for (let i = 0; i < 10000; i++) counts[pickPrizeIndex(i / 10000)]++;
    const by = (id: string) => counts[PRIZES.findIndex((p) => p.id === id)];
    for (const every of ["data", "airtime", "voucher"]) {
      expect(by(every)).toBeGreaterThan(by("smartphone") * 5);
      expect(by(every)).toBeGreaterThan(by("tv") * 5);
    }
  });
});

describe("Uganda phone", () => {
  it("accepts 07 and +256 formats", () => {
    expect(normalizeUgPhone("0772 123456")).toBe("+256772123456");
    expect(normalizeUgPhone("+256701234567")).toBe("+256701234567");
  });
  it("rejects non-Uganda numbers", () => {
    expect(normalizeUgPhone("0612345678")).toBeNull();
    expect(normalizeUgPhone("+254712345678")).toBeNull();
    expect(normalizeUgPhone("07721")).toBeNull();
  });
});
