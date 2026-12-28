import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/lib/theme-context";
import { copy } from "@/lib/copy";

export function ThemeToggle() {
  const { resolved, toggle } = useTheme();
  const label = resolved === "dark" ? copy.theme.switchToLight : copy.theme.switchToDark;

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      onClick={toggle}
      aria-label={label}
      title={label}
    >
      {resolved === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
    </Button>
  );
}
