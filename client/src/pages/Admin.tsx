import { useState } from "react";
import { useBookings, useUpdateBookingStatus } from "@/hooks/use-bookings";
import { useServices } from "@/hooks/use-services";
import { format } from "date-fns";
import { Loader2, Check, X, Clock, Calendar as CalendarIcon, User, Mail, Phone, MessageSquare } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function Admin() {
  const { data: bookings, isLoading: isLoadingBookings } = useBookings();
  const { data: services, isLoading: isLoadingServices } = useServices();
  const { mutate: updateStatus, isPending: isUpdating } = useUpdateBookingStatus();

  const [filter, setFilter] = useState<"all" | "pending" | "confirmed" | "rejected">("pending");

  const isLoading = isLoadingBookings || isLoadingServices;

  const handleUpdateStatus = (id: number, status: "confirmed" | "rejected") => {
    updateStatus({ id, status });
  };

  const getServiceName = (serviceId: number) => {
    return services?.find(s => s.id === serviceId)?.name || "Unknown Service";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="outline" className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100 border-yellow-200">Pending</Badge>;
      case "confirmed":
        return <Badge variant="outline" className="bg-green-100 text-green-800 hover:bg-green-100 border-green-200">Confirmed</Badge>;
      case "rejected":
        return <Badge variant="outline" className="bg-red-100 text-red-800 hover:bg-red-100 border-red-200">Rejected</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const filteredBookings = bookings?.filter(b => filter === "all" || b.status === filter).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  return (
    <div className="min-h-screen bg-background pt-12 pb-24">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-6 animate-fade-in-up">
          <div>
            <h1 className="text-3xl font-display font-semibold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">Manage your consultation requests.</p>
          </div>
          
          <div className="flex bg-white rounded-xl p-1 border border-border/50 shadow-sm">
            {(["pending", "all", "confirmed", "rejected"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm font-medium transition-all capitalize",
                  filter === f 
                    ? "bg-primary text-white shadow-sm" 
                    : "text-muted-foreground hover:text-foreground hover:bg-background/50"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-32">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : !filteredBookings?.length ? (
          <Card className="py-20 text-center rounded-3xl border-dashed border-2 bg-white/50 shadow-none">
            <CardContent>
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <CalendarIcon className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-xl font-medium mb-2">No bookings found</h3>
              <p className="text-muted-foreground">There are no {filter !== "all" ? filter : ""} requests at the moment.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6">
            {filteredBookings.map((booking, index) => (
              <Card 
                key={booking.id} 
                className="overflow-hidden rounded-2xl border-border/50 shadow-md hover:shadow-lg transition-shadow bg-white animate-fade-in-up"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <div className="flex flex-col lg:flex-row">
                  {/* Left Column: Date & Status */}
                  <div className="bg-primary/5 p-6 lg:w-64 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-border/50">
                    <div>
                      <div className="text-sm font-medium text-primary mb-1">Requested Date</div>
                      <div className="text-2xl font-display font-semibold mb-4">
                        {format(new Date(booking.date), "MMM d, yyyy")}
                      </div>
                      {getStatusBadge(booking.status)}
                    </div>
                    
                    <div className="mt-6 lg:mt-0">
                      <div className="text-xs text-muted-foreground flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        ID: #{booking.id.toString().padStart(4, '0')}
                      </div>
                    </div>
                  </div>

                  {/* Middle Column: Details */}
                  <div className="p-6 flex-grow grid sm:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Client</div>
                        <div className="font-medium text-foreground">{booking.name}</div>
                      </div>
                      <div>
                        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" /> Contact</div>
                        <div className="text-sm">
                          <div>{booking.email}</div>
                          <div className="text-muted-foreground mt-0.5">{booking.phone}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div>
                        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><CalendarIcon className="w-3.5 h-3.5" /> Service</div>
                        <div className="font-medium text-foreground">{getServiceName(booking.serviceId)}</div>
                      </div>
                      {booking.message && (
                        <div>
                          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5"><MessageSquare className="w-3.5 h-3.5" /> Note</div>
                          <p className="text-sm text-muted-foreground bg-background rounded-lg p-3 border border-border/50 italic">
                            "{booking.message}"
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  {booking.status === "pending" && (
                    <div className="p-6 lg:w-48 bg-secondary/20 flex flex-row lg:flex-col gap-3 justify-center items-center border-t lg:border-t-0 lg:border-l border-border/50">
                      <Button 
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm"
                        disabled={isUpdating}
                        onClick={() => handleUpdateStatus(booking.id, "confirmed")}
                      >
                        <Check className="w-4 h-4 mr-2" /> Accept
                      </Button>
                      <Button 
                        variant="outline"
                        className="w-full text-destructive border-destructive/20 hover:bg-destructive/10 rounded-xl"
                        disabled={isUpdating}
                        onClick={() => handleUpdateStatus(booking.id, "rejected")}
                      >
                        <X className="w-4 h-4 mr-2" /> Decline
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
