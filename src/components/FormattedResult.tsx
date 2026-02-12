import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CopyButton } from "@/components/CopyButton";
import { Badge } from "@/components/ui/badge";

interface SectionProps {
  title: string;
  icon?: string;
  children: React.ReactNode;
  copyText?: string;
}

export function ResultSection({ title, icon, children, copyText }: SectionProps) {
  return (
    <Card className="mt-4">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-semibold">
          {icon && <span className="mr-2">{icon}</span>}
          {title}
        </CardTitle>
        {copyText && <CopyButton text={copyText} />}
      </CardHeader>
      <CardContent className="pt-0">{children}</CardContent>
    </Card>
  );
}

export function ResultText({ text }: { text: string }) {
  return <p className="text-sm leading-relaxed text-foreground whitespace-pre-wrap">{text}</p>;
}

export function ResultList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-2">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-foreground">
          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ResultBadges({ items }: { items: string[] }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((item, i) => (
        <Badge key={i} variant="secondary" className="text-xs">{item}</Badge>
      ))}
    </div>
  );
}

export function ResultKeyValue({ data }: { data: Record<string, string> }) {
  return (
    <div className="space-y-2">
      {Object.entries(data).map(([key, value]) => (
        <div key={key} className="flex flex-col gap-0.5">
          <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{key.replace(/_/g, " ")}</span>
          <span className="text-sm text-foreground">{value}</span>
        </div>
      ))}
    </div>
  );
}

/** Parse raw AI text, trying JSON first, then returning raw string */
export function parseJsonResult<T>(raw: string): T | null {
  try {
    let cleaned = raw.trim();
    // Strip markdown code blocks
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/, "").replace(/\s*```$/, "");
    }
    return JSON.parse(cleaned);
  } catch {
    return null;
  }
}

/** Fallback: render raw text nicely */
export function RawResult({ text }: { text: string }) {
  return (
    <Card className="mt-4">
      <CardHeader className="flex flex-row items-center justify-between pb-3">
        <CardTitle className="text-sm font-semibold">Result</CardTitle>
        <CopyButton text={text} />
      </CardHeader>
      <CardContent>
        <pre className="whitespace-pre-wrap text-sm leading-relaxed text-foreground">{text}</pre>
      </CardContent>
    </Card>
  );
}
