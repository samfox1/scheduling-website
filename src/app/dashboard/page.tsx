"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import Link from "next/link";

interface Appointment {
  id: string;
  title: string;
  description: string | null;
  startTime: string;
  endTime: string;
  status: string;
  staff: { name: string | null; email: string };
  user: { name: string | null; email: string };
}

const statusVariant: Record<string, "default" | "success" | "warning" | "destructive"> = {
  PENDING: "warning",
  CONFIRMED: "success",
  CANCELLED: "destructive",
  COMPLETED: "default",
};

export default function DashboardPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;

    fetch("/api/appointments")
      .then((res) => res.json())
      .then((data) => {
        setAppointments(data.appointments || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [status]);

  async function cancelAppointment(id: string) {
    const res = await fetch(`/api/appointments/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "CANCELLED" }),
    });

    if (res.ok) {
      setAppointments((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: "CANCELLED" } : a))
      );
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  if (!session) return null;

  const upcoming = appointments.filter(
    (a) => new Date(a.startTime) >= new Date() && a.status !== "CANCELLED"
  );
  const past = appointments.filter(
    (a) => new Date(a.startTime) < new Date() || a.status === "CANCELLED"
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="mt-1 text-gray-600 dark:text-gray-300">
            Welcome back, {session.user.name || session.user.email}
          </p>
        </div>
        <Link href="/book">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Book New
          </Button>
        </Link>
      </div>

      {/* Stats cards */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
              <Calendar className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{upcoming.length}</p>
              <p className="text-sm text-gray-500">Upcoming</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-green-50 dark:bg-green-950">
              <Clock className="h-6 w-6 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {appointments.filter((a) => a.status === "COMPLETED").length}
              </p>
              <p className="text-sm text-gray-500">Completed</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 pt-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-yellow-50 dark:bg-yellow-950">
              <Calendar className="h-6 w-6 text-yellow-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{appointments.length}</p>
              <p className="text-sm text-gray-500">Total</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming appointments */}
      <div className="mb-8">
        <h2 className="mb-4 text-xl font-semibold">Upcoming Appointments</h2>
        {upcoming.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Calendar className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-4 text-gray-500">No upcoming appointments</p>
              <Link href="/book" className="mt-4 inline-block">
                <Button variant="outline" size="sm">
                  Book one now
                </Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {upcoming.map((appt) => (
              <Card key={appt.id}>
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-blue-50 dark:bg-blue-950">
                      <span className="text-xs font-medium text-blue-600">
                        {format(new Date(appt.startTime), "MMM")}
                      </span>
                      <span className="text-lg font-bold text-blue-600">
                        {format(new Date(appt.startTime), "d")}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{appt.title}</p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(appt.startTime), "h:mm a")} -{" "}
                        {format(new Date(appt.endTime), "h:mm a")}
                      </p>
                      <p className="text-xs text-gray-400">
                        with {appt.staff.name || appt.staff.email}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={statusVariant[appt.status]}>
                      {appt.status}
                    </Badge>
                    {appt.status !== "CANCELLED" && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => cancelAppointment(appt.id)}
                        title="Cancel appointment"
                      >
                        <Trash2 className="h-4 w-4 text-red-500" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Past appointments */}
      {past.length > 0 && (
        <div>
          <h2 className="mb-4 text-xl font-semibold">Past & Cancelled</h2>
          <div className="space-y-3">
            {past.map((appt) => (
              <Card key={appt.id} className="opacity-60">
                <CardContent className="flex items-center justify-between py-4">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 flex-col items-center justify-center rounded-lg bg-gray-50 dark:bg-gray-800">
                      <span className="text-xs font-medium text-gray-500">
                        {format(new Date(appt.startTime), "MMM")}
                      </span>
                      <span className="text-lg font-bold text-gray-500">
                        {format(new Date(appt.startTime), "d")}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium">{appt.title}</p>
                      <p className="text-sm text-gray-500">
                        {format(new Date(appt.startTime), "h:mm a")} -{" "}
                        {format(new Date(appt.endTime), "h:mm a")}
                      </p>
                    </div>
                  </div>
                  <Badge variant={statusVariant[appt.status]}>
                    {appt.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
