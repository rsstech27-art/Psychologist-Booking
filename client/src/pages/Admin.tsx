import { useBookings, useUpdateBookingStatus } from "@/hooks/use-bookings";
import { useServices } from "@/hooks/use-services";
import { useQuery } from "@tanstack/react-query";
import { format, startOfWeek, endOfWeek, startOfMonth, endOfMonth, eachDayOfInterval, isSameDay, addDays, subDays, addMonths, subMonths, addWeeks, subWeeks } from "date-fns";
import { ru } from "date-fns/locale";
import { Check, X, Loader2, Calendar as CalendarIcon, ChevronLeft, ChevronRight, MapPin, Globe, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { cn } from "@/lib/utils";

type ViewType = "day" | "week" | "month";

export default function Admin() {
  const [viewDate, setViewDate] = useState(new Date());
  const [viewType, setViewType] = useState<ViewType>("week");
  
  const { data: bookings, isLoading: isLoadingBookings } = useBookings();
  const { data: services } = useServices();
  const { mutate: updateBookingStatus } = useUpdateBookingStatus();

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
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" className="rounded-xl" onClick={() => {
            if (viewType === "day") setViewDate(subDays(viewDate, 1));
            else if (viewType === "week") setViewDate(subWeeks(viewDate, 1));
            else setViewDate(subMonths(viewDate, 1));
          }}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <h2 className="text-2xl font-display font-medium min-w-[200px] text-center capitalize">
            {dateText}
          </h2>
          <Button variant="outline" size="icon" className="rounded-xl" onClick={() => {
            if (viewType === "day") setViewDate(addDays(viewDate, 1));
            else if (viewType === "week") setViewDate(addWeeks(viewDate, 1));
            else setViewDate(addMonths(viewDate, 1));
          }}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button variant="ghost" onClick={() => setViewDate(new Date())} className="text-primary">Сегодня</Button>
        </div>

        <Tabs value={viewType} onValueChange={(v) => setViewType(v as ViewType)} className="w-full md:w-auto">
          <TabsList className="grid w-full grid-cols-3 rounded-2xl p-1 glass-panel">
            <TabsTrigger value="day" className="rounded-xl">День</TabsTrigger>
            <TabsTrigger value="week" className="rounded-xl">Неделя</TabsTrigger>
            <TabsTrigger value="month" className="rounded-xl">Месяц</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
    );
  };

  const renderDayView = () => {
    const dayBookings = getDayBookings(viewDate);
    return (
      <div className="space-y-4">
        {dayBookings.length > 0 ? (
          dayBookings.map(booking => renderBookingCard(booking))
        ) : (
          <div className="text-center py-20 glass-panel rounded-[2rem] text-muted-foreground font-light">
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
              "flex flex-col min-h-[200px] rounded-3xl p-4 border transition-all",
              isToday ? "bg-primary/5 border-primary/30" : "glass-panel border-white/5"
            )}>
              <div className="text-center mb-4">
                <p className="text-xs uppercase tracking-widest opacity-50 mb-1">{format(day, "eee", { locale: ru })}</p>
                <p className={cn("text-xl font-display font-bold", isToday && "text-primary")}>{format(day, "d")}</p>
              </div>
              <div className="space-y-2">
                {dayBookings.map(b => (
                  <div key={b.id} className="text-[10px] p-2 rounded-xl bg-white/5 border border-white/5 truncate">
                    <span className="font-bold mr-1">{format(new Date(b.date), "HH:mm")}</span>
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
      <div className="grid grid-cols-7 gap-1">
        {["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"].map(d => (
          <div key={d} className="text-center text-[10px] uppercase tracking-widest opacity-50 py-2">{d}</div>
        ))}
        {days.map(day => {
          const dayBookings = getDayBookings(day);
          const isCurrentMonth = day.getMonth() === viewDate.getMonth();
          const isToday = isSameDay(day, new Date());
          return (
            <div key={day.toString()} className={cn(
              "h-24 p-1 border border-white/5 flex flex-col",
              !isCurrentMonth && "opacity-20",
              isToday ? "bg-primary/10" : "bg-white/5"
            )}>
              <span className="text-[10px] ml-1">{format(day, "d")}</span>
              <div className="flex flex-wrap gap-0.5 mt-1">
                {dayBookings.map(b => (
                  <div key={b.id} className={cn(
                    "w-1.5 h-1.5 rounded-full",
                    b.status === "confirmed" ? "bg-green-500" : b.status === "rejected" ? "bg-red-500" : "bg-primary"
                  )} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  const renderBookingCard = (booking: any) => {
    const service = services?.find(s => s.id === booking.serviceId);
    return (
      <Card key={booking.id} className="glass-panel border-white/10 rounded-3xl overflow-hidden hover:border-primary/30 transition-all duration-300">
        <div className="p-6 md:p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex flex-col gap-3">
            <div className="flex items-center gap-3">
              <Badge className={cn(
                "rounded-full px-3 py-0.5 text-[10px] uppercase tracking-wider font-bold",
                booking.status === "confirmed" ? "bg-green-500/20 text-green-500" : 
                booking.status === "rejected" ? "bg-red-500/20 text-red-500" : 
                "bg-primary/20 text-primary"
              )}>
                {booking.status === "confirmed" ? "Подтверждено" : 
                 booking.status === "rejected" ? "Отклонено" : "Ожидает"}
              </Badge>
              <span className="text-muted-foreground text-sm font-light flex items-center gap-1">
                <CalendarIcon className="w-3 h-3" /> {format(new Date(booking.date), "PPP p", { locale: ru })}
              </span>
            </div>
            <h3 className="text-2xl font-display font-semibold">{booking.name}</h3>
            <div className="flex flex-wrap gap-4 text-sm font-light text-muted-foreground">
              <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" /> {booking.email}</span>
              <span className="flex items-center gap-1.5 font-medium text-foreground"><Clock className="w-3.5 h-3.5" /> {booking.phone}</span>
              {booking.sessionType === "online" ? (
                <span className="flex items-center gap-1.5 text-primary"><Globe className="w-3.5 h-3.5" /> Онлайн</span>
              ) : (
                <span className="flex items-center gap-1.5 text-orange-400"><MapPin className="w-3.5 h-3.5" /> Офлайн</span>
              )}
            </div>
            <p className="text-foreground/80 bg-white/5 p-3 rounded-xl border border-white/5 text-sm italic">
              «{service?.name}» {booking.message ? `— ${booking.message}` : ""}
            </p>
          </div>

          <div className="flex gap-3 w-full md:w-auto">
            {booking.status === "pending" && (
              <>
                <Button 
                  size="lg"
                  className="rounded-2xl flex-1 md:flex-none bg-green-500/20 text-green-500 hover:bg-green-500 hover:text-white border-green-500/30"
                  onClick={() => handleStatusChange(booking.id, "confirmed")}
                >
                  <Check className="w-5 h-5 mr-2" /> Подтвердить
                </Button>
                <Button 
                  size="lg"
                  variant="outline"
                  className="rounded-2xl flex-1 md:flex-none border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white"
                  onClick={() => handleStatusChange(booking.id, "rejected")}
                >
                  <X className="w-5 h-5 mr-2" /> Отклонить
                </Button>
              </>
            )}
            {booking.status !== "pending" && (
              <Button 
                variant="ghost" 
                className="text-muted-foreground opacity-50 pointer-events-none"
              >
                Обработано
              </Button>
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
          <div className="mb-16">
            <h1 className="text-5xl font-display font-semibold mb-4">Панель управления</h1>
            <p className="text-xl text-muted-foreground font-light">Управление расписанием и заявками на консультации</p>
          </div>

          {renderHeader()}

          {isLoadingBookings ? (
            <div className="flex justify-center items-center py-20">
              <Loader2 className="w-12 h-12 animate-spin text-primary" />
            </div>
          ) : (
            <>
              {viewType === "day" && renderDayView()}
              {viewType === "week" && renderWeekView()}
              {viewType === "month" && renderMonthView()}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
