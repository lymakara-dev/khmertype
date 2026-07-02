import { LessonCategory, PlanInterval, PlanTier, PrismaClient } from "@prisma/client";
import { FEATURE_CATALOG, FREE_PLAN_CODE } from "../src/billing/feature-keys";

const prisma = new PrismaClient();

// Type alias (not interface) so it satisfies Prisma's InputJsonValue,
// which requires an implicit index signature.
type SeedExercise = {
  id: string;
  type: "typing";
  text: string;
  targetWpm: number;
  targetAccuracy: number;
};

interface SeedLesson {
  slug: string;
  title: string;
  titleKm: string;
  description: string;
  category: LessonCategory;
  order: number;
  exercises: SeedExercise[];
}

function exercises(slug: string, texts: string[], targetWpm: number): SeedExercise[] {
  return texts.map((text, index) => ({
    id: `${slug}-${index + 1}`,
    type: "typing",
    text,
    targetWpm,
    targetAccuracy: 0.9,
  }));
}

// Content follows the NiDA Khmer Unicode keyboard layout row by row.
const lessons: SeedLesson[] = [
  {
    slug: "home-row-consonants",
    title: "Home Row — Consonants",
    titleKm: "ជួរដើម — ព្យញ្ជនៈ",
    description: "The resting position keys: ក ដ ថ ង ហ ល under your fingers.",
    category: LessonCategory.HOME_ROW,
    order: 1,
    exercises: exercises(
      "home-row-consonants",
      ["កក ដដ កដ ដក", "ថថ ងង ថង ងថ", "ហហ លល ហល លហ", "កដ ថង ហល កថ ដង កល", "ដល ថក ងហ លថ ងក ហដ"],
      8,
    ),
  },
  {
    slug: "home-row-vowels",
    title: "Home Row — Vowels & ស",
    titleKm: "ជួរដើម — ស្រៈ និង ស",
    description: "Add ា, ស and ើ to build your first syllables.",
    category: LessonCategory.HOME_ROW,
    order: 2,
    exercises: exercises(
      "home-row-vowels",
      ["សស ាា សា សា", "កា ដា ថា ងា", "ហា លា សា កា", "កើ ដើ លើ សើ", "សាលា កាដា ថាងា"],
      8,
    ),
  },
  {
    slug: "top-row",
    title: "Top Row",
    titleKm: "ជួរលើ",
    description: "Reach up for ឆ ឹ េ រ ត យ ុ ិ ោ ផ.",
    category: LessonCategory.TOP_ROW,
    order: 3,
    exercises: exercises(
      "top-row",
      [
        "ឆឆ រា តា",
        "តត យយ តយ យត",
        "ផផ រា ផា",
        "តេ រេ យេ ផេ",
        "តុ រុ យិ ផិ",
        "តោ រោ យោ ផោ",
        "រត តរ យផ ផយ",
      ],
      10,
    ),
  },
  {
    slug: "bottom-row",
    title: "Bottom Row",
    titleKm: "ជួរក្រោម",
    description: "The bottom row: ឋ ខ ច វ ប ន ម.",
    category: LessonCategory.BOTTOM_ROW,
    order: 4,
    exercises: exercises(
      "bottom-row",
      ["ខខ ចច ខច ចខ", "វវ បប វប បវ", "នន មម នម មន", "ខម បន ចវ ឋម", "បាន ចាន វាល ខាល មាន"],
      10,
    ),
  },
  {
    slug: "khmer-numbers",
    title: "Khmer Numbers",
    titleKm: "លេខខ្មែរ",
    description: "Khmer digits ០–៩ on the number row.",
    category: LessonCategory.NUMBERS,
    order: 5,
    exercises: exercises(
      "khmer-numbers",
      ["១២៣ ៤៥៦ ៧៨៩ ០", "១១ ២២ ៣៣ ៤៤ ៥៥", "៦៦ ៧៧ ៨៨ ៩៩ ០០", "១៩៧៩ ២០២៦ ៨៥៥", "១០ ២០ ៣០ ៤០ ៥០"],
      12,
    ),
  },
  {
    slug: "dependent-vowels",
    title: "Dependent Vowels",
    titleKm: "ស្រៈនិស្ស័យ",
    description: "The full range of dependent vowels, including two-part vowels.",
    category: LessonCategory.VOWELS,
    order: 6,
    exercises: exercises(
      "dependent-vowels",
      ["កា កិ កី កឹ កឺ", "កុ កូ កួ កើ កឿ", "កៀ កេ កែ កៃ", "កោ កៅ កុំ កំ កាំ", "កះ កុះ កេះ កោះ"],
      10,
    ),
  },
  {
    slug: "subscripts",
    title: "Subscript Consonants",
    titleKm: "ជើងព្យញ្ជនៈ",
    description: "Coeng (្) stacks: press ្ then the consonant to attach its subscript form.",
    category: LessonCategory.SUBSCRIPTS,
    order: 7,
    exercises: exercises(
      "subscripts",
      [
        "ក្ក ក្ត ក្រ ក្ស",
        "ស្ត ស្រ ស្អ ន្ត",
        "ម្ព ង្ក ច្ច ញ្ញ",
        "ដ្ឋ ន្ធ ម្ភ ក្ខ",
        "ស្ត្រ ង្ក្រ ន្ទ្រ",
      ],
      8,
    ),
  },
  {
    slug: "common-words",
    title: "Common Words",
    titleKm: "ពាក្យសាមញ្ញ",
    description: "High-frequency Khmer words combining everything so far.",
    category: LessonCategory.WORDS,
    order: 8,
    exercises: exercises(
      "common-words",
      [
        "ខ្ញុំ អ្នក គាត់ នាង",
        "កម្ពុជា ខ្មែរ ភាសា ប្រទេស",
        "សាលា រៀន សរសេរ អាន",
        "ការងារ គ្រួសារ មិត្តភក្តិ",
        "ខ្ញុំរៀនវាយអក្សរខ្មែរ",
      ],
      12,
    ),
  },
];

interface SeedPlan {
  code: string;
  name: string;
  tier: PlanTier;
  interval: PlanInterval | null;
  priceCents: number;
  premium: boolean; // premium plans get every feature in the catalog
}

const plans: SeedPlan[] = [
  {
    code: FREE_PLAN_CODE,
    name: "Free",
    tier: PlanTier.FREE,
    interval: null,
    priceCents: 0,
    premium: false,
  },
  {
    code: "premium-monthly",
    name: "Premium Monthly",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.MONTH,
    priceCents: 499,
    premium: true,
  },
  {
    code: "premium-yearly",
    name: "Premium Yearly",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.YEAR,
    priceCents: 3999,
    premium: true,
  },
  {
    code: "premium-student-monthly",
    name: "Premium Student",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.MONTH,
    priceCents: 299,
    premium: true,
  },
  {
    code: "premium-family-monthly",
    name: "Premium Family",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.MONTH,
    priceCents: 999,
    premium: true,
  },
  {
    code: "premium-lifetime",
    name: "Premium Lifetime",
    tier: PlanTier.PREMIUM,
    interval: PlanInterval.LIFETIME,
    priceCents: 9900,
    premium: true,
  },
];

async function seedBilling(): Promise<void> {
  const featureIds = new Map<string, string>();
  for (const def of FEATURE_CATALOG) {
    const feature = await prisma.feature.upsert({
      where: { key: def.key },
      update: { name: def.name, description: def.description },
      create: def,
    });
    featureIds.set(def.key, feature.id);
  }

  for (const seed of plans) {
    const { premium, ...data } = seed;
    const plan = await prisma.plan.upsert({
      where: { code: seed.code },
      update: data,
      create: data,
    });
    // Reset the mapping so re-seeding converges on the catalog.
    await prisma.planFeature.deleteMany({ where: { planId: plan.id } });
    if (premium) {
      await prisma.planFeature.createMany({
        data: FEATURE_CATALOG.map((def) => ({
          planId: plan.id,
          featureId: featureIds.get(def.key) as string,
        })),
      });
    }
  }
  console.log(`Seeded ${FEATURE_CATALOG.length} features and ${plans.length} plans.`);
}

async function main(): Promise<void> {
  for (const lesson of lessons) {
    const { exercises: lessonExercises, ...fields } = lesson;
    await prisma.lesson.upsert({
      where: { slug: lesson.slug },
      create: { ...fields, content: { exercises: lessonExercises }, published: true },
      update: { ...fields, content: { exercises: lessonExercises }, published: true },
    });
  }
  const count = await prisma.lesson.count();
  console.log(`Seeded ${lessons.length} lessons (${count} total in database).`);
  await seedBilling();
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
