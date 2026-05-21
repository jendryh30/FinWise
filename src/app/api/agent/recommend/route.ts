import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import Anthropic from "@anthropic-ai/sdk";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId } = body;

    if (!projectId) {
      return NextResponse.json({ error: "projectId is required" }, { status: 400 });
    }

    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey || apiKey === "your-key-here") {
      return NextResponse.json(
        {
          error: "ANTHROPIC_API_KEY not configured",
          setupInstructions:
            "Set ANTHROPIC_API_KEY in your .env file to enable AI recommendations.",
        },
        { status: 503 }
      );
    }

    // Load project with all tasks and sprints
    const project = await prisma.project.findUnique({
      where: { id: projectId },
      include: {
        tasks: {
          include: { sprint: true },
          orderBy: [{ priority: "asc" }, { dueDate: "asc" }],
        },
        sprints: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const activeSprint = project.sprints.find((s) => s.status === "ACTIVE");
    const now = new Date();
    const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000);
    const threeDaysAgo = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);

    // Calculate velocity: tasks completed in last 14 days
    const recentlyCompleted = project.tasks.filter(
      (t) => t.status === "DONE" && t.completedAt && new Date(t.completedAt) >= fourteenDaysAgo
    );
    const velocity = recentlyCompleted.length;

    // Identify potential blockers: tasks IN_PROGRESS not updated in > 3 days
    const blockers = project.tasks.filter(
      (t) => t.status === "IN_PROGRESS" && new Date(t.updatedAt) < threeDaysAgo
    );

    // Group active sprint tasks by status
    const sprintTasks = activeSprint
      ? project.tasks.filter((t) => t.sprintId === activeSprint.id)
      : project.tasks.filter((t) => t.status !== "DONE" && t.status !== "BACKLOG");

    const groupedByStatus: Record<string, typeof project.tasks> = {
      TODO: [],
      IN_PROGRESS: [],
      IN_REVIEW: [],
      DONE: [],
      BACKLOG: [],
    };

    for (const task of project.tasks) {
      if (groupedByStatus[task.status]) {
        groupedByStatus[task.status].push(task);
      }
    }

    // Count priority breakdown
    const priorityCounts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    for (const task of project.tasks.filter((t) => t.status !== "DONE")) {
      priorityCounts[task.priority as keyof typeof priorityCounts]++;
    }

    // Story points remaining in sprint
    const sprintPointsTotal = sprintTasks.reduce((sum, t) => sum + (t.storyPoints || 0), 0);
    const sprintPointsDone = sprintTasks
      .filter((t) => t.status === "DONE")
      .reduce((sum, t) => sum + (t.storyPoints || 0), 0);
    const sprintPointsRemaining = sprintPointsTotal - sprintPointsDone;

    // Identify overdue tasks
    const overdueTasks = project.tasks.filter(
      (t) => t.status !== "DONE" && t.dueDate && new Date(t.dueDate) < now
    );

    // Build context for Claude
    const contextLines: string[] = [];

    contextLines.push(`## Project: ${project.name} (${project.key})`);

    if (activeSprint) {
      contextLines.push(`\n## Active Sprint: ${activeSprint.name}`);
      if (activeSprint.goal) contextLines.push(`Sprint Goal: ${activeSprint.goal}`);
      if (activeSprint.endDate) {
        const daysLeft = Math.ceil(
          (new Date(activeSprint.endDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
        );
        contextLines.push(`Sprint ends in ${daysLeft} days`);
      }
      contextLines.push(`Story Points: ${sprintPointsDone}/${sprintPointsTotal} done, ${sprintPointsRemaining} remaining`);
    }

    contextLines.push(`\n## Velocity: ${velocity} tasks completed in the last 14 days`);

    contextLines.push(`\n## Priority Breakdown (open tasks):`);
    contextLines.push(`- Critical: ${priorityCounts.CRITICAL}`);
    contextLines.push(`- High: ${priorityCounts.HIGH}`);
    contextLines.push(`- Medium: ${priorityCounts.MEDIUM}`);
    contextLines.push(`- Low: ${priorityCounts.LOW}`);

    if (overdueTasks.length > 0) {
      contextLines.push(`\n## OVERDUE TASKS (${overdueTasks.length}):`);
      for (const t of overdueTasks) {
        const daysOverdue = Math.ceil(
          (now.getTime() - new Date(t.dueDate!).getTime()) / (1000 * 60 * 60 * 24)
        );
        contextLines.push(`- [${t.priority}] ${t.title} (${daysOverdue} days overdue, ${t.storyPoints || "?"} pts, status: ${t.status})`);
      }
    }

    if (blockers.length > 0) {
      contextLines.push(`\n## POTENTIAL BLOCKERS (in progress >3 days without update):`);
      for (const t of blockers) {
        const daysSinceUpdate = Math.ceil(
          (now.getTime() - new Date(t.updatedAt).getTime()) / (1000 * 60 * 60 * 24)
        );
        contextLines.push(`- ${t.title} (${daysSinceUpdate} days since update, assigned to: ${t.assignee || "unassigned"})`);
      }
    }

    for (const [status, tasks] of Object.entries(groupedByStatus)) {
      if (tasks.length === 0) continue;
      contextLines.push(`\n## ${status} (${tasks.length} tasks):`);
      for (const t of tasks.slice(0, 10)) {
        const due = t.dueDate
          ? ` | due: ${new Date(t.dueDate).toLocaleDateString()}`
          : "";
        const pts = t.storyPoints ? ` | ${t.storyPoints} pts` : "";
        const assignee = t.assignee ? ` | @${t.assignee}` : "";
        const overdue = t.dueDate && new Date(t.dueDate) < now ? " [OVERDUE]" : "";
        contextLines.push(
          `- [${t.id.slice(-6)}] [${t.priority}] ${t.title}${pts}${assignee}${due}${overdue}`
        );
      }
    }

    const prompt = `You are an expert agile coach and project manager analyzing a software project's kanban board.

${contextLines.join("\n")}

Based on this context, provide actionable recommendations for the team.

Respond ONLY with valid JSON in this exact format:
{
  "recommendation": "A 2-3 sentence summary of the most important thing the team should focus on right now",
  "topTasks": [
    {"id": "task-id-last-6-chars", "title": "task title", "reason": "why this task should be prioritized"},
    {"id": "task-id-last-6-chars", "title": "task title", "reason": "why this task should be prioritized"},
    {"id": "task-id-last-6-chars", "title": "task title", "reason": "why this task should be prioritized"}
  ],
  "insights": [
    "insight about current sprint health",
    "insight about team velocity or blockers",
    "insight about risk or opportunity",
    "actionable suggestion"
  ]
}

Focus on: overdue tasks, blockers, sprint progress, priority distribution, and velocity trends.`;

    const client = new Anthropic({ apiKey });

    const response = await client.messages.create({
      model: "claude-sonnet-4-6",
      max_tokens: 1024,
      messages: [{ role: "user", content: prompt }],
    });

    const content = response.content[0];
    if (content.type !== "text") {
      throw new Error("Unexpected response type from Claude");
    }

    let parsed;
    try {
      // Extract JSON from the response (in case there's any preamble)
      const jsonMatch = content.text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error("No JSON found in response");
      parsed = JSON.parse(jsonMatch[0]);
    } catch {
      throw new Error("Failed to parse Claude's response as JSON");
    }

    // Resolve task IDs from short IDs
    const topTasksResolved = (parsed.topTasks || []).map(
      (t: { id: string; title: string; reason: string }) => {
        const found = project.tasks.find(
          (task) => task.id.endsWith(t.id) || task.id === t.id
        );
        return {
          id: found?.id || t.id,
          title: found?.title || t.title,
          reason: t.reason,
        };
      }
    );

    return NextResponse.json({
      recommendation: parsed.recommendation,
      topTasks: topTasksResolved,
      insights: parsed.insights || [],
    });
  } catch (error) {
    console.error("POST /api/agent/recommend error:", error);
    if (error instanceof Error && error.message.includes("ANTHROPIC_API_KEY")) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }
    return NextResponse.json({ error: "Failed to get AI recommendation" }, { status: 500 });
  }
}
