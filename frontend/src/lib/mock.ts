// Mock data so the UI works before the backend exists. Delete once FastAPI is ready.
export type Health = { name: string; score: number };
export type Finding = { level: "high" | "medium" | "low" | "good"; title: string; evidence: string };

export const mockHealth: Health[] = [
  { name: "Code quality", score: 82 },
  { name: "Security", score: 76 },
  { name: "Test coverage", score: 64 },
  { name: "Documentation", score: 58 },
  { name: "Dependencies", score: 91 },
  { name: "Architecture", score: 84 },
];

export const mockFindings: Finding[] = [
  { level: "high", title: "SQL injection risk", evidence: "api/users.py:42 builds a query with an f-string" },
  { level: "medium", title: "Missing authentication", evidence: "POST /reports has no Depends(get_current_user)" },
  { level: "low", title: "Unnecessary API request", evidence: "Dashboard.tsx:18 refetches on every render" },
  { level: "good", title: "Consistent error handling", evidence: "All routes use the shared HTTPException handler" },
];

// ---- Pull request review ----
export type PullRequest = { number: number; title: string; findings: Finding[] };

export const mockPRs: PullRequest[] = [
  { number: 42, title: "Add user search endpoint", findings: mockFindings },
  {
    number: 41,
    title: "Refactor dashboard components",
    findings: [
      { level: "low", title: "Component re-render", evidence: "StatCard.tsx:9 creates a new object on every render" },
      { level: "good", title: "Tests added", evidence: "3 new tests cover the refactored hooks" },
    ],
  },
];

// ---- Code explainer ----
export type Explanation = {
  summary: string;
  dependencies: string[];
  problems: string[];
  performance: string[];
  tests: string[];
};

export const mockExplanation: Explanation = {
  summary: "Fetches a user from the API and returns the parsed JSON.",
  dependencies: ["fetch (browser API)", "BASE_URL from lib/api.ts"],
  problems: ["No check for res.ok, so a 404 page is parsed as JSON", "No try/catch around the await"],
  performance: ["Called on every render if it is not wrapped in useQuery"],
  tests: ["Returns data for a 200 response", "Throws for a 500 response", "Handles an empty response body"],
};

// ---- Architecture ----
export type Layer = { name: string; detail: string };
export type Bottleneck = { title: string; evidence: string };

export const mockLayers: Layer[] = [
  { name: "Frontend", detail: "Next.js, 14 components" },
  { name: "API", detail: "FastAPI, 22 endpoints" },
  { name: "Services", detail: "5 service modules" },
  { name: "Database", detail: "PostgreSQL, 9 tables" },
];

export const mockBottlenecks: Bottleneck[] = [
  { title: "Route handlers query the database directly", evidence: "7 of 22 routes skip the services layer" },
  { title: "N+1 query when listing reports", evidence: "services/reports.py:31 queries inside a loop" },
];

// ---- Test generator ----
export const testTypes = ["Unit", "Integration", "API", "Edge cases"] as const;
export type TestType = (typeof testTypes)[number];

export const mockTests: Record<TestType, string> = {
  Unit: `it("returns the user for a valid id", async () => {\n  const user = await getUser(1);\n  expect(user.id).toBe(1);\n});`,
  Integration: `it("saves a user and reads it back", async () => {\n  await createUser({ name: "Ada" });\n  expect(await listUsers()).toHaveLength(1);\n});`,
  API: `def test_get_user_returns_404(client):\n    res = client.get("/users/999")\n    assert res.status_code == 404`,
  "Edge cases": `it("throws when the id is empty", async () => {\n  await expect(getUser("")).rejects.toThrow();\n});`,
};

// ---- Docs generator ----
export const docTypes = ["README", "API docs", "Architecture", "Setup", "Environment variables"] as const;
export type DocType = (typeof docTypes)[number];

export const mockDocs: Record<DocType, string> = {
  README: "# RepoLens\n\nAI engineering reports for GitHub repositories.\n\n## Features\n- PR review\n- Code explainer",
  "API docs": "## GET /users/{id}\nReturns one user.\n\n**Responses**\n- 200: user object\n- 404: user not found",
  Architecture: "## Architecture\nNext.js frontend -> FastAPI API -> services -> PostgreSQL.",
  Setup: "## Setup\n1. Clone the repo\n2. `npm install`\n3. `npm run dev`",
  "Environment variables": "| Name | Purpose |\n|---|---|\n| NEXT_PUBLIC_API_URL | Base URL of the FastAPI server |",
};

// ---- AI debugging ----
export type DebugResult = {
  causes: { title: string; confidence: "High" | "Medium" | "Low"; evidence: string }[];
  files: string[];
  commits: { hash: string; message: string }[];
};

export const mockDebug: DebugResult = {
  causes: [
    { title: "user is undefined before the fetch finishes", confidence: "High", evidence: "Profile.tsx:14 reads user.name without a loading check" },
    { title: "API returned an empty body", confidence: "Medium", evidence: "GET /users/{id} returns null for deleted users" },
  ],
  files: ["src/components/Profile.tsx", "src/hooks/useUser.ts"],
  commits: [{ hash: "a1b2c3d", message: "Remove loading state from Profile" }],
};
