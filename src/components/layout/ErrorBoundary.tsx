import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

type Props = {
  children: ReactNode;
};

type State = {
  hasError: boolean;
  message: string | null;
};

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || null };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("App ErrorBoundary caught:", error, info);
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-svh flex-col items-center justify-center gap-4 bg-background px-4 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <AlertTriangle className="size-6" aria-hidden />
          </span>
          <h1 className="text-xl font-bold tracking-tight text-foreground">
            Đã xảy ra lỗi hiển thị
          </h1>
          <p className="max-w-md text-sm text-muted-foreground">
            Ứng dụng gặp sự cố ngoài ý muốn. Bạn có thể tải lại trang để tiếp tục
            làm việc.
          </p>
          {this.state.message ? (
            <p className="max-w-md rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs text-muted-foreground">
              {this.state.message}
            </p>
          ) : null}
          <Button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, message: null });
              window.location.reload();
            }}
          >
            <RotateCcw data-icon="inline-start" />
            Tải lại trang
          </Button>
        </div>
      );
    }
    return this.props.children;
  }
}
