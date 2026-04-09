import ImageOptimize from "@/app/components/ImageOptimizer";
import InternalToolsLinks from "@/app/components/InternalToolsLinks";

export default function ImageOptimizerPage() {
  return (
    <main className="relative min-h-screen overflow-hidden pb-10 pt-28 text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.24),transparent_46%),radial-gradient(circle_at_50%_100%,rgba(37,99,235,0.14),transparent_40%)]" />
        <div className="black-grid-overlay absolute inset-0 opacity-[0.08]" />
      </div>

      <section className="relative mx-auto w-full max-w-7xl px-4 md:px-6">
        <div className="mb-7 text-center">
          <h1 className="font-heading text-5xl leading-tight md:text-6xl">
            <span className="bg-gradient-to-r from-blue-300 via-white to-blue-300 bg-clip-text text-transparent">
              Image Optimizer
            </span>
          </h1>
          <p className="mx-auto mt-3 max-w-3xl text-sm text-slate-300 md:text-base">
            Compress, convert, compare, and export images in one clean workspace.
          </p>
        </div>

        <div className="rounded-3xl border border-white/12 bg-[#040b18]/45 p-2 md:p-3">
          <ImageOptimize />
        </div>

        <InternalToolsLinks currentToolSlug="image-optimizer" />
      </section>
    </main>
  );
}
