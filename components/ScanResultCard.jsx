import { CheckCircle2, AlertTriangle, Lightbulb, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert } from "@/components/ui/alert";
import { getDisposalRule } from "@/lib/disposalRules";
import { getText } from "@/lib/i18n";

/**
 * Visual color styling for each bin color in Pakistan waste sorting.
 */
const BIN_STYLES = {
  blue: "bg-sky-600 text-white border-sky-700",
  green: "bg-emerald-600 text-white border-emerald-700",
  yellow: "bg-amber-400 text-amber-950 border-amber-500",
  orange: "bg-orange-500 text-white border-orange-600",
  red: "bg-red-600 text-white border-red-700",
  black: "bg-slate-800 text-white border-slate-900",
};

/**
 * Displays a complete, structured scan result (Step 7 of the AI pipeline):
 * - Photo, item name, category badge, confidence bar
 * - Bin color indicator & recyclability status
 * - Tailored disposal steps & Pakistan local tip (EN or UR)
 * - Informational disclaimer
 */
export default function ScanResultCard({ scan }) {
  const lang = scan.language === "ur" ? "ur" : "en";
  const isUrdu = lang === "ur";
  const rule = getDisposalRule(scan.category, lang);
  const t = getText(lang);
  const confidencePct = Math.round((scan.confidence || 0) * 100);
  const binClass = BIN_STYLES[scan.binColor] || BIN_STYLES.black;

  return (
    <div dir={isUrdu ? "rtl" : "ltr"} className="space-y-5">
      <Card className="overflow-hidden">
        <div className="grid md:grid-cols-5">
          {/* Uploaded photo */}
          <div className="flex items-center justify-center bg-muted/50 md:col-span-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={scan.imageUrl}
              alt={scan.itemName}
              className="max-h-80 w-full object-contain p-3"
            />
          </div>

          {/* Identification summary */}
          <div className="md:col-span-3">
            <CardHeader>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary">{rule.label}</Badge>
                <Badge variant={scan.recyclable ? "default" : "destructive"}>
                  {rule.recyclabilityLabel}
                </Badge>
              </div>
              <CardTitle className="mt-2 text-2xl">{scan.itemName}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Bin color callout */}
              <div
                className={`flex items-center gap-3 rounded-xl border px-4 py-3 ${binClass}`}
              >
                <Trash2 className="h-5 w-5 shrink-0" />
                <div>
                  <p className="text-xs opacity-90">
                    {isUrdu ? "تجویز کردہ ڈبہ" : "Recommended Bin"}
                  </p>
                  <p className="font-semibold">{scan.binName}</p>
                </div>
              </div>

              {/* Confidence bar */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {isUrdu ? "اے آئی اعتماد" : "AI Confidence"}
                  </span>
                  <span className="font-semibold text-foreground">
                    {confidencePct}%
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              </div>

              {/* Summary */}
              <p className="text-sm leading-relaxed text-foreground">
                {scan.advice?.summary || rule.summary}
              </p>
            </CardContent>
          </div>
        </div>
      </Card>

      {/* Disposal steps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <CheckCircle2 className="h-5 w-5 text-primary" />
            {isUrdu ? "تلف کرنے کا طریقہ" : "Disposal Steps"}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="space-y-2.5 text-sm text-foreground">
            {(scan.advice?.steps || rule.steps).map((step, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">
                  {index + 1}
                </span>
                <span className="pt-0.5 leading-relaxed">{step}</span>
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {/* Pakistan local tip */}
      {(scan.advice?.localTip || rule.localTip) && (
        <Card className="border-[#5df0a8]/25 bg-[#5df0a8]/[0.08]">
          <CardContent className="flex items-start gap-3 pt-5">
            <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-[#5df0a8]" />
            <div>
              <p className="text-sm font-semibold text-[#5df0a8]">
                {isUrdu ? "پاکستان کے لیے مقامی مشورہ" : "Local Pakistan Tip"}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[#d8ffec]">
                {scan.advice?.localTip || rule.localTip}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Disclaimer & metadata */}
      <Alert variant="warning" className="flex items-start gap-2.5">
        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
        <span>{t.disclaimer}</span>
      </Alert>

      <p className="text-xs text-muted-foreground">
        Model: {scan.modelVersion} &middot; Scanned on{" "}
        {new Date(scan.createdAt).toLocaleString()}
      </p>
    </div>
  );
}
