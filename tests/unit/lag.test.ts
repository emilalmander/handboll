import { describe, expect, it } from "vitest";
import { activityText, formatInviteCode, INVITE_ALPHABET, isActiveThisWeek, newInviteCode, normalizeInviteCode } from "@/lib/lag";

describe("inbjudningskoder", () => {
  it("är 8 tecken utan lättförväxlade tecken", () => {
    for (let i = 0; i < 200; i++) {
      const code = newInviteCode();
      expect(code).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);
    }
    expect(INVITE_ALPHABET).not.toMatch(/[01ILO]/);
  });

  it("visas i två delar och tål gemener, mellanslag och bindestreck", () => {
    expect(formatInviteCode("TEST2345")).toBe("TEST-2345");
    expect(normalizeInviteCode(" test-2345 ")).toBe("TEST2345");
    expect(formatInviteCode("abc")).toBe("ABC");
  });
});

describe("aktivitet", () => {
  const base = { share_activity: true, trainings_this_week: 0, matches_this_week: 0, last_active: null };
  it("räknar träningar och matcher den här veckan", () => {
    expect(activityText({ ...base, trainings_this_week: 2, matches_this_week: 1 })).toBe("2 träningar · 1 match den här veckan");
    expect(activityText({ ...base, trainings_this_week: 1 })).toBe("1 träning den här veckan");
  });
  it("visar senaste aktivitet när veckan är tom", () => {
    expect(activityText({ ...base, last_active: "2026-11-27" }, "2026-11-29")).toBe("Inget den här veckan · senast för 2 dagar sedan");
    expect(activityText(base)).toBe("Inget registrerat än");
  });
  it("visar att spelaren inte delar", () => {
    expect(activityText({ ...base, share_activity: false })).toBe("Delar inte aktivitet");
    expect(isActiveThisWeek({ ...base, share_activity: false })).toBeNull();
    expect(isActiveThisWeek({ ...base, matches_this_week: 1 })).toBe(true);
  });
});
