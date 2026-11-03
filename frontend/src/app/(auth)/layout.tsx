import Image from "next/image";
import DiffIllustration from "@/components/diff-illustration";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.1fr_1fr]">
      <section className="flex-col justify-between bg-[#4338CA] p-12 text-white">
        <div className="flex items-center gap-3">
          <Image src="/logo.png" alt="" width={36} height={36} />
          <span className="font-heading text-2xl font-bold">RepoLens</span>
        </div>
        <div className="space-y-8">
          <DiffIllustration />
          <p className="max-w-sm font-heading text-3xl font-semibold leading-tight">
            Every finding points at the line that proves it.
          </p>
        </div>
        <p className="text-sm whitespace-nowrap text-white/70 mt-5">Reads public GitHub repositories. Never writes to them.</p>
      </section>
      <section className="flex items-center justify-center p-6">{children}</section>
    </main>
  );
}
