"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Calendar, Clock, User, ChevronLeft, ChevronRight } from "lucide-react";
import {
  format,
  addDays,
  startOfDay,
  isSameDay,
  getDay,
} from "date-fns";

interface StaffMember {
  id: string;
  name: string | null;
  email: string;
}

interface TimeSlot {
  startTime: string;
  endTime: string;
}

export default function BookPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [selectedStaff, setSelectedStaff] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [weekStart, setWeekStart] = useState(startOfDay(new Date()));

  // Fetch staff members
  useEffect(() => {
    fetch("/api/staff")
      .then((res) => res.json())
      .then((data) => setStaff(data.staff || []))
      .catch(() => setStaff([]));
  }, []);

  // Fetch slots when staff and date are selected
  useEffect(() => {
    if (!selectedStaff || !selectedDate) {
      setSlots([]);
      return;
    }

    const dateStr = format(selectedDate, "yyyy-MM-dd");
    fetch(`/api/slots?staffId=${selectedStaff}&date=${dateStr}`)
      .then((res) => res.json())
      .then((data) => setSlots(data.slots || []))
      .catch(() => setSlots([]));
  }, [selectedStaff, selectedDate]);

  async function handleBook() {
    if (!session) {
      router.push("/login");
      return;
    }
    if (!selectedSlot || !title) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          staffId: selectedStaff,
          title,
          description,
          startTime: selectedSlot.startTime,
          endTime: selectedSlot.endTime,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Failed to book appointment");
        setLoading(false);
        return;
      }

      setSuccess(true);
      setLoading(false);
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i + 1));

  if (success) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 dark:bg-green-950">
            <Calendar className="h-8 w-8 text-green-600" />
          </div>
        </div>
        <h1 className="text-3xl font-bold">Appointment Booked!</h1>
        <p className="mt-4 text-gray-600 dark:text-gray-300">
          Your appointment has been confirmed. You&apos;ll receive a confirmation
          email shortly.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Button onClick={() => router.push("/dashboard")}>
            View Dashboard
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setSuccess(false);
              setSelectedSlot(null);
              setTitle("");
              setDescription("");
            }}
          >
            Book Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">Book an Appointment</h1>
        <p className="mt-2 text-gray-600 dark:text-gray-300">
          Select a staff member, pick a date, and choose your time.
        </p>
      </div>

      <div className="space-y-8">
        {/* Step 1: Select Staff */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <User className="h-5 w-5 text-blue-600" />
              1. Choose a Staff Member
            </CardTitle>
          </CardHeader>
          <CardContent>
            {staff.length === 0 ? (
              <p className="text-sm text-gray-500">
                No staff members available. Check back later.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {staff.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => {
                      setSelectedStaff(s.id);
                      setSelectedSlot(null);
                    }}
                    className={`rounded-lg border p-4 text-left transition-colors ${
                      selectedStaff === s.id
                        ? "border-blue-600 bg-blue-50 dark:bg-blue-950"
                        : "border-gray-200 hover:border-gray-300 dark:border-gray-700"
                    }`}
                  >
                    <p className="font-medium">{s.name || "Staff Member"}</p>
                    <p className="text-sm text-gray-500">{s.email}</p>
                  </button>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Step 2: Select Date */}
        {selectedStaff && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
                2. Pick a Date
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setWeekStart(addDays(weekStart, -7))}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium">
                  {format(days[0], "MMM d")} - {format(days[6], "MMM d, yyyy")}
                </span>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setWeekStart(addDays(weekStart, 7))}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {days.map((day) => {
                  const isWeekend = getDay(day) === 0 || getDay(day) === 6;
                  return (
                    <button
                      key={day.toISOString()}
                      onClick={() => {
                        setSelectedDate(day);
                        setSelectedSlot(null);
                      }}
                      disabled={isWeekend}
                      className={`flex flex-col items-center rounded-lg p-3 text-sm transition-colors ${
                        selectedDate && isSameDay(selectedDate, day)
                          ? "bg-blue-600 text-white"
                          : isWeekend
                            ? "text-gray-300 dark:text-gray-600"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800"
                      }`}
                    >
                      <span className="text-xs">
                        {format(day, "EEE")}
                      </span>
                      <span className="mt-1 font-medium">
                        {format(day, "d")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: Select Time */}
        {selectedDate && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-blue-600" />
                3. Choose a Time
              </CardTitle>
              <CardDescription>
                {format(selectedDate, "EEEE, MMMM d, yyyy")}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {slots.length === 0 ? (
                <p className="text-sm text-gray-500">
                  No available slots for this date. Try another day.
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {slots.map((slot) => {
                    const start = new Date(slot.startTime);
                    return (
                      <button
                        key={slot.startTime}
                        onClick={() => setSelectedSlot(slot)}
                        className={`rounded-lg border p-2 text-sm transition-colors ${
                          selectedSlot?.startTime === slot.startTime
                            ? "border-blue-600 bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                            : "border-gray-200 hover:border-blue-300 dark:border-gray-700"
                        }`}
                      >
                        {format(start, "h:mm a")}
                      </button>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Step 4: Details & Confirm */}
        {selectedSlot && (
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">4. Appointment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-400">
                  {error}
                </div>
              )}
              <div className="space-y-2">
                <label htmlFor="title" className="text-sm font-medium">
                  Title *
                </label>
                <Input
                  id="title"
                  placeholder="e.g. Consultation, Check-up"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-medium">
                  Notes (optional)
                </label>
                <textarea
                  id="description"
                  placeholder="Any additional details..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="flex w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
                />
              </div>
              <div className="rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                <h4 className="text-sm font-medium">Summary</h4>
                <div className="mt-2 space-y-1 text-sm text-gray-600 dark:text-gray-300">
                  <p>
                    Date: {format(new Date(selectedSlot.startTime), "EEEE, MMMM d, yyyy")}
                  </p>
                  <p>
                    Time: {format(new Date(selectedSlot.startTime), "h:mm a")} -{" "}
                    {format(new Date(selectedSlot.endTime), "h:mm a")}
                  </p>
                  <p>
                    Staff:{" "}
                    {staff.find((s) => s.id === selectedStaff)?.name || "Staff Member"}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleBook}
                className="w-full"
                size="lg"
                disabled={!title || loading}
              >
                {loading ? "Booking..." : session ? "Confirm Booking" : "Sign in to Book"}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
