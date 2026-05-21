"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, ListTodo, Settings, ChevronRight, Zap } from "lucide-react";

interface SidebarProps {
  projects?: { id: string; name: string; key: string }[];
}

export function Sidebar({ projects = [] }: SidebarProps) {
  const pathname = usePathname();

  const projectId = pathname.match(/\/projects\/([^/]+)/)?.[1];

  return (
    <aside className="w-60 flex-shrink-0 bg-gray-900 min-h-screen flex flex-col">
      {/* Logo */}
      <div className="flex items-center gap-2 px-4 py-4 border-b border-gray-700">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 flex items-center justify-center">
          <Zap size={14} className="text-white" />
        </div>
        <span className="text-white font-bold text-sm">FinWise Tracker</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2">
        <Link
          href="/"
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium mb-1 transition-colors ${
            pathname === "/"
              ? "bg-gray-700 text-white"
              : "text-gray-400 hover:text-white hover:bg-gray-800"
          }`}
        >
          <LayoutGrid size={15} />
          Projects
        </Link>

        {/* Per-project links */}
        {projects.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wider px-3 mb-2">
              Projects
            </p>
            {projects.map((project) => (
              <div key={project.id} className="mb-0.5">
                <Link
                  href={`/projects/${project.id}`}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors group ${
                    projectId === project.id
                      ? "text-white bg-gray-700"
                      : "text-gray-400 hover:text-white hover:bg-gray-800"
                  }`}
                >
                  <span className="flex-shrink-0 w-5 h-5 rounded bg-gray-600 text-gray-300 text-xs font-bold flex items-center justify-center">
                    {project.key.slice(0, 2)}
                  </span>
                  <span className="truncate">{project.name}</span>
                </Link>

                {projectId === project.id && (
                  <div className="ml-4 mt-0.5 space-y-0.5">
                    <Link
                      href={`/projects/${project.id}`}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs transition-colors ${
                        pathname === `/projects/${project.id}`
                          ? "text-violet-400 bg-violet-900/30"
                          : "text-gray-500 hover:text-gray-300"
                      }`}
                    >
                      <ChevronRight size={10} />
                      Board
                    </Link>
                    <Link
                      href={`/projects/${project.id}/backlog`}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs transition-colors ${
                        pathname === `/projects/${project.id}/backlog`
                          ? "text-violet-400 bg-violet-900/30"
                          : "text-gray-500 hover:text-gray-300"
                      }`}
                    >
                      <ChevronRight size={10} />
                      Backlog
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </nav>

      {/* Footer */}
      <div className="px-3 py-3 border-t border-gray-700">
        <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-gray-500">
          <Settings size={12} />
          Settings
        </div>
      </div>
    </aside>
  );
}
