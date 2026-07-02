import Link from "next/link";
import { BarChart3, BookOpenText, Keyboard, Sparkles } from "lucide-react";
import { CornerOrnament, ScrollDivider, Spiral } from "@/components/kbach";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const features = [
  {
    icon: Keyboard,
    title: "Grapheme-accurate engine",
    description:
      "Coeng stacks, dependent vowels, and shifters are scored as whole characters — never split mid-cluster.",
  },
  {
    icon: BookOpenText,
    title: "Structured lessons",
    description:
      "From the home row to full documents: a progression built around the NiDA Khmer keyboard layout.",
  },
  {
    icon: BarChart3,
    title: "Real metrics",
    description:
      "WPM, accuracy, and consistency computed over grapheme clusters, tracked across every session.",
  },
  {
    icon: Sparkles,
    title: "Adaptive practice",
    description: "Your weakest keys and clusters feed back into what you practice next.",
  },
];

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4">
      <section className="relative mt-10 overflow-hidden rounded-2xl border bg-gradient-to-br from-sand-50 to-sand-200 px-8 py-16 sm:px-12 sm:py-20">
        <Spiral
          size={420}
          className="pointer-events-none absolute -right-20 -bottom-28 text-terracotta opacity-[.06]"
        />
        <span className="text-xs font-semibold tracking-[0.2em] text-terracotta-700 uppercase">
          The Khmer typing platform
        </span>
        <h1 className="font-display mt-4 max-w-xl text-4xl leading-[1.02] font-bold tracking-tight sm:text-6xl">
          Master Khmer typing, one cluster at a time.
        </h1>
        <p className="font-khmer mt-4 max-w-2xl text-lg text-muted-foreground sm:text-xl" lang="km">
          វាយអក្សរខ្មែរបានត្រឹមត្រូវ រហ័ស និងរីករាយ។
        </p>
        <p className="mt-3 max-w-xl text-muted-foreground">
          Learn to touch-type Khmer Unicode from beginner to expert — with live keyboard guidance
          and scoring that understands Khmer script.
        </p>
        <div className="mt-8 flex gap-3">
          <Button size="lg" asChild>
            <Link href="/practice">Start typing</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/lessons">Browse lessons</Link>
          </Button>
        </div>
      </section>

      <ScrollDivider className="my-12" />

      <section className="grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <Card key={feature.title} className="relative overflow-hidden">
            <CornerOrnament size={96} />
            <CardHeader>
              <feature.icon className="size-6 text-primary" aria-hidden />
              <CardTitle className="text-base">{feature.title}</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">
              {feature.description}
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}
