import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTet } from "@/lib/tet-context";
import { cn } from "@/lib/utils";

export function TetToggle() {
  const { enabled, toggle } = useTet();
  const label = enabled ? "Tắt trang trí Tết" : "Bật trang trí Tết";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={toggle}
      aria-label={label}
      aria-pressed={enabled}
      title={label}
      className={cn(
        enabled &&
          "bg-red-600/10 text-red-600 hover:bg-red-600/15 hover:text-red-700 dark:bg-amber-400/15 dark:text-amber-300 dark:hover:bg-amber-400/25",
      )}
    >
      <Sparkles aria-hidden />
    </Button>
  );
}
