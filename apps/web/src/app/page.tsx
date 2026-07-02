import Link from "next/link";
import { BarChart3, BookOpenText, Keyboard, Sparkles } from "lucide-react";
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
      <section className="flex flex-col items-center gap-6 py-24 text-center">
        <h1 className="font-khmer text-4xl font-bold sm:text-6xl">រៀនវាយអក្សរខ្មែរ</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Learn to touch-type Khmer Unicode from beginner to expert — with live keyboard guidance
          and scoring that understands Khmer script.
        </p>
        <div className="flex gap-3">
          <Button size="lg" asChild>
            <Link href="/practice">Start typing</Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/lessons">Browse lessons</Link>
          </Button>
        </div>
      </section>
      <section className="grid gap-4 pb-24 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((feature) => (
          <Card key={feature.title}>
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
