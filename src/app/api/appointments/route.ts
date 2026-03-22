import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { appointmentSchema } from "@/lib/validations";
import { hasConflict } from "@/lib/scheduling";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const isStaff =
      session.user.role === "STAFF" || session.user.role === "ADMIN";

    const appointments = await prisma.appointment.findMany({
      where: {
        deletedAt: null,
        ...(isStaff
          ? {
              OR: [
                { userId: session.user.id },
                { staffId: session.user.id },
              ],
            }
          : { userId: session.user.id }),
      },
      include: {
        staff: { select: { name: true, email: true } },
        user: { select: { name: true, email: true } },
      },
      orderBy: { startTime: "desc" },
    });

    return NextResponse.json({ appointments });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = appointmentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 422 }
      );
    }

    const { staffId, title, description, startTime, endTime } = parsed.data;

    // Verify staff exists
    const staff = await prisma.user.findUnique({
      where: { id: staffId },
    });
    if (!staff || (staff.role !== "STAFF" && staff.role !== "ADMIN")) {
      return NextResponse.json(
        { error: "Invalid staff member" },
        { status: 400 }
      );
    }

    // Check for conflicts
    const existingAppointments = await prisma.appointment.findMany({
      where: {
        staffId,
        status: { not: "CANCELLED" },
        deletedAt: null,
      },
      select: { startTime: true, endTime: true, bufferMins: true },
    });

    const proposedSlot = {
      startTime: new Date(startTime),
      endTime: new Date(endTime),
    };

    if (hasConflict(proposedSlot, existingAppointments, 15)) {
      return NextResponse.json(
        { error: "This time slot is no longer available" },
        { status: 409 }
      );
    }

    const appointment = await prisma.appointment.create({
      data: {
        userId: session.user.id,
        staffId,
        title,
        description,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
      },
      include: {
        staff: { select: { name: true, email: true } },
        user: { select: { name: true, email: true } },
      },
    });

    return NextResponse.json({ appointment }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
