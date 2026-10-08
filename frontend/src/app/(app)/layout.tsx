import Sidebar from "@/components/sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen">
      <Sidebar />
      <main className="mx-auto max-w-5xl p-4 sm:p-8 lg:ml-56">{children}</main>
    </div>
  );
}
