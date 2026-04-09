import { usePosts } from "@/hooks/use-posts";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ArrowRight, Calendar, Clock, ChevronLeft } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export default function Blog() {
  const { data: posts, isLoading } = usePosts();

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-5xl">
        <Link href="/">
          <Button variant="ghost" className="mb-6 -ml-2 rounded-xl hover:bg-primary/10 text-foreground/60 hover:text-primary">
            <ChevronLeft className="mr-1 w-4 h-4" /> На главную
          </Button>
        </Link>
        <div className="text-center mb-20 animate-fade-in-up">
          <h1 className="text-5xl md:text-6xl font-display font-semibold mb-6">Блог психолога</h1>
          <p className="text-xl text-muted-foreground font-light text-balance leading-relaxed">
            Полезные статьи, мысли и практические рекомендации для вашего ментального здоровья.
          </p>
        </div>

        {isLoading ? (
          <div className="grid md:grid-cols-2 gap-8">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-64 rounded-[2.5rem] bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-10">
            {posts?.map((post, index) => (
              <motion.div
                key={post.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card className="h-full flex flex-col glass-panel border-white/10 hover:border-primary/40 transition-all duration-500 rounded-[2.5rem] overflow-hidden group">
                  <CardHeader className="pt-10 px-10">
                    <div className="flex items-center gap-4 text-xs uppercase tracking-widest text-primary mb-4 font-medium">
                      <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {format(new Date(post.createdAt), "d MMMM yyyy", { locale: ru })}</span>
                    </div>
                    <CardTitle className="text-2xl font-display group-hover:text-primary transition-colors leading-tight">
                      {post.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="px-10 pb-6 flex-grow">
                    <p className="text-muted-foreground font-light leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </CardContent>
                  <div className="px-10 pb-10">
                    <Link href={`/blog/${post.id}`}>
                      <Button variant="link" className="p-0 h-auto text-primary font-medium group-hover:translate-x-1 transition-transform">
                        Читать далее <ArrowRight className="ml-2 w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
