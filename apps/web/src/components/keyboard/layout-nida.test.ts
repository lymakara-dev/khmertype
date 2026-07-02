import { describe, expect, it } from "vitest";
import { NIDA_ROWS, findKeyFor } from "./layout-nida";

// Every distinct character appearing in the milestone-1 seed lessons.
const seedLessonTexts = [
  "កក ដដ កដ ដក ថថ ងង ថង ងថ ហហ លល ហល លហ កដ ថង ហល កថ ដង កល ដល ថក ងហ លថ ងក ហដ",
  "សស ាា សា កា ដា ថា ងា ហា លា កើ ដើ លើ សើ សាលា កាដា ថាងា",
  "ឆឆ រា តា តត យយ តយ យត ផផ ផា តេ រេ យេ ផេ តុ រុ យិ ផិ តោ រោ យោ ផោ រត តរ យផ ផយ",
  "ខខ ចច ខច ចខ វវ បប វប បវ នន មម នម មន ខម បន ចវ ឋម បាន ចាន វាល ខាល មាន",
  "១២៣ ៤៥៦ ៧៨៩ ០ ១៩៧៩ ២០២៦ ៨៥៥ ១០ ២០ ៣០ ៤០ ៥០",
  "កា កិ កី កឹ កឺ កុ កូ កួ កើ កឿ កៀ កេ កែ កៃ កោ កៅ កុំ កំ កាំ កះ កុះ កេះ កោះ",
  "ក្ក ក្ត ក្រ ក្ស ស្ត ស្រ ស្អ ន្ត ម្ព ង្ក ច្ច ញ្ញ ដ្ឋ ន្ធ ម្ភ ក្ខ ស្ត្រ ង្ក្រ ន្ទ្រ",
  "ខ្ញុំ អ្នក គាត់ នាង កម្ពុជា ខ្មែរ ភាសា ប្រទេស សាលា រៀន សរសេរ អាន ការងារ គ្រួសារ មិត្តភក្តិ ខ្ញុំរៀនវាយអក្សរខ្មែរ",
];

describe("NiDA layout", () => {
  it("covers every character used in the seed lessons", () => {
    const chars = new Set<string>(seedLessonTexts.join("").split(""));
    const missing = [...chars].filter((char) => findKeyFor(char) === null);
    expect(missing).toEqual([]);
  });

  it("maps coeng to the J key without shift", () => {
    const match = findKeyFor("្");
    expect(match?.key.code).toBe("KeyJ");
    expect(match?.shifted).toBe(false);
  });

  it("maps shifted characters correctly", () => {
    const match = findKeyFor("ព");
    expect(match?.key.code).toBe("KeyB");
    expect(match?.shifted).toBe(true);
  });

  it("has no duplicate physical key codes", () => {
    const codes = NIDA_ROWS.flat().map((key) => key.code);
    expect(new Set(codes).size).toBe(codes.length);
  });

  it("assigns a finger to every key", () => {
    for (const key of NIDA_ROWS.flat()) {
      expect(key.finger).toBeTruthy();
    }
  });
});
