import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";

interface DocumentPageProps {
  docKey: "privacy" | "consent";
  title: string;
}

export default function DocumentPage({ docKey, title }: DocumentPageProps) {
  const { data, isLoading } = useQuery<{ key: string; content: string }>({
    queryKey: ["/api/documents", docKey],
    queryFn: () => fetch(`/api/documents/${docKey}`).then(r => r.json()),
  });

  return (
    <div className="min-h-[70vh] pt-24 pb-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
        <h1 className="text-3xl md:text-4xl font-display font-semibold tracking-tight mb-10">{title}</h1>
        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary/50" />
          </div>
        ) : data?.content ? (
          <div className="prose prose-neutral dark:prose-invert max-w-none text-foreground/80 leading-relaxed whitespace-pre-wrap font-light text-sm">
            {data.content}
          </div>
        ) : (
          <p className="text-muted-foreground font-light italic">Документ ещё не загружен.</p>
        )}
      </div>
    </div>
  );
}
