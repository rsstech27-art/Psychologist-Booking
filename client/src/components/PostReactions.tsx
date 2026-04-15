import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";

const REACTIONS = [
  { type: "happy", emoji: "😊", label: "Радость" },
  { type: "fire",  emoji: "🔥", label: "Огонь"  },
  { type: "sad",   emoji: "😢", label: "Грусть" },
  { type: "angry", emoji: "😡", label: "Злость" },
] as const;

type ReactionType = typeof REACTIONS[number]["type"];
type Counts = Record<ReactionType, number>;

const STORAGE_KEY = (postId: number) => `reaction_${postId}`;

export function PostReactions({ postId }: { postId: number }) {
  const qc = useQueryClient();
  const queryKey = [`/api/posts/${postId}/reactions`];

  const { data: counts } = useQuery<Counts>({
    queryKey,
    staleTime: 30_000,
  });

  const voted = localStorage.getItem(STORAGE_KEY(postId)) as ReactionType | null;

  const react = useMutation({
    mutationFn: async (type: ReactionType) => {
      const res = await fetch(`/api/posts/${postId}/reactions/${type}`, { method: "POST" });
      if (!res.ok) throw new Error("Ошибка");
      return res.json() as Promise<Counts>;
    },
    onMutate: async (type) => {
      await qc.cancelQueries({ queryKey });
      const prev = qc.getQueryData<Counts>(queryKey);
      qc.setQueryData<Counts>(queryKey, old => {
        if (!old) return old;
        const next = { ...old };
        next[type] = (next[type] || 0) + 1;
        return next;
      });
      localStorage.setItem(STORAGE_KEY(postId), type);
      return { prev };
    },
    onError: (_err, _type, ctx) => {
      if (ctx?.prev) qc.setQueryData(queryKey, ctx.prev);
      localStorage.removeItem(STORAGE_KEY(postId));
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey });
    },
  });

  const handleClick = (type: ReactionType) => {
    if (voted) return;
    react.mutate(type);
  };

  return (
    <div className="flex items-center gap-1.5 flex-wrap" data-testid="post-reactions">
      {REACTIONS.map(({ type, emoji, label }) => {
        const count = counts?.[type] ?? 0;
        const isVoted = voted === type;

        return (
          <motion.button
            key={type}
            whileTap={!voted ? { scale: 1.25 } : undefined}
            onClick={() => handleClick(type)}
            disabled={!!voted}
            title={voted ? (isVoted ? "Ваша реакция" : label) : label}
            data-testid={`reaction-${type}`}
            className={[
              "flex items-center gap-1 px-2.5 py-1 rounded-full border text-sm transition-all duration-200 select-none",
              voted
                ? isVoted
                  ? "border-primary bg-primary/10 text-primary font-medium"
                  : "border-border opacity-50 cursor-default"
                : "border-border hover:border-primary/50 hover:bg-primary/5 cursor-pointer",
            ].join(" ")}
          >
            <span className="text-base leading-none">{emoji}</span>
            <AnimatePresence mode="popLayout">
              <motion.span
                key={count}
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.18 }}
                className="text-xs tabular-nums min-w-[1ch]"
              >
                {count > 0 ? count : ""}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        );
      })}
      {voted && (
        <span className="text-xs text-muted-foreground ml-1">Спасибо за реакцию!</span>
      )}
    </div>
  );
}
