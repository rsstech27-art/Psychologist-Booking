import { usePosts } from "@/hooks/use-posts";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import avatarSrc from "@assets/photo_5258190085696459896_y_—_копия_1776284985055.jpg";
import { PostReactions } from "@/components/PostReactions";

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
    <div className="h-screen bg-background overflow-hidden flex flex-col pt-[80px]">
      <div
        className="flex-1 mx-auto w-full flex flex-col overflow-hidden px-4 sm:px-6"
        style={{ maxWidth: 640 }}
      >
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-shrink-0 flex items-center justify-between pt-2 pb-4 border-b border-border"
        >
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-1.5">Блог</p>
            <h1 className="text-3xl font-display font-semibold">Психология в жизни</h1>
          </div>
          <img src={avatarSrc} alt="Марина Ковалевская" className="w-12 h-12 rounded-full object-cover border border-primary/20 flex-shrink-0" />
        </motion.div>

        <div
          className="flex-1 overflow-y-auto"
          style={{ scrollbarWidth: "none" }}
          data-testid="blog-feed"
        >
          <style>{`.blog-feed::-webkit-scrollbar { display: none; }`}</style>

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
                  className="py-6 group"
                >
                  <div className="flex items-center gap-2.5 mb-3">
                    <img src={avatarSrc} alt="Марина Ковалевская" className="w-8 h-8 rounded-full object-cover border border-primary/20 flex-shrink-0" />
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
                    <h2 className="text-xl md:text-2xl font-display font-semibold leading-tight mb-2 group-hover:text-primary transition-colors duration-300 cursor-pointer">
                      {post.title}
                    </h2>
                  </Link>

                  {post.excerpt && (
                    <p className="text-foreground/70 font-light leading-relaxed mb-3 text-[14px]">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <PostReactions postId={post.id} />
                    <Link href={`/blog/${post.id}`}>
                      <button
                        className="inline-flex items-center gap-2 text-primary text-sm font-medium hover:gap-3 transition-all duration-200 flex-shrink-0"
                        data-testid={`link-read-more-${post.id}`}
                      >
                        Читать статью
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </Link>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>

        <div className="flex-shrink-0 py-3 border-t border-border text-center">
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
