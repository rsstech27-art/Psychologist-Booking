import { usePost } from "@/hooks/use-posts";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Calendar, Share2 } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function BlogPost() {
  const { id } = useParams();
  const { data: post, isLoading } = usePost(Number(id));

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!post) return <div className="min-h-screen flex items-center justify-center text-center p-4">Пост не найден. <Link href="/blog" className="text-primary ml-2">Назад в блог</Link></div>;

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: post.title,
        text: post.excerpt,
        url: window.location.href,
      });
    }
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link href="/blog">
            <Button variant="ghost" className="mb-10 rounded-xl hover:bg-white/5">
              <ChevronLeft className="mr-2 w-4 h-4" /> Назад в блог
            </Button>
          </Link>

          <div className="flex items-center gap-4 text-sm text-primary mb-6 font-light tracking-widest uppercase">
            <Calendar className="w-4 h-4" /> {format(new Date(post.createdAt), "d MMMM yyyy", { locale: ru })}
          </div>

          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-semibold mb-10 leading-tight">
            {post.title}
          </h1>

          <div className="glass-panel rounded-[2.5rem] p-10 md:p-16 mb-12 border-white/5">
            <div className="prose prose-invert prose-lg max-w-none font-light leading-relaxed text-foreground/90">
              {post.content.split('\n').map((para, i) => (
                <p key={i} className="mb-6 last:mb-0">{para}</p>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-white/10 pt-10">
            <Button 
              variant="outline" 
              className="rounded-xl border-white/10 hover:bg-white/5"
              onClick={handleShare}
            >
              <Share2 className="mr-2 w-4 h-4" /> Поделиться
            </Button>
            
            <Link href="/book">
              <Button className="rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                Записаться на консультацию
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
