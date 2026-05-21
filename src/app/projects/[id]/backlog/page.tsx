import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { Sidebar } from "@/components/Sidebar";
import { BacklogClient } from "./BacklogClient";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function BacklogPage({ params }: PageProps) {
  const { id } = await params;

  const [project, allProjects] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        tasks: {
          include: { sprint: true },
          orderBy: [{ order: "asc" }, { createdAt: "asc" }],
        },
        sprints: { orderBy: { createdAt: "desc" } },
      },
    }),
    prisma.project.findMany({ select: { id: true, name: true, key: true } }),
  ]);

  if (!project) notFound();

  const sidebarProjects = allProjects.map((p) => ({
    id: p.id,
    name: p.name,
    key: p.key,
  }));

  return (
    <div className="flex h-full min-h-screen">
      <Sidebar projects={sidebarProjects} />
      <BacklogClient project={project as any} />
    </div>
  );
}
