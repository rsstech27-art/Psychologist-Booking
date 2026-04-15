import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="text-center flex flex-col items-center gap-6">
        <p className="text-9xl font-display font-semibold text-primary/15 select-none leading-none">404</p>
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-display font-semibold tracking-tight">Страница не найдена</h1>
          <p className="text-muted-foreground font-light max-w-sm">
            Возможно, она была перемещена или удалена. Вернитесь на главную.
          </p>
        </div>
        <Link href="/">
          <Button className="rounded-2xl px-6 gap-2" data-testid="link-go-home">
            <ArrowLeft className="w-4 h-4" />
            На главную
          </Button>
        </Link>
      </div>
    </div>
  );
}
