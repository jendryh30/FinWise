import { prisma } from "@/lib/prisma";
import { Sidebar } from "@/components/Sidebar";
import { ProjectCard } from "@/components/ProjectCard";
import { Plus, LayoutGrid } from "lucide-react";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const projects = await prisma.project.findMany({
    include: {
      tasks: true,
      sprints: true,
    },
    orderBy: { createdAt: "desc" },
  });

  const projectsForSidebar = projects.map((p) => ({ id: p.id, name: p.name, key: p.key }));

  return (
    <div className="flex h-full min-h-screen">
      <Sidebar projects={projectsForSidebar} />

      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto px-6 py-8">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <LayoutGrid size={20} className="text-violet-600" />
                <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
              </div>
              <p className="text-sm text-gray-500">
                {projects.length} project{projects.length !== 1 ? "s" : ""} · Manage your work
              </p>
            </div>
            <Link
              href="/projects/new"
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors shadow-sm"
            >
              <Plus size={16} />
              New Project
            </Link>
          </div>

          {/* Projects grid */}
          {projects.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="w-16 h-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <LayoutGrid size={28} className="text-gray-400" />
              </div>
              <h3 className="text-base font-semibold text-gray-700 mb-1">No projects yet</h3>
              <p className="text-sm text-gray-400 mb-6">Create your first project to get started</p>
              <Link
                href="/projects/new"
                className="flex items-center gap-2 px-4 py-2 bg-violet-600 text-white text-sm font-medium rounded-lg hover:bg-violet-700 transition-colors"
              >
                <Plus size={16} />
                Create Project
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project as any} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
