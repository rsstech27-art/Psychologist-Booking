import { usePosts } from "@/hooks/use-posts";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

function readingTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} мин`;
}

function PostSkeleton() {
  return (
    <div className="animate-pulse space-y-4 py-10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-primary/10" />
        <div className="space-y-1.5">
          <div className="h-3 w-32 rounded bg-primary/10" />
          <div className="h-2.5 w-20 rounded bg-primary/5" />
        </div>
      </div>
      <div className="h-7 w-3/4 rounded-xl bg-primary/10" />
      <div className="space-y-2">
        <div className="h-3 w-full rounded bg-primary/5" />
        <div className="h-3 w-5/6 rounded bg-primary/5" />
        <div className="h-3 w-2/3 rounded bg-primary/5" />
      </div>
    </div>
  );
}

export default function Blog() {
  const { data: posts, isLoading } = usePosts();

  return (
    <div className="min-h-screen bg-background pt-20 pb-32">
      <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: 640 }}>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex items-center justify-between py-8 mb-2"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-1">Канал</p>
            <h1 className="text-3xl font-display font-semibold">Марина Ковалевская</h1>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center border border-primary/20">
            <span className="text-primary font-display font-semibold text-sm">МК</span>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="text-muted-foreground font-light leading-relaxed pb-6 border-b border-border"
        >
          Мысли, наблюдения и практические подсказки о психологии — без сложного и занудного.
        </motion.p>

        {isLoading ? (
          <div className="divide-y divide-border">
            {[1, 2, 3].map(i => <PostSkeleton key={i} />)}
          </div>
        ) : !posts?.length ? (
          <div className="text-center py-24 text-muted-foreground">
            <BookOpen className="w-10 h-10 mx-auto mb-4 opacity-30" />
            <p>Пока статей нет</p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {posts.map((post, index) => (
              <motion.article
                key={post.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.08, duration: 0.45, ease: "easeOut" }}
                className="py-10 group"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-9 h-9 rounded-full bg-primary/15 border border-primary/20 flex items-center justify-center flex-shrink-0">
                    <span className="text-primary font-semibold text-[11px] font-display">МК</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium leading-none mb-0.5">Марина Ковалевская</p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(post.createdAt), "d MMMM yyyy", { locale: ru })}
                      {" · "}
                      {readingTime((post.content || "") + " " + (post.excerpt || ""))} чтения
                    </p>
                  </div>
                </div>

                <Link href={`/blog/${post.id}`}>
                  <h2 className="text-2xl md:text-3xl font-display font-semibold leading-tight mb-4 group-hover:text-primary transition-colors duration-300 cursor-pointer">
                    {post.title}
                  </h2>
                </Link>

                {post.excerpt && (
                  <p className="text-foreground/70 font-light leading-relaxed mb-6 text-[15px]">
                    {post.excerpt}
                  </p>
                )}

                <Link href={`/blog/${post.id}`}>
                  <button
                    className="inline-flex items-center gap-2 text-primary text-sm font-medium hover:gap-3 transition-all duration-200"
                    data-testid={`link-read-more-${post.id}`}
                  >
                    Читать статью
                    <ArrowUpRight className="w-4 h-4" />
                  </button>
                </Link>
              </motion.article>
            ))}
          </div>
        )}

        <div className="pt-10 border-t border-border text-center">
          <Link href="/book">
            <Button className="rounded-full px-8 bg-primary text-primary-foreground shadow-md shadow-primary/20 hover:shadow-primary/30 transition-shadow">
              Записаться на консультацию
            </Button>
          </Link>
        </div>

      </div>
    </div>
  );
}
