import type { HistoryEntry } from "@/types/songGenerator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { History, Trash2 } from "lucide-react";

interface Props {
  history: HistoryEntry[];
  onLoad: (entry: HistoryEntry) => void;
  onClear: () => void;
}

export default function HistoryPanel({ history, onLoad, onClear }: Props) {
  if (history.length === 0) return null;

  return (
    <Card className="border-border/50 bg-card/80 backdrop-blur-sm">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          <History className="h-4 w-4 text-muted-foreground" />
          Recent Generations
        </CardTitle>
        <Button variant="ghost" size="sm" className="h-7 gap-1 text-xs text-muted-foreground" onClick={onClear}>
          <Trash2 className="h-3 w-3" />
          Clear
        </Button>
      </CardHeader>
      <CardContent>
        <ScrollArea className="max-h-48">
          <div className="space-y-1.5">
            {history.map((entry) => {
              const bestTitle = entry.result.titles.find((t) => t.topPick)?.text || entry.result.titles[0]?.text || "Untitled";
              const date = new Date(entry.timestamp);
              return (
                <button
                  key={entry.id}
                  onClick={() => onLoad(entry)}
                  className="flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-secondary/40"
                >
                  <div>
                    <span className="font-medium text-foreground">{bestTitle}</span>
                    <span className="ml-2 text-xs text-muted-foreground">
                      {entry.input.genre} · {entry.input.mood}
                    </span>
                  </div>
                  <span className="text-[10px] text-muted-foreground">
                    {date.toLocaleDateString()} {date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </span>
                </button>
              );
            })}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
