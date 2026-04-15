import { useBookings, useUpdateBookingStatus } from "@/hooks/use-bookings";
import { useServices } from "@/hooks/use-services";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addDays, subDays, addMonths, subMonths, addWeeks, subWeeks } from "date-fns";
import { ru } from "date-fns/locale";
import { Check, X, Loader2, Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, Globe, Clock, FileText, CalendarCheck, LogOut, KeyRound, Eye, EyeOff, ShieldCheck, Save, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { BlogManager } from "@/components/BlogManager";
import { ScheduleManager } from "@/components/ScheduleManager";
import { ServicesManager } from "@/components/ServicesManager";
import { useAdminAuth } from "@/hooks/use-admin-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

type ViewType = "day" | "week" | "month";

function AdminLoginScreen({
  onLogin,
  isLoading,
  error,
}: {
  onLogin: (token: string) => void;
  isLoading: boolean;
  error: string | null;
}) {
  const [token, setToken] = useState("");
  const [showToken, setShowToken] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(token.trim());
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <Card className="glass-panel border-white/10 rounded-[2.5rem] p-10 w-full max-w-md shadow-2xl">
        <div className="flex flex-col items-center gap-6 mb-10">
          <div className="w-16 h-16 rounded-full bg-primary/10 border border-primary/30 flex items-center justify-center">
            <KeyRound className="w-7 h-7 text-primary" />
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-display font-semibold tracking-tight mb-2">Личный кабинет</h1>
            <p className="text-muted-foreground text-sm font-light">Введите пароль для доступа к панели управления</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="relative">
            <input
              type={showToken ? "text" : "password"}
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Пароль"
              data-testid="input-admin-token"
              className="w-full h-14 px-5 pr-14 rounded-2xl bg-white/5 border border-white/10 text-sm focus:outline-none focus:border-primary/50 focus:bg-white/8 transition-all placeholder:text-muted-foreground/50"
              autoFocus
            />
            <button
              type="button"
              onClick={() => setShowToken((v) => !v)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              aria-label={showToken ? "Скрыть" : "Показать"}
            >
              {showToken ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {error && (
            <p className="text-red-400 text-sm text-center bg-red-500/10 border border-red-500/20 rounded-xl px-4 py-3" data-testid="text-login-error">
              {error}
            </p>
          )}

          <Button
            type="submit"
            disabled={!token.trim() || isLoading}
            data-testid="button-admin-login"
            className="h-14 rounded-2xl bg-primary text-primary-foreground font-semibold text-sm tracking-wide mt-2"
          >
            {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Войти"}
          </Button>
        </form>
      </Card>
    </div>
  );
}

export default function Admin() {
  const { isAuthenticated, isLoading: authLoading, error: authError, login, logout } = useAdminAuth();
  const [viewDate, setViewDate] = useState(new Date());
  const [viewType, setViewType] = useState<ViewType>("week");
  const [activeTab, setActiveTab] = useState("bookings");
  const { toast } = useToast();

  const { data: privacyDoc } = useQuery<{ content: string }>({
    queryKey: ["/api/documents", "privacy"],
    queryFn: () => fetch("/api/documents/privacy").then(r => r.json()),
    enabled: isAuthenticated,
  });
  const { data: consentDoc } = useQuery<{ content: string }>({
    queryKey: ["/api/documents", "consent"],
    queryFn: () => fetch("/api/documents/consent").then(r => r.json()),
    enabled: isAuthenticated,
  });

  const [privacyText, setPrivacyText] = useState("");
  const [consentText, setConsentText] = useState("");

  useEffect(() => { if (privacyDoc?.content !== undefined) setPrivacyText(privacyDoc.content); }, [privacyDoc]);
  useEffect(() => { if (consentDoc?.content !== undefined) setConsentText(consentDoc.content); }, [consentDoc]);

  const saveDoc = useMutation({
    mutationFn: ({ key, content }: { key: string; content: string }) =>
      apiRequest("PUT", `/api/documents/${key}`, { content }),
    onSuccess: (_data, vars) => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents", vars.key] });
      toast({ description: "Документ сохранён" });
    },
  });

  const { data: bookings, isLoading: isLoadingBookings } = useBookings();
  const { data: services } = useServices();
  const { mutate: updateBookingStatus } = useUpdateBookingStatus();

  if (!isAuthenticated) {
    return <AdminLoginScreen onLogin={login} isLoading={authLoading} error={authError} />;
  }

  const handleStatusChange = (id: number, status: "confirmed" | "rejected") => {
    updateBookingStatus({ id, status });
  };

  const getDayBookings = (date: Date) => {
    return bookings?.filter(b => isSameDay(new Date(b.date), date)) || [];
  };

  const renderHeader = () => {
    let dateText = "";
    if (viewType === "day") dateText = format(viewDate, "d MMMM yyyy", { locale: ru });
    else if (viewType === "week") {
      const start = startOfWeek(viewDate, { locale: ru });
      const end = endOfWeek(viewDate, { locale: ru });
      dateText = `${format(start, "d MMMM", { locale: ru })} - ${format(end, "d MMMM yyyy", { locale: ru })}`;
    } else {
      dateText = format(viewDate, "MMMM yyyy", { locale: ru });
    }

    return (
      <div className="flex flex-col gap-4 mb-10 animate-fade-in-up">
        {/* Row 1: arrows + date + today */}
        <div className="flex items-center justify-between gap-2">
          <Button variant="outline" size="icon" className="rounded-xl flex-shrink-0" onClick={() => {
            if (viewType === "day") setViewDate(subDays(viewDate, 1));
            else if (viewType === "week") setViewDate(subWeeks(viewDate, 1));
            else setViewDate(subMonths(viewDate, 1));
          }}>
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <h2 className="text-lg md:text-2xl font-display font-medium text-center capitalize flex-1 px-2 truncate">
            {dateText}
          </h2>

          <div className="flex items-center gap-2 flex-shrink-0">
            <Button variant="ghost" size="sm" onClick={() => setViewDate(new Date())} className="text-primary font-medium tracking-wide hidden sm:inline-flex">Сегодня</Button>
            <Button variant="outline" size="icon" className="rounded-xl" onClick={() => {
              if (viewType === "day") setViewDate(addDays(viewDate, 1));
              else if (viewType === "week") setViewDate(addWeeks(viewDate, 1));
              else setViewDate(addMonths(viewDate, 1));
            }}>
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Row 2: view type tabs + today on mobile */}
        <div className="flex items-center gap-3">
          <Tabs value={viewType} onValueChange={(v) => setViewType(v as ViewType)} className="flex-1">
            <TabsList className="grid w-full grid-cols-3 rounded-2xl p-1 glass-panel border-white/5">
              <TabsTrigger value="day" className="rounded-xl">День</TabsTrigger>
              <TabsTrigger value="week" className="rounded-xl">Неделя</TabsTrigger>
              <TabsTrigger value="month" className="rounded-xl">Месяц</TabsTrigger>
            </TabsList>
          </Tabs>
          <Button variant="ghost" size="sm" onClick={() => setViewDate(new Date())} className="text-primary font-medium tracking-wide sm:hidden flex-shrink-0">Сегодня</Button>
        </div>
      </div>
    );
  };

  const renderDayView = () => {
    const dayBookings = getDayBookings(viewDate);
    return (
      <div className="space-y-6">
        {dayBookings.length > 0 ? (
          dayBookings.map(booking => renderBookingCard(booking))
        ) : (
          <div className="text-center py-20 glass-panel rounded-[3rem] text-muted-foreground font-light text-xl border-white/5 border-dashed border-2">
            На этот день записей нет
          </div>
        )}
      </div>
    );
  };

  const renderWeekView = () => {
    const start = startOfWeek(viewDate, { locale: ru });
    const end = endOfWeek(viewDate, { locale: ru });
    const days = eachDayOfInterval({ start, end });

    return (
      <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
        {days.map(day => {
          const dayBookings = getDayBookings(day);
          const isToday = isSameDay(day, new Date());
          return (
            <div key={day.toString()} className={cn(
              "flex flex-col min-h-[220px] rounded-[2rem] p-6 border transition-all duration-500",
              isToday ? "bg-primary/10 border-primary/40 shadow-2xl shadow-primary/10" : "glass-panel border-white/5"
            )}>
              <div className="text-center mb-6">
                <p className="text-[10px] uppercase tracking-[0.2em] opacity-50 mb-2">{format(day, "eee", { locale: ru })}</p>
                <p className={cn("text-3xl font-display font-medium", isToday ? "text-primary" : dayBookings.length > 0 ? "text-red-400 font-semibold" : "")}>{format(day, "d")}</p>
              </div>
              <div className="space-y-3">
                {dayBookings.map(b => (
                  <div key={b.id} className="text-[10px] p-3 rounded-xl bg-white/5 border border-white/5 truncate hover:border-primary/50 transition-colors">
                    <span className="font-bold mr-2 text-primary">{format(new Date(b.date), "HH:mm")}</span>
                    {b.name}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderMonthView = () => {
    const start = startOfMonth(viewDate);
    const end = endOfMonth(viewDate);
    const days = eachDayOfInterval({ start: startOfWeek(start, { locale: ru }), end: endOfWeek(end, { locale: ru }) });

    return (
      <Card className="glass-panel border-white/5 rounded-[3rem] p-8 overflow-hidden">
        <div className="grid grid-cols-7 gap-2">
          {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map(d => (
            <div key={d} className="text-center text-[10px] uppercase tracking-[0.3em] opacity-40 py-4 font-bold">{d}</div>
          ))}
          {days.map(day => {
            const dayBookings = getDayBookings(day);
            const isCurrentMonth = day.getMonth() === viewDate.getMonth();
            const isToday = isSameDay(day, new Date());
            return (
              <div key={day.toString()} onClick={() => { setViewDate(day); setViewType("day"); }} className={cn(
                "h-28 p-2 border border-white/5 flex flex-col transition-all rounded-2xl hover:bg-white/10 hover:border-primary/30 cursor-pointer active:scale-95",
                !isCurrentMonth && "opacity-10",
                isToday ? "bg-primary/20 border-primary/30" : "bg-white/5",
                dayBookings.length > 0 && "hover:border-red-400/40"
              )}>
                <span className={cn("text-sm mb-2 ml-1", isToday ? "text-primary font-bold" : dayBookings.length > 0 ? "text-red-400 font-semibold" : "")}>{format(day, "d")}</span>
                <div className="flex flex-wrap gap-1 mt-auto">
                  {dayBookings.map(b => (
                    <div key={b.id} className={cn(
                      "w-2 h-2 rounded-full",
                      b.status === "confirmed" ? "bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" : 
                      b.status === "rejected" ? "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" : 
                      "bg-primary shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                    )} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    );
  };

  const renderBookingCard = (booking: any) => {
    const service = services?.find(s => s.id === booking.serviceId);
    return (
      <Card key={booking.id} className="glass-panel border-white/5 rounded-[2.5rem] overflow-hidden hover:border-primary/40 transition-all duration-500 shadow-xl group">
        <div className="p-8 md:p-12 flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
          <div className="flex flex-col gap-5 flex-grow">
            <div className="flex items-center gap-4">
              <Badge className={cn(
                "rounded-full px-4 py-1 text-[10px] uppercase tracking-[0.2em] font-bold",
                booking.status === "confirmed" ? "bg-green-500/20 text-green-500 border-green-500/30" : 
                booking.status === "rejected" ? "bg-red-500/20 text-red-500 border-red-500/30" : 
                booking.status === "completed" ? "bg-blue-500/20 text-blue-500 border-blue-500/30" :
                booking.status === "cancelled" ? "bg-gray-500/20 text-gray-500 border-gray-500/30" :
                "bg-primary/20 text-primary border-primary/30"
              )}>
                {booking.status === "confirmed" ? "Подтверждено" : 
                 booking.status === "rejected" ? "Отклонено" : 
                 booking.status === "completed" ? "Выполнено" :
                 booking.status === "cancelled" ? "Отменено" :
                 "Ожидает"}
              </Badge>
              <span className="text-muted-foreground text-sm font-light flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-primary" /> {format(new Date(booking.date), "PPP p", { locale: ru })}
              </span>
            </div>
            <h3 className="text-3xl font-display font-semibold group-hover:text-primary transition-colors">{booking.name}</h3>
            <div className="flex flex-wrap gap-6 text-sm font-light text-muted-foreground">
              <span className="flex items-center gap-2 border-r border-white/10 pr-6 font-medium text-foreground"><Clock className="w-4 h-4 text-primary" /> {booking.phone}</span>
              {booking.sessionType === "online" ? (
                <span className="flex items-center gap-2 text-primary/80"><Globe className="w-4 h-4" /> Онлайн сессия</span>
              ) : (
                <span className="flex items-center gap-2 text-orange-400/80"><MapPin className="w-4 h-4" /> В кабинете</span>
              )}
            </div>
            <div className="text-foreground/80 bg-white/5 p-6 rounded-2xl border border-white/5 text-lg font-light leading-relaxed italic relative">
              <span className="absolute -top-3 left-4 bg-background px-2 text-[10px] uppercase tracking-widest text-primary font-bold">Услуга и запрос</span>
              «{service?.name}» {booking.message ? `— ${booking.message}` : ""}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-4 w-full md:w-auto">
            {booking.status === "pending" && (
              <>
                <Button 
                  size="lg"
                  className="rounded-2xl flex-1 bg-green-500/20 text-green-500 hover:bg-green-500 hover:text-white border-green-500/30 h-14"
                  onClick={() => handleStatusChange(booking.id, "confirmed")}
                >
                  <Check className="w-5 h-5 mr-3" /> Подтвердить
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="rounded-2xl flex-1 border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white h-14"
                  onClick={() => handleStatusChange(booking.id, "rejected")}
                >
                  <X className="w-5 h-5 mr-3" /> Отклонить
                </Button>
              </>
            )}
            {booking.status === "confirmed" && (
              <Button 
                size="lg"
                className="rounded-2xl bg-blue-500/20 text-blue-500 hover:bg-blue-500 hover:text-white border-blue-500/30 h-14"
                onClick={() => handleStatusChange(booking.id, "completed")}
              >
                <Check className="w-5 h-5 mr-3" /> Завершить
              </Button>
            )}
            {(booking.status !== "pending" && booking.status !== "confirmed") && (
              <div className="text-center text-muted-foreground opacity-30 italic p-4 border border-dashed border-white/10 rounded-2xl">
                Архивная запись
              </div>
            )}
          </div>
        </div>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-background pt-24 pb-32">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <Button variant="ghost" onClick={() => window.history.back()} className="-ml-2 rounded-xl hover:bg-primary/10 text-foreground/60 hover:text-primary">
              <ChevronLeft className="mr-1 w-4 h-4" /> Назад
            </Button>
            <Button
              variant="ghost"
              onClick={logout}
              data-testid="button-admin-logout"
              className="rounded-xl hover:bg-red-500/10 text-foreground/50 hover:text-red-400 transition-all"
            >
              <LogOut className="w-4 h-4 mr-2" /> Выйти
            </Button>
          </div>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="mb-16 animate-fade-in-up flex flex-col md:flex-row justify-between items-end gap-6">
              <div>
                <h1 className="text-5xl lg:text-6xl font-display font-semibold mb-4 tracking-tight">Личный кабинет</h1>
                <p className="text-xl text-muted-foreground font-light tracking-wide italic">Ваш профессиональный пульт управления практикой</p>
              </div>
              
              <TabsList className="grid w-full md:w-auto grid-cols-5 rounded-2xl p-1 glass-panel border-white/5 h-14">
                <TabsTrigger value="bookings" className="rounded-xl flex items-center gap-2"><CalendarCheck className="w-4 h-4" /> Календарь</TabsTrigger>
                <TabsTrigger value="schedule" className="rounded-xl flex items-center gap-2"><Clock className="w-4 h-4" /> Расписание</TabsTrigger>
                <TabsTrigger value="services" className="rounded-xl flex items-center gap-2"><Briefcase className="w-4 h-4" /> Услуги</TabsTrigger>
                <TabsTrigger value="blog" className="rounded-xl flex items-center gap-2"><FileText className="w-4 h-4" /> Блог</TabsTrigger>
                <TabsTrigger value="documents" className="rounded-xl flex items-center gap-2"><ShieldCheck className="w-4 h-4" /> Документы</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="bookings" className="mt-0 outline-none">
              {renderHeader()}
              {isLoadingBookings ? (
                <div className="flex justify-center items-center py-32">
                  <Loader2 className="w-16 h-16 animate-spin text-primary opacity-50" />
                </div>
              ) : (
                <div className="animate-fade-in-up stagger-1">
                  {viewType === "day" && renderDayView()}
                  {viewType === "week" && renderWeekView()}
                  {viewType === "month" && renderMonthView()}
                </div>
              )}
            </TabsContent>

            <TabsContent value="schedule" className="mt-0 outline-none">
              <div className="animate-fade-in-up">
                <ScheduleManager />
              </div>
            </TabsContent>

            <TabsContent value="services" className="mt-0 outline-none">
              <div className="animate-fade-in-up">
                <ServicesManager />
              </div>
            </TabsContent>

            <TabsContent value="blog" className="mt-0 outline-none">
              <div className="animate-fade-in-up">
                <BlogManager />
              </div>
            </TabsContent>

            <TabsContent value="documents" className="mt-0 outline-none">
              <div className="animate-fade-in-up space-y-8">
                {[
                  { key: "privacy", label: "Политика конфиденциальности", value: privacyText, set: setPrivacyText, href: "/privacy" },
                  { key: "consent", label: "Согласие на обработку персональных данных", value: consentText, set: setConsentText, href: "/consent" },
                ].map(({ key, label, value, set, href }) => (
                  <Card key={key} className="glass-panel border-white/10 rounded-[2rem] p-8">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-display font-semibold text-lg">{label}</h3>
                        <a href={href} target="_blank" rel="noopener noreferrer" className="text-xs text-primary/70 hover:text-primary transition-colors mt-1 block">
                          Просмотреть на сайте →
                        </a>
                      </div>
                      <Button
                        size="sm"
                        className="rounded-xl gap-2"
                        disabled={saveDoc.isPending}
                        data-testid={`button-save-${key}`}
                        onClick={() => saveDoc.mutate({ key, content: value })}
                      >
                        {saveDoc.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Сохранить
                      </Button>
                    </div>
                    <textarea
                      value={value}
                      onChange={(e) => set(e.target.value)}
                      placeholder={`Вставьте текст документа «${label}»...`}
                      data-testid={`textarea-${key}`}
                      rows={16}
                      className="w-full rounded-2xl bg-white/5 border border-white/10 px-5 py-4 text-sm font-light focus:outline-none focus:border-primary/50 transition-all resize-y placeholder:text-muted-foreground/40"
                    />
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
