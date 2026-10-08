export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-teal-900 p-12 text-teal-50 lg:flex">
        <span className="text-3xl font-semibold">RepoLens</span>
        <p className="max-w-md text-xl font-medium leading-snug">
          Every finding comes with the file and line that backs it up.
        </p>
        <span className="text-sm text-teal-200">AI code review that shows its evidence.</span>
      </section>
      <section className="flex items-center justify-center p-6">{children}</section>
    </main>
  );
}
