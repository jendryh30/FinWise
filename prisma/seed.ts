import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import path from "path";

const dbPath = path.resolve(__dirname, "../prisma/dev.db");
const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter } as any);

const now = new Date();
const daysAgo = (d: number) => new Date(now.getTime() - d * 24 * 60 * 60 * 1000);
const daysFromNow = (d: number) => new Date(now.getTime() + d * 24 * 60 * 60 * 1000);

async function main() {
  console.log("Seeding database...");

  // Clean up
  await prisma.task.deleteMany();
  await prisma.sprint.deleteMany();
  await prisma.project.deleteMany();

  // ── Project 1: FinWise Backend ──────────────────────────
  const project1 = await prisma.project.create({
    data: {
      name: "FinWise Backend",
      description: "Core API services and data layer",
      key: "FW",
    },
  });

  const sprint1 = await prisma.sprint.create({
    data: {
      name: "Sprint 4 - Auth & Payments",
      goal: "Complete authentication flow and payment integration",
      startDate: daysAgo(7),
      endDate: daysFromNow(7),
      status: "ACTIVE",
      projectId: project1.id,
    },
  });

  const sprint1b = await prisma.sprint.create({
    data: {
      name: "Sprint 5 - Reporting",
      goal: "Build reporting and analytics features",
      startDate: daysFromNow(8),
      endDate: daysFromNow(22),
      status: "PLANNING",
      projectId: project1.id,
    },
  });

  await prisma.task.createMany({
    data: [
      // Done tasks (completed recently for velocity)
      {
        title: "Set up JWT authentication",
        description: "Implement JWT token generation, validation and refresh logic",
        status: "DONE",
        priority: "HIGH",
        storyPoints: 5,
        assignee: "Alice Chen",
        labels: "auth,backend",
        order: 0,
        projectId: project1.id,
        sprintId: sprint1.id,
        completedAt: daysAgo(3),
      },
      {
        title: "Create user registration endpoint",
        description: "POST /api/auth/register with email validation",
        status: "DONE",
        priority: "HIGH",
        storyPoints: 3,
        assignee: "Bob Smith",
        labels: "auth,api",
        order: 1,
        projectId: project1.id,
        sprintId: sprint1.id,
        completedAt: daysAgo(5),
      },
      {
        title: "Database schema for users table",
        description: "Design and implement the users schema with proper indexes",
        status: "DONE",
        priority: "CRITICAL",
        storyPoints: 8,
        assignee: "Alice Chen",
        labels: "database",
        order: 2,
        projectId: project1.id,
        sprintId: sprint1.id,
        completedAt: daysAgo(8),
      },
      // In Progress
      {
        title: "Integrate Stripe payment gateway",
        description: "Connect to Stripe API, handle webhooks, and process transactions",
        status: "IN_PROGRESS",
        priority: "CRITICAL",
        storyPoints: 13,
        assignee: "Bob Smith",
        dueDate: daysFromNow(3),
        labels: "payments,integration",
        order: 0,
        projectId: project1.id,
        sprintId: sprint1.id,
        updatedAt: daysAgo(4), // stale - potential blocker
      },
      {
        title: "Password reset email flow",
        description: "Send password reset email with secure token and expiry",
        status: "IN_PROGRESS",
        priority: "HIGH",
        storyPoints: 5,
        assignee: "Carol White",
        dueDate: daysFromNow(5),
        labels: "auth,email",
        order: 1,
        projectId: project1.id,
        sprintId: sprint1.id,
      },
      // In Review
      {
        title: "Add rate limiting middleware",
        description: "Protect API endpoints from brute force with rate limiting",
        status: "IN_REVIEW",
        priority: "HIGH",
        storyPoints: 3,
        assignee: "Alice Chen",
        dueDate: daysFromNow(2),
        labels: "security,middleware",
        order: 0,
        projectId: project1.id,
        sprintId: sprint1.id,
      },
      // Todo
      {
        title: "Implement OAuth2 social login",
        description: "Support Google and GitHub OAuth2 authentication",
        status: "TODO",
        priority: "MEDIUM",
        storyPoints: 8,
        assignee: "Carol White",
        dueDate: daysFromNow(6),
        labels: "auth,oauth",
        order: 0,
        projectId: project1.id,
        sprintId: sprint1.id,
      },
      {
        title: "Write API documentation",
        description: "Document all authentication and payment endpoints in OpenAPI format",
        status: "TODO",
        priority: "LOW",
        storyPoints: 2,
        assignee: "Bob Smith",
        labels: "docs",
        order: 1,
        projectId: project1.id,
        sprintId: sprint1.id,
      },
      // Backlog
      {
        title: "Multi-currency support",
        description: "Support USD, EUR, GBP currency conversion",
        status: "BACKLOG",
        priority: "MEDIUM",
        storyPoints: 5,
        labels: "payments,feature",
        order: 0,
        projectId: project1.id,
        sprintId: sprint1b.id,
      },
      {
        title: "Transaction history export (CSV/PDF)",
        description: "Allow users to export their transaction history",
        status: "BACKLOG",
        priority: "LOW",
        storyPoints: 3,
        labels: "reporting,export",
        order: 1,
        projectId: project1.id,
        sprintId: sprint1b.id,
      },
      {
        title: "Fraud detection rules engine",
        description: "Implement configurable rules for flagging suspicious transactions",
        status: "BACKLOG",
        priority: "HIGH",
        storyPoints: 13,
        labels: "security,payments",
        order: 2,
        projectId: project1.id,
      },
      // Overdue task
      {
        title: "Fix CORS configuration for mobile app",
        description: "Mobile clients are being blocked by CORS policy - urgent fix needed",
        status: "TODO",
        priority: "CRITICAL",
        storyPoints: 2,
        assignee: "Alice Chen",
        dueDate: daysAgo(2), // OVERDUE
        labels: "bug,security",
        order: 2,
        projectId: project1.id,
        sprintId: sprint1.id,
      },
    ],
  });

  // ── Project 2: FinWise Frontend ──────────────────────────
  const project2 = await prisma.project.create({
    data: {
      name: "FinWise Dashboard",
      description: "React frontend application and user interface",
      key: "FWD",
    },
  });

  const sprint2 = await prisma.sprint.create({
    data: {
      name: "Sprint 3 - Dashboard & Charts",
      goal: "Build the main dashboard with financial overview charts",
      startDate: daysAgo(5),
      endDate: daysFromNow(9),
      status: "ACTIVE",
      projectId: project2.id,
    },
  });

  await prisma.task.createMany({
    data: [
      // Done
      {
        title: "Set up Next.js 14 project structure",
        description: "Initialize project with TypeScript, Tailwind, and ESLint",
        status: "DONE",
        priority: "HIGH",
        storyPoints: 3,
        assignee: "David Lee",
        labels: "setup,frontend",
        order: 0,
        projectId: project2.id,
        sprintId: sprint2.id,
        completedAt: daysAgo(4),
      },
      {
        title: "Build reusable Button and Input components",
        description: "Design system base components with proper variants",
        status: "DONE",
        priority: "MEDIUM",
        storyPoints: 5,
        assignee: "Emma Wilson",
        labels: "components,design-system",
        order: 1,
        projectId: project2.id,
        sprintId: sprint2.id,
        completedAt: daysAgo(6),
      },
      {
        title: "Implement app routing and navigation",
        description: "Set up Next.js App Router pages and navigation structure",
        status: "DONE",
        priority: "HIGH",
        storyPoints: 3,
        assignee: "David Lee",
        labels: "routing,frontend",
        order: 2,
        projectId: project2.id,
        sprintId: sprint2.id,
        completedAt: daysAgo(10),
      },
      // In Progress
      {
        title: "Build portfolio overview chart",
        description: "Recharts line/area chart showing portfolio value over time",
        status: "IN_PROGRESS",
        priority: "HIGH",
        storyPoints: 8,
        assignee: "David Lee",
        dueDate: daysFromNow(4),
        labels: "charts,dashboard",
        order: 0,
        projectId: project2.id,
        sprintId: sprint2.id,
      },
      {
        title: "Transaction list with pagination",
        description: "Paginated table of recent transactions with filtering",
        status: "IN_PROGRESS",
        priority: "MEDIUM",
        storyPoints: 5,
        assignee: "Frank Zhang",
        dueDate: daysFromNow(5),
        labels: "tables,frontend",
        order: 1,
        projectId: project2.id,
        sprintId: sprint2.id,
      },
      // In Review
      {
        title: "Dark mode support",
        description: "Add system-aware dark mode using CSS variables",
        status: "IN_REVIEW",
        priority: "LOW",
        storyPoints: 3,
        assignee: "Emma Wilson",
        labels: "ui,accessibility",
        order: 0,
        projectId: project2.id,
        sprintId: sprint2.id,
      },
      // Todo
      {
        title: "Build budget tracker widget",
        description: "Monthly budget vs actual spending breakdown",
        status: "TODO",
        priority: "HIGH",
        storyPoints: 5,
        assignee: "Frank Zhang",
        dueDate: daysFromNow(7),
        labels: "dashboard,widget",
        order: 0,
        projectId: project2.id,
        sprintId: sprint2.id,
      },
      {
        title: "Add mobile responsive layout",
        description: "Ensure all dashboard components work on mobile screens",
        status: "TODO",
        priority: "MEDIUM",
        storyPoints: 5,
        assignee: "Emma Wilson",
        labels: "responsive,mobile",
        order: 1,
        projectId: project2.id,
        sprintId: sprint2.id,
      },
      // Backlog
      {
        title: "Notification center",
        description: "In-app notification bell with real-time updates",
        status: "BACKLOG",
        priority: "LOW",
        storyPoints: 8,
        labels: "notifications,ui",
        order: 0,
        projectId: project2.id,
      },
      {
        title: "Onboarding wizard for new users",
        description: "Step-by-step guide to set up accounts and portfolios",
        status: "BACKLOG",
        priority: "MEDIUM",
        storyPoints: 13,
        labels: "ux,onboarding",
        order: 1,
        projectId: project2.id,
      },
      // Overdue
      {
        title: "Fix Safari CSS rendering bug in chart tooltips",
        description: "Tooltip positioning is broken in Safari - affects ~15% of users",
        status: "IN_PROGRESS",
        priority: "CRITICAL",
        storyPoints: 2,
        assignee: "David Lee",
        dueDate: daysAgo(1), // OVERDUE
        labels: "bug,browser-compat",
        order: 2,
        projectId: project2.id,
        sprintId: sprint2.id,
        updatedAt: daysAgo(5), // stale - potential blocker
      },
    ],
  });

  console.log("Seed complete!");
  console.log(`  Project 1: ${project1.name} (${project1.key})`);
  console.log(`  Project 2: ${project2.name} (${project2.key})`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
