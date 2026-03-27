import { useSettings, useUpdateSettings } from "@/hooks/use-settings";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, Save, Clock, AlertCircle, Plus, Trash2 } from "lucide-react";
import type { WorkingHours, Break } from "@shared/schema";

const DAYS = [
  { key: "monday", label: "Понедельник" },
  { key: "tuesday", label: "Вторник" },
  { key: "wednesday", label: "Среда" },
  { key: "thursday", label: "Четверг" },
  { key: "friday", label: "Пятница" },
  { key: "saturday", label: "Суббота" },
  { key: "sunday", label: "Воскресенье" },
];

export function ScheduleManager() {
  const { data: settings, isLoading } = useSettings();
  const updateSettings = useUpdateSettings();
  
  const [workingHours, setWorkingHours] = useState<WorkingHours | null>(null);
  const [sessionDuration, setSessionDuration] = useState(50);
  const [breakDuration, setBreakDuration] = useState(10);
  const [officeAddress, setOfficeAddress] = useState("");

  useEffect(() => {
    if (settings) {
      setWorkingHours(settings.workingHours as WorkingHours);
      setSessionDuration(settings.sessionDuration);
      setBreakDuration(settings.breakDuration);
      setOfficeAddress(settings.officeAddress);
    }
  }, [settings]);

  const handleDayChange = (dayKey: string, field: "start" | "end" | "active", value: any) => {
    if (!workingHours) return;
    const updated = { ...workingHours };
    if (!updated[dayKey]) updated[dayKey] = { start: "09:00", end: "18:00", active: true, breaks: [] };
    if (field === "active") {
      updated[dayKey].active = value;
    } else {
      updated[dayKey][field] = value;
    }
    setWorkingHours(updated);
  };

  const handleAddBreak = (dayKey: string) => {
    if (!workingHours) return;
    const updated = { ...workingHours };
    if (!updated[dayKey]) updated[dayKey] = { start: "09:00", end: "18:00", active: true, breaks: [] };
    if (!updated[dayKey].breaks) updated[dayKey].breaks = [];
    updated[dayKey].breaks!.push({ start: "12:00", end: "13:00" });
    setWorkingHours(updated);
  };

  const handleBreakChange = (dayKey: string, breakIndex: number, field: "start" | "end", value: string) => {
    if (!workingHours) return;
    const updated = { ...workingHours };
    if (updated[dayKey].breaks && updated[dayKey].breaks![breakIndex]) {
      updated[dayKey].breaks![breakIndex][field] = value;
    }
    setWorkingHours(updated);
  };

  const handleRemoveBreak = (dayKey: string, breakIndex: number) => {
    if (!workingHours) return;
    const updated = { ...workingHours };
    if (updated[dayKey].breaks) {
      updated[dayKey].breaks = updated[dayKey].breaks!.filter((_, i) => i !== breakIndex);
    }
    setWorkingHours(updated);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings.mutate({
      workingHours,
      sessionDuration,
      breakDuration,
      officeAddress,
    });
  };

  if (isLoading) return <Loader2 className="animate-spin w-8 h-8 text-primary" />;

  return (
    <form onSubmit={handleSubmit} className="space-y-10">
      {/* Рабочее время */}
      <Card className="glass-panel rounded-[2rem] border-white/10 overflow-hidden">
        <CardHeader className="bg-white/5 p-8 border-b border-white/5">
          <CardTitle className="text-2xl font-display flex items-center gap-3">
            <Clock className="w-6 h-6" />
            Рабочее время
          </CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="space-y-6">
            {DAYS.map(day => (
              <div key={day.key} className="flex flex-col p-6 rounded-2xl bg-white/5 border border-white/5 space-y-4">
                <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
                  <label className="flex items-center gap-3 md:w-32 flex-shrink-0 cursor-pointer">
                    <input 
                      type="checkbox" 
                      checked={workingHours?.[day.key]?.active ?? false}
                      onChange={e => handleDayChange(day.key, "active", e.target.checked)}
                      className="w-5 h-5 accent-primary"
                    />
                    <span className="font-semibold text-foreground">{day.label}</span>
                  </label>
                  
                  {workingHours?.[day.key]?.active && (
                    <div className="flex items-center gap-4 flex-grow">
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">От:</span>
                        <Input 
                          type="time" 
                          value={workingHours[day.key]?.start}
                          onChange={e => handleDayChange(day.key, "start", e.target.value)}
                          className="rounded-xl h-10 w-28 bg-white/10 border-white/20"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground">До:</span>
                        <Input 
                          type="time" 
                          value={workingHours[day.key]?.end}
                          onChange={e => handleDayChange(day.key, "end", e.target.value)}
                          className="rounded-xl h-10 w-28 bg-white/10 border-white/20"
                        />
                      </div>
                    </div>
                  )}
                </div>

                {workingHours?.[day.key]?.active && (
                  <div className="space-y-3 pl-10">
                    <div className="text-sm font-semibold text-foreground/70">Перерывы:</div>
                    {workingHours[day.key]?.breaks?.map((brk, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-white/10 border border-white/10">
                        <Input 
                          type="time" 
                          value={brk.start}
                          onChange={e => handleBreakChange(day.key, idx, "start", e.target.value)}
                          className="rounded-lg h-9 w-24 bg-white/10 border-white/20 text-sm"
                        />
                        <span className="text-xs text-muted-foreground">—</span>
                        <Input 
                          type="time" 
                          value={brk.end}
                          onChange={e => handleBreakChange(day.key, idx, "end", e.target.value)}
                          className="rounded-lg h-9 w-24 bg-white/10 border-white/20 text-sm"
                        />
                        <Button 
                          type="button"
                          size="icon"
                          variant="outline"
                          className="rounded-lg h-9 w-9 border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white ml-auto"
                          onClick={() => handleRemoveBreak(day.key, idx)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button 
                      type="button"
                      variant="outline"
                      size="sm"
                      className="rounded-xl border-white/20 h-9 text-xs w-full"
                      onClick={() => handleAddBreak(day.key)}
                    >
                      <Plus className="w-3 h-3 mr-2" /> Добавить перерыв
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Параметры сессий */}
      <Card className="glass-panel rounded-[2rem] border-white/10 overflow-hidden">
        <CardHeader className="bg-white/5 p-8 border-b border-white/5">
          <CardTitle className="text-2xl font-display">Параметры сессий</CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground block">Длительность сессии (минут)</label>
              <Input 
                type="number" 
                min="30" 
                max="120" 
                value={sessionDuration}
                onChange={e => setSessionDuration(Number(e.target.value))}
                className="rounded-xl h-14 bg-white/5 border-white/10"
              />
              <p className="text-xs text-muted-foreground">Обычно 50-60 минут</p>
            </div>
            
            <div className="space-y-3">
              <label className="text-sm font-semibold text-foreground block">Перерыв между сессиями (минут)</label>
              <Input 
                type="number" 
                min="5" 
                max="60" 
                value={breakDuration}
                onChange={e => setBreakDuration(Number(e.target.value))}
                className="rounded-xl h-14 bg-white/5 border-white/10"
              />
              <p className="text-xs text-muted-foreground">Время для отдыха между клиентами</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Адрес кабинета */}
      <Card className="glass-panel rounded-[2rem] border-white/10 overflow-hidden">
        <CardHeader className="bg-white/5 p-8 border-b border-white/5">
          <CardTitle className="text-2xl font-display">Адрес кабинета</CardTitle>
        </CardHeader>
        <CardContent className="p-8">
          <Input 
            placeholder="г. Хабаровск, ул. Пушкина, д. 40, каб. 10" 
            value={officeAddress}
            onChange={e => setOfficeAddress(e.target.value)}
            className="rounded-xl h-14 bg-white/5 border-white/10 text-lg"
          />
          <p className="text-xs text-muted-foreground mt-3">Адрес для офлайн консультаций</p>
        </CardContent>
      </Card>

      <Button 
        type="submit" 
        size="lg" 
        className="rounded-2xl bg-primary shadow-lg shadow-primary/20 w-full md:w-auto h-16 text-lg font-semibold"
        disabled={updateSettings.isPending}
      >
        <Save className="mr-3 w-5 h-5" /> {updateSettings.isPending ? "Сохраняю..." : "Сохранить расписание"}
      </Button>

      {updateSettings.isError && (
        <div className="flex items-start gap-3 p-6 rounded-2xl bg-red-500/10 border border-red-500/30">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="text-red-500 text-sm">Ошибка при сохранении расписания. Попробуйте ещё раз.</div>
        </div>
      )}
    </form>
  );
}
