import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, Plus, Trash2, Pencil, X, Briefcase } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { Service } from "@shared/schema";

const SESSION_TYPE_LABELS: Record<string, string> = {
  online: "Онлайн",
  offline: "Офлайн",
  both: "Онлайн и офлайн",
};

const emptyService = {
  name: "",
  description: "",
  price: 0,
  durationMinutes: 60,
  type: "both" as "online" | "offline" | "both",
};

export function ServicesManager() {
  const { toast } = useToast();
  const { data: services, isLoading } = useQuery<Service[]>({ queryKey: ["/api/services"] });

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editData, setEditData] = useState(emptyService);
  const [isAdding, setIsAdding] = useState(false);
  const [newData, setNewData] = useState(emptyService);

  const updateService = useMutation({
    mutationFn: ({ id, data }: { id: number; data: typeof emptyService }) =>
      apiRequest("PATCH", `/api/services/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      setEditingId(null);
      toast({ description: "Услуга обновлена" });
    },
     onError: (err) => toast({ description: `Ошибка при обновлении: ${err.message}`, variant: "destructive" }),,
  });

  const createService = useMutation({
    mutationFn: (data: typeof emptyService) => apiRequest("POST", "/api/services", data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      setIsAdding(false);
      setNewData(emptyService);
      toast({ description: "Услуга добавлена" });
    },
        onError: (err) => toast({ description: `Ошибка при создании: ${err.message}`, variant: "destructive" }),
  });

  const deleteService = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/services/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({ description: "Услуга удалена" });
    },
    onError: () => toast({ description: "Ошибка при удалении", variant: "destructive" }),
  });

  const startEdit = (s: Service) => {
    setEditingId(s.id);
    setEditData({
      name: s.name,
      description: s.description,
      price: s.price,
      durationMinutes: s.durationMinutes,
      type: s.type as "online" | "offline" | "both",
    });
  };

  if (isLoading) return <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <Card className="glass-panel rounded-[2rem] border-white/10 overflow-hidden">
        <CardHeader className="bg-white/5 p-8 border-b border-white/5 flex flex-row items-center justify-between">
          <CardTitle className="text-2xl font-display flex items-center gap-3">
            <Briefcase className="w-6 h-6" />
            Услуги и цены
          </CardTitle>
          <Button
            size="lg"
            className="rounded-2xl gap-2 shadow-lg shadow-primary/20 h-12"
            onClick={() => { setIsAdding(true); setNewData(emptyService); }}
            data-testid="button-add-service"
          >
            <Plus className="w-4 h-4" /> Добавить услугу
          </Button>
        </CardHeader>

        <CardContent className="p-8 space-y-4">
          {/* Форма добавления */}
          {isAdding && (
            <Card className="border-primary/30 bg-primary/5 rounded-2xl p-6 space-y-4">
              <h4 className="font-semibold text-primary">Новая услуга</h4>
              <ServiceForm data={newData} onChange={setNewData} />
              <div className="flex gap-3 pt-2">
                <Button
                  className="rounded-xl gap-2"
                  disabled={createService.isPending || !newData.name.trim()}
                  onClick={() => createService.mutate(newData)}
                  data-testid="button-save-new-service"
                >
                  {createService.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                  Сохранить
                </Button>
                <Button variant="ghost" className="rounded-xl" onClick={() => setIsAdding(false)}>
                  <X className="w-4 h-4 mr-2" /> Отмена
                </Button>
              </div>
            </Card>
          )}

          {/* Список услуг */}
          {services?.map((s) => (
            <div
              key={s.id}
              className={cn(
                "rounded-2xl border transition-all duration-300",
                editingId === s.id ? "border-primary/30 bg-primary/5 p-6" : "border-white/10 glass-panel p-6"
              )}
              data-testid={`card-service-${s.id}`}
            >
              {editingId === s.id ? (
                <div className="space-y-4">
                  <ServiceForm data={editData} onChange={setEditData} />
                  <div className="flex gap-3 pt-2">
                    <Button
                      className="rounded-xl gap-2"
                      disabled={updateService.isPending || !editData.name.trim()}
                      onClick={() => updateService.mutate({ id: s.id, data: editData })}
                      data-testid={`button-save-service-${s.id}`}
                    >
                      {updateService.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                      Сохранить
                    </Button>
                    <Button variant="ghost" className="rounded-xl" onClick={() => setEditingId(null)}>
                      <X className="w-4 h-4 mr-2" /> Отмена
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-3 mb-2">
                      <h3 className="font-display font-semibold text-lg">{s.name}</h3>
                      <Badge variant="outline" className="text-[10px] uppercase tracking-widest border-white/20 text-muted-foreground">
                        {SESSION_TYPE_LABELS[s.type] ?? s.type}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground font-light mb-3 line-clamp-2">{s.description}</p>
                    <div className="flex gap-6 text-sm">
                      <span className="font-semibold text-primary">{s.price.toLocaleString("ru-RU")} ₽</span>
                      <span className="text-muted-foreground">{s.durationMinutes} мин</span>
                    </div>
                  </div>
                  <div className="flex gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-xl border-white/10 hover:border-primary/40 hover:bg-primary/10"
                      onClick={() => startEdit(s)}
                      data-testid={`button-edit-service-${s.id}`}
                    >
                      <Pencil className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-xl border-white/10 hover:border-red-400/40 hover:bg-red-500/10 hover:text-red-400"
                      onClick={() => deleteService.mutate(s.id)}
                      disabled={deleteService.isPending}
                      data-testid={`button-delete-service-${s.id}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ))}

          {services?.length === 0 && !isAdding && (
            <p className="text-center text-muted-foreground py-12 italic">Нет ни одной услуги. Добавьте первую!</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ServiceForm({
  data,
  onChange,
}: {
  data: { name: string; description: string; price: number; durationMinutes: number; type: string };
  onChange: (d: any) => void;
}) {
   const set = (field: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    let val: string | number = e.target.type === "number" ? Number(e.target.value) : e.target.value;
    if (field === "price" || field === "durationMinutes") {
      val = Math.round(val as number);
    }
    onChange({ ...data, [field]: val });
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div className="sm:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Название</label>
        <Input
          value={data.name}
          onChange={set("name")}
          placeholder="Индивидуальная консультация"
          className="rounded-xl h-12 bg-white/5 border-white/10"
          data-testid="input-service-name"
        />
      </div>
      <div className="sm:col-span-2">
        <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Описание</label>
        <textarea
          value={data.description}
          onChange={set("description")}
          placeholder="Краткое описание услуги для клиентов..."
          rows={3}
          className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-primary/50 transition-all resize-none"
          data-testid="input-service-description"
        />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Стоимость (₽)</label>
               <Input
          type="number"
          min={0}
          step={1}
          value={data.price}
          onChange={set("price")}
          className="rounded-xl h-12 bg-white/5 border-white/10"
          data-testid="input-service-price"
        />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Длительность (мин)</label>
        <Input
          type="number"
          min={15}
          max={480}
          value={data.durationMinutes}
          onChange={set("durationMinutes")}
          className="rounded-xl h-12 bg-white/5 border-white/10"
          data-testid="input-service-duration"
        />
      </div>
      <div>
        <label className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-2 block">Формат</label>
        <select
          value={data.type}
          onChange={set("type")}
          className="w-full h-12 rounded-xl bg-white/5 border border-white/10 px-4 text-sm focus:outline-none focus:border-primary/50 transition-all"
          data-testid="select-service-type"
        >
          <option value="both">Онлайн и офлайн</option>
          <option value="online">Только онлайн</option>
          <option value="offline">Только офлайн</option>
        </select>
      </div>
    </div>
  );
}
