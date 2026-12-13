import Link from "next/link";
import { Camera, Recycle, BarChart3, Globe, ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { UI_TEXT } from "@/lib/i18n";

/**
 * Landing page — designed so any new visitor understands EcoSort AI
 * in under 10 seconds (what it does, who it is for, and how to start).
 */
export default function HomePage() {
  const steps = [
    {
      icon: Camera,
      title: "1. Snap or Upload",
      description:
        "Take a photo of any household waste item using your phone camera or upload an image.",
    },
    {
      icon: Recycle,
      title: "2. AI Identifies & Matches Local Rules",
      description:
        "Our vision AI classifies the item and matches it with Pakistan-specific bin and recycling advice in English or Urdu.",
    },
    {
      icon: BarChart3,
      title: "3. Track Your Impact",
      description:
        "Every scan is saved to your personal history so you can see your recycling rate and weekly trends.",
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-12 px-4 py-10 sm:py-16">
      {/* Hero section */}
      <section className="flex flex-col items-center text-center">
        <Badge variant="secondary" className="mb-4 px-3 py-1">
          AI-Powered Waste Sorting for Pakistan
        </Badge>
        <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-foreground sm:text-5xl">
          Know the right bin in seconds — in{" "}
          <span className="text-primary">English &amp; Urdu</span>
        </h1>
        <p className="mt-4 max-w-2xl text-base text-muted-foreground sm:text-lg">
          EcoSort AI helps households and university students sort waste properly.
          Upload a photo of any item to get instant category detection, bin color,
          recyclability tips, and your personal recycling impact dashboard.
        </p>

        <div className="mt-8 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link href="/register" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto">
              Start Sorting Free
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/login" className="w-full sm:w-auto">
            <Button variant="outline" size="lg" className="w-full sm:w-auto">
              Log in to Your Account
            </Button>
          </Link>
        </div>
      </section>

      {/* 3-step explanation */}
      <section className="grid gap-4 sm:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <Card key={step.title}>
              <CardHeader>
                <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-lg bg-secondary text-primary">
                  <Icon className="h-5 w-5" />
                </div>
                <CardTitle>{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>

      {/* Key highlights */}
      <section className="grid gap-4 rounded-xl border border-border bg-card p-6 sm:grid-cols-2">
        <div className="flex items-start gap-3">
          <Globe className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h2 className="font-semibold text-foreground">Built for Local Context</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Combines AI vision with a local Pakistan disposal-rules dataset, including
              recyclability and kabaria/scrap guidance in both English and Urdu.
            </p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
          <div>
            <h2 className="font-semibold text-foreground">Private &amp; Reliable</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Your scan history belongs only to your account. Low-confidence scans ask
              for a clearer photo instead of guessing.
            </p>
          </div>
        </div>
      </section>

      {/* Informational disclaimer */}
      <Alert variant="info">{UI_TEXT.en.disclaimer}</Alert>
    </div>
  );
}
