import { usePost } from "@/hooks/use-posts";
import { useParams, Link } from "wouter";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ChevronLeft, Calendar, Share2 } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import ReactMarkdown from "react-markdown";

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
            <div className="markdown max-w-none font-light leading-relaxed text-foreground/90 prose-invert">
              <ReactMarkdown
                components={{
                  h1: ({ ...props }) => <h1 className="text-3xl font-display font-semibold mt-8 mb-4 text-foreground" {...props} />,
                  h2: ({ ...props }) => <h2 className="text-2xl font-display font-semibold mt-8 mb-4 text-foreground" {...props} />,
                  h3: ({ ...props }) => <h3 className="text-xl font-display font-semibold mt-6 mb-3 text-foreground" {...props} />,
                  p: ({ ...props }) => <p className="mb-6 leading-relaxed" {...props} />,
                  ul: ({ ...props }) => <ul className="list-disc list-inside mb-6 space-y-2 ml-4" {...props} />,
                  ol: ({ ...props }) => <ol className="list-decimal list-inside mb-6 space-y-2 ml-4" {...props} />,
                  li: ({ ...props }) => <li className="mb-2" {...props} />,
                  blockquote: ({ ...props }) => <blockquote className="border-l-4 border-primary pl-6 py-2 italic text-foreground/80 mb-6 my-6" {...props} />,
                  code: ({ inline, ...props }: any) => 
                    inline ? (
                      <code className="bg-white/10 px-2 py-1 rounded text-primary font-mono text-sm" {...props} />
                    ) : (
                      <code className="block bg-white/5 p-4 rounded-xl overflow-x-auto mb-6 font-mono text-sm" {...props} />
                    ),
                  a: ({ ...props }) => <a className="text-primary hover:underline transition-colors" target="_blank" rel="noopener noreferrer" {...props} />,
                  strong: ({ ...props }) => <strong className="font-bold text-foreground" {...props} />,
                }}
              >
                {post.content}
              </ReactMarkdown>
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
