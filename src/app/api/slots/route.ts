import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { generateSlots } from "@/lib/scheduling";
import { startOfDay, endOfDay, parseISO } from "date-fns";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const staffId = searchParams.get("staffId");
    const dateStr = searchParams.get("date");

    if (!staffId || !dateStr) {
      return NextResponse.json(
        { error: "staffId and date are required" },
        { status: 400 }
      );
    }

    const date = parseISO(dateStr);

    // Get staff availability
    const availability = await prisma.availability.findMany({
      where: { userId: staffId, isActive: true },
    });

    // Get existing appointments for the day
    const existing = await prisma.appointment.findMany({
      where: {
        staffId,
        status: { not: "CANCELLED" },
        deletedAt: null,
        startTime: { gte: startOfDay(date) },
        endTime: { lte: endOfDay(date) },
      },
      select: { startTime: true, endTime: true, bufferMins: true },
    });

    const slots = generateSlots(
      date,
      availability.map((a) => ({
        dayOfWeek: a.dayOfWeek,
        startTime: a.startTime,
        endTime: a.endTime,
      })),
      existing,
      30,
      15
    );

    // Filter out past slots
    const now = new Date();
    const futureSlots = slots.filter((s) => s.startTime > now);

    return NextResponse.json({
      slots: futureSlots.map((s) => ({
        startTime: s.startTime.toISOString(),
        endTime: s.endTime.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
