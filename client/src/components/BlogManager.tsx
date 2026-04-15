import { usePosts, useCreatePost, useUpdatePost, useDeletePost } from "@/hooks/use-posts";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Loader2, Plus, Edit, Trash2, Eye, EyeOff, Save, X } from "lucide-react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";

export function BlogManager() {
  const { data: posts, isLoading, isError, refetch } = usePosts(true);
  const createPost = useCreatePost();
  const updatePost = useUpdatePost();
  const deletePost = useDeletePost();

  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState({ title: "", content: "", excerpt: "", published: false });

  const resetForm = () => {
    setEditingId(null);
    setFormData({ title: "", content: "", excerpt: "", published: false });
  };

  const handleEdit = (post: any) => {
    setEditingId(post.id);
    setFormData({ title: post.title, content: post.content, excerpt: post.excerpt, published: post.published });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      updatePost.mutate({ id: editingId, data: formData }, { onSuccess: resetForm });
    } else {
      createPost.mutate(formData, { onSuccess: resetForm });
    }
  };

  if (isLoading) return <div className="flex justify-center py-16"><Loader2 className="animate-spin w-8 h-8 text-primary opacity-50" /></div>;
  if (isError) return (
    <div className="text-center py-16 space-y-4">
      <p className="text-muted-foreground">Не удалось загрузить статьи</p>
      <Button variant="outline" onClick={() => refetch()} className="rounded-xl">Повторить</Button>
    </div>
  );

  return (
    <div className="space-y-10">
      <Card className="glass-panel rounded-[2rem] border-white/10 overflow-hidden">
        <CardHeader className="bg-white/5 p-8 border-b border-white/5">
          <CardTitle className="text-2xl font-display flex items-center gap-3">
            {editingId ? <Edit className="w-6 h-6" /> : <Plus className="w-6 h-6" />}
            {editingId ? "Редактировать статью" : "Написать новую статью"}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input 
              placeholder="Заголовок статьи" 
              value={formData.title} 
              onChange={e => setFormData(p => ({ ...p, title: e.target.value }))}
              className="rounded-xl h-14 bg-white/5 border-white/10"
              required
            />
            <Input 
              placeholder="Краткое описание (анонс)" 
              value={formData.excerpt} 
              onChange={e => setFormData(p => ({ ...p, excerpt: e.target.value }))}
              className="rounded-xl h-14 bg-white/5 border-white/10"
              required
            />
            <Textarea 
              placeholder="Текст статьи" 
              value={formData.content} 
              onChange={e => setFormData(p => ({ ...p, content: e.target.value }))}
              className="rounded-xl min-h-[300px] bg-white/5 border-white/10"
              required
            />
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer group">
                <input 
                  type="checkbox" 
                  checked={formData.published} 
                  onChange={e => setFormData(p => ({ ...p, published: e.target.checked }))}
                  className="w-5 h-5 accent-primary"
                />
                <span className="text-sm font-medium tracking-wide">Опубликовать сразу</span>
              </label>
              
              <div className="flex gap-3 ml-auto">
                {editingId && (
                  <Button type="button" variant="outline" onClick={resetForm} className="rounded-xl border-white/10">
                    <X className="mr-2 w-4 h-4" /> Отмена
                  </Button>
                )}
                <Button type="submit" className="rounded-xl bg-primary shadow-lg shadow-primary/20" disabled={createPost.isPending || updatePost.isPending}>
                  <Save className="mr-2 w-4 h-4" /> {editingId ? "Сохранить изменения" : "Опубликовать в блог"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        {posts?.map(post => (
          <Card key={post.id} className="glass-panel border-white/10 rounded-[2rem] hover:border-white/20 transition-all">
            <CardContent className="p-8 flex items-center justify-between gap-6">
              <div className="flex-grow">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-display font-medium">{post.title}</h3>
                  {post.published ? (
                    <Badge className="bg-green-500/20 text-green-500 rounded-full border-green-500/30 text-[10px] uppercase font-bold px-2 py-0.5"><Eye className="w-3 h-3 mr-1" /> Опубликовано</Badge>
                  ) : (
                    <Badge className="bg-yellow-500/20 text-yellow-500 rounded-full border-yellow-500/30 text-[10px] uppercase font-bold px-2 py-0.5"><EyeOff className="w-3 h-3 mr-1" /> Черновик</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground font-light mb-1 line-clamp-1">{post.excerpt}</p>
                <span className="text-[10px] text-muted-foreground/50 uppercase tracking-widest">{format(new Date(post.createdAt), "d MMMM yyyy", { locale: ru })}</span>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="icon" className="rounded-xl border-white/10" onClick={() => handleEdit(post)}>
                  <Edit className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" className="rounded-xl border-red-500/20 text-red-500 hover:bg-red-500 hover:text-white" onClick={() => {
                  if (confirm("Удалить эту статью?")) deletePost.mutate(post.id);
                }}>
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
