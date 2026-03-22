import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const appointment = await prisma.appointment.findUnique({
      where: { id: params.id },
    });

    if (!appointment) {
      return NextResponse.json(
        { error: "Appointment not found" },
        { status: 404 }
      );
    }

    // Only the appointment owner, the staff, or an admin can modify
    const isOwner = appointment.userId === session.user.id;
    const isStaff = appointment.staffId === session.user.id;
    const isAdmin = session.user.role === "ADMIN";

    if (!isOwner && !isStaff && !isAdmin) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await req.json();
    const { status } = body;

    if (!["CONFIRMED", "CANCELLED", "COMPLETED"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 422 }
      );
    }

    // Only staff/admin can confirm or complete
    if (
      (status === "CONFIRMED" || status === "COMPLETED") &&
      !isStaff &&
      !isAdmin
    ) {
      return NextResponse.json(
        { error: "Only staff can confirm or complete appointments" },
        { status: 403 }
      );
    }

    const updated = await prisma.appointment.update({
      where: { id: params.id },
      data: { status },
    });

    return NextResponse.json({ appointment: updated });
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
