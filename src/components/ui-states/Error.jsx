import { AlertCircle, Home, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

function Error({ message, onRetry, showHomeButton = false }) {
  return (
    <div className="fixed inset-0 flex h-screen w-full items-center justify-center overflow-hidden bg-background p-4">
      <div className="w-full max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-lg">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-destructive-light">
          <AlertCircle className="h-8 w-8 text-destructive" />
        </div>

        <h2>عذراً، حدث خطأ ما!</h2>

        <p className="mt-4 text-sm leading-6 text-muted-foreground">
          {message ||
            "لم نتمكن من تحميل البيانات المطلوبة. يرجى المحاولة مرة أخرى."}
        </p>

        <div className="mt-6 rounded-md border border-border bg-muted p-4">
          <div className="flex items-start gap-3 text-right">
            <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-destructive" />
            <div className="text-xs text-muted-foreground">
              <p className="mb-2 font-semibold text-foreground">
                قد يكون السبب:
              </p>
              <ul className="list-inside list-disc space-y-1">
                <li>مشكلة في الاتصال بالإنترنت</li>
                <li>خطأ في الخادم</li>
                <li>انتهت صلاحية الجلسة</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          {onRetry && (
            <Button onClick={onRetry} className="flex-1">
              <RefreshCw className="h-4 w-4" />
              المحاولة مرة أخرى
            </Button>
          )}

          {showHomeButton && (
            <Button
              onClick={() => (window.location.href = "/")}
              className="flex-1"
              variant="outline"
            >
              <Home className="h-4 w-4" />
              العودة للرئيسية
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Error;
