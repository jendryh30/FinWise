import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const sprints = await prisma.sprint.findMany({
      where: { projectId: id },
      include: { tasks: true },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(sprints);
  } catch (error) {
    console.error("GET /api/projects/[id]/sprints error:", error);
    return NextResponse.json({ error: "Failed to fetch sprints" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { name, goal, startDate, endDate, status } = body;

    if (!name) {
      return NextResponse.json({ error: "Sprint name is required" }, { status: 400 });
    }

    // If starting a new active sprint, complete or deactivate others
    if (status === "ACTIVE") {
      await prisma.sprint.updateMany({
        where: { projectId: id, status: "ACTIVE" },
        data: { status: "COMPLETED" },
      });
    }

    const sprint = await prisma.sprint.create({
      data: {
        name,
        goal,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        status: status || "PLANNING",
        projectId: id,
      },
    });

    return NextResponse.json(sprint, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects/[id]/sprints error:", error);
    return NextResponse.json({ error: "Failed to create sprint" }, { status: 500 });
  }
}
