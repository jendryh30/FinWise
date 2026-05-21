import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const sprintId = searchParams.get("sprintId");
    const status = searchParams.get("status");

    const tasks = await prisma.task.findMany({
      where: {
        projectId: id,
        ...(sprintId && { sprintId }),
        ...(status && { status }),
      },
      include: { sprint: true },
      orderBy: [{ order: "asc" }, { createdAt: "asc" }],
    });

    return NextResponse.json(tasks);
  } catch (error) {
    console.error("GET /api/projects/[id]/tasks error:", error);
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const {
      title,
      description,
      status,
      priority,
      storyPoints,
      assignee,
      dueDate,
      labels,
      sprintId,
    } = body;

    if (!title) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    // get max order in the status column
    const maxOrderTask = await prisma.task.findFirst({
      where: { projectId: id, status: status || "BACKLOG" },
      orderBy: { order: "desc" },
    });

    const task = await prisma.task.create({
      data: {
        title,
        description,
        status: status || "BACKLOG",
        priority: priority || "MEDIUM",
        storyPoints: storyPoints ? parseInt(storyPoints) : null,
        assignee,
        dueDate: dueDate ? new Date(dueDate) : null,
        labels,
        order: (maxOrderTask?.order ?? -1) + 1,
        projectId: id,
        sprintId: sprintId || null,
      },
      include: { sprint: true },
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.error("POST /api/projects/[id]/tasks error:", error);
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}
