import { describe, it, expect } from "vitest";
import { availableSlots } from "./slots";

describe("availableSlots", () => {
  it("only offers starts where the full service fits before the schedule ends", () => {
    expect(availableSlots([{ jam_mulai: "10:00", jam_selesai: "11:30" }], 60, [])).toEqual(["10:00", "10:30"]);
  });
  it("excludes starts that overlap an existing booking", () => {
    const s = availableSlots([{ jam_mulai: "10:00", jam_selesai: "12:00" }], 30, [{ jam: "10:30:00", durasi: 45 }]);
    expect(s).toEqual(["10:00", "11:30"]);
  });
  it("hides times already passed today", () => {
    expect(availableSlots([{ jam_mulai: "10:00", jam_selesai: "11:00" }], 30, [], 30, 600)).toEqual(["10:30"]);
  });
});
