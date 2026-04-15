import { usePost, usePosts } from "@/hooks/use-posts";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Share2, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import avatarSrc from "@assets/photo_5258190085696459896_y_—_копия_1776284985055.jpg";
import { PostReactions } from "@/components/PostReactions";

function readingTime(text: string) {
  const words = text.trim().split(/\s+/).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} мин`;
}

export default function BlogPost() {
  const { id } = useParams();
  const { data: post, isLoading } = usePost(Number(id));
  const { data: allPosts } = usePosts();

  const otherPosts = allPosts?.filter(p => p.id !== Number(id)).slice(0, 2);

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({ title: post?.title, text: post?.excerpt, url: window.location.href });
    } else {
      navigator.clipboard?.writeText(window.location.href);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pt-20 pb-32">
        <div className="mx-auto px-4 sm:px-6 animate-pulse" style={{ maxWidth: 640 }}>
          <div className="h-6 w-24 rounded-lg bg-primary/10 mb-10" />
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 rounded-full bg-primary/10" />
            <div className="space-y-1.5">
              <div className="h-3 w-32 rounded bg-primary/10" />
              <div className="h-2.5 w-20 rounded bg-primary/5" />
            </div>
          </div>
          <div className="h-10 w-4/5 rounded-xl bg-primary/10 mb-8" />
          <div className="space-y-3">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-3 rounded bg-primary/5" style={{ width: `${75 + Math.random() * 25}%` }} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center flex-col gap-4 p-4">
        <p className="text-muted-foreground">Пост не найден</p>
        <Link href="/blog">
          <Button variant="outline" className="rounded-xl">Назад в блог</Button>
        </Link>
      </div>
    );
  }

  const paragraphs = post.content.split('\n').filter(p => p.trim());

  return (
    <div className="min-h-screen bg-background pt-20 pb-32">
      <div className="mx-auto px-4 sm:px-6" style={{ maxWidth: 640 }}>

        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>

          <Link href="/blog">
            <button
              className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary transition-colors mb-10"
              data-testid="link-back-to-blog"
            >
              <ChevronLeft className="w-4 h-4" /> Назад к ленте
            </button>
          </Link>

          <div className="flex items-center gap-3 mb-8">
            <img src={avatarSrc} alt="Марина Ковалевская" className="w-10 h-10 rounded-full object-cover border border-primary/20 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium leading-none mb-0.5">Марина Ковалевская</p>
              <p className="text-xs text-muted-foreground">
                {format(new Date(post.createdAt), "d MMMM yyyy", { locale: ru })}
                {" · "}
                {readingTime(post.content)} чтения
              </p>
            </div>
            <button
              onClick={handleShare}
              className="ml-auto p-2 rounded-full hover:bg-primary/10 text-muted-foreground hover:text-primary transition-colors"
              data-testid="button-share"
              title="Поделиться"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <h1 className="text-3xl md:text-4xl font-display font-semibold leading-tight mb-8">
            {post.title}
          </h1>

          {post.excerpt && (
            <p className="text-lg text-foreground/60 font-light leading-relaxed mb-8 border-l-2 border-primary/40 pl-4 italic">
              {post.excerpt}
            </p>
          )}

          <div className="space-y-5 text-[15px] leading-[1.8] text-foreground/85 font-light">
            {paragraphs.map((para, i) => (
              <motion.p
                key={i}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.04, duration: 0.4 }}
              >
                {para}
              </motion.p>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-border">
            <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground font-medium mb-4">Ваша реакция</p>
            <PostReactions postId={post.id} />
          </div>

          <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <button
              onClick={handleShare}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
              data-testid="button-share-bottom"
            >
              <Share2 className="w-4 h-4" /> Поделиться статьёй
            </button>
            <Link href="/book">
              <Button className="rounded-full px-6 bg-primary text-primary-foreground shadow-md shadow-primary/20">
                Записаться на консультацию
              </Button>
            </Link>
          </div>

          {otherPosts && otherPosts.length > 0 && (
            <div className="mt-16">
              <p className="text-xs uppercase tracking-[0.2em] text-primary font-medium mb-6">Ещё статьи</p>
              <div className="space-y-0 divide-y divide-border">
                {otherPosts.map(other => (
                  <Link key={other.id} href={`/blog/${other.id}`}>
                    <div
                      className="py-5 flex items-center justify-between group cursor-pointer"
                      data-testid={`link-other-post-${other.id}`}
                    >
                      <div>
                        <p className="font-medium group-hover:text-primary transition-colors leading-snug">
                          {other.title}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(new Date(other.createdAt), "d MMMM yyyy", { locale: ru })}
                        </p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0 ml-4" />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

        </motion.div>
      </div>
    </div>
  );
}
