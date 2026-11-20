import { UploadCloud, Cpu, FileCheck, ShieldCheck } from "lucide-react";

export function HowItWorksSection() {
  const stages = [
    {
      step: "01 / INGESTION",
      title: "Direct-to-S3 Ingestion",
      subtitle: "Cloud-Native Speed",
      description:
        "Presigned secure POST uploads stream directly from the client to tenant-isolated S3 storage, completely eliminating web server memory bottlenecks.",
      icon: UploadCloud,
      color: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    },
    {
      step: "02 / ANALYSIS",
      title: "Rekognition Neural Tagging",
      subtitle: "Rekognition Precision",
      description:
        "Deep neural computer-vision identifies objects, scenes, and actions with confidence scores, synthesizing semantic, human-readable kebab-case filenames.",
      icon: Cpu,
      color: "text-primary-neon bg-primary/10 border-primary-neon/20",
    },
    {
      step: "03 / SYNTHESIS",
      title: "Instant Semantic Delivery",
      subtitle: "Zero Storage Bloat",
      description:
        "Automated lifecycle expiration rules and short-lived secure presigned download URLs keep storage costs minimal while ensuring privacy.",
      icon: FileCheck,
      color: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      step: "04 / ENTERPRISE CORE",
      title: "Tenant-Isolated AWS Core",
      subtitle: "Multi-Tenant Security",
      description:
        "Secured end-to-end via AWS Cognito UserPool tokens, tenant-isolated DynamoDB partition keys, strict S3 CORS, and rate limiting.",
      icon: ShieldCheck,
      color: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
  ];

  return (
    <section id="features" className="relative w-full max-w-5xl mx-auto my-20 px-4 sm:px-6 z-10">
      <div id="architecture" className="-mt-20 pt-20" />
      <div id="security" className="-mt-20 pt-20" />

      {/* Header */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-primary-neon/30 bg-primary/10 backdrop-blur-xl mb-3 shadow-[0_0_15px_rgba(230,0,26,0.2)]">
          <span className="w-2 h-2 rounded-full bg-primary-neon" />
          <span className="text-xs font-semibold uppercase tracking-wider text-primary-neon">
            Architecture &amp; Pipeline
          </span>
        </div>
        <h2 className="font-display tracking-display text-3xl sm:text-5xl font-bold text-text mb-3">
          Built for Speed, Privacy &amp; Precision
        </h2>
        <p className="text-sm sm:text-base text-muted max-w-xl mx-auto leading-relaxed">
          A high-throughput serverless architecture designed for zero storage waste and instant
          semantic rename delivery.
        </p>
      </div>

      {/* Interactive 3-Stage Pipeline Grid (+ Security) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {stages.map((stage) => {
          const Icon = stage.icon;
          return (
            <div
              key={stage.title}
              className="group relative rounded-2xl p-6 backdrop-blur-2xl bg-white/70 dark:bg-white/[0.03] border border-black/10 dark:border-white/10 shadow-[0_8px_32px_0_rgba(0,0,0,0.37)] hover:-translate-y-1.5 hover:border-primary-neon/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* Step indicator */}
                <div className="text-[10px] font-mono font-bold tracking-wider text-muted mb-4">
                  {stage.step}
                </div>

                {/* Icon Capsule */}
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center border mb-4 shrink-0 transition-transform group-hover:scale-110 duration-300 ${stage.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>

                {/* Heading with Subtitle for Accessibility & Tests */}
                <h3 className="font-display tracking-display text-lg font-bold text-text mb-1">
                  {stage.title}
                  <span className="sr-only"> - {stage.subtitle}</span>
                </h3>

                <div className="text-xs font-semibold text-primary-neon mb-2">
                  {stage.subtitle}
                </div>

                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  {stage.description}
                </p>
              </div>

              {/* Bottom Subtle Accent Glow */}
              <div className="mt-5 pt-3 border-t border-black/5 dark:border-white/5 flex items-center justify-between text-[11px] text-muted">
                <span>AWS Serverless</span>
                <span className="text-emerald-500 font-mono font-semibold">Active</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
