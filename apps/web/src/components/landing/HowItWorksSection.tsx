import React, { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  FolderArchive,
  MousePointerClick,
  Sparkles,
  UploadCloud,
  Camera,
  Briefcase,
  Search,
  Lock,
} from "lucide-react";
import { useOptionalTheme } from "../../hooks/useTheme";
import { SpotlightCard } from "../ui/reactbits/SpotlightCard";
import { ScrollReveal } from "../ui/reactbits/ScrollReveal";
import { Iridescence } from "../ui/reactbits/Iridescence";
import { Dock } from "../ui/reactbits/Dock";
import { DotGridBg, MeshGridBg, CrimsonAuraBg } from "../ui/CardBackgrounds";

const WORKFLOW_STEPS = [
  {
    id: "drop",
    title: "1. Drop Any Batch",
    desc: "Drag one photo or 100+ shots directly into the workspace.",
    icon: UploadCloud,
  },
  {
    id: "name",
    title: "2. Automatic Clarity",
    desc: "Spots pets, places, objects & scenes to replace cryptic codes cleanly.",
    icon: Sparkles,
  },
  {
    id: "select",
    title: "3. Smart Multi-Select",
    desc: "Click, Shift-Click ranges, or Select All across grid and list views.",
    icon: MousePointerClick,
  },
  {
    id: "zip",
    title: "4. One-Click ZIP Export",
    desc: "Bundle dozens of renamed photos into a single clean ZIP archive.",
    icon: FolderArchive,
  },
];

const AUDIENCE_MODES = [
  {
    id: "everyday",
    label: "Everyday Photos",
    icon: Camera,
    headline: "Sort vacation albums & camera rolls in two clicks.",
    summary:
      "Turn hundreds of unreadable phone filenames into descriptive names you can actually search for.",
  },
  {
    id: "pro",
    label: "Creators & Teams",
    icon: Briefcase,
    headline: "Consistent web-ready file naming for shoots & catalogs.",
    summary:
      "Apply clean naming templates, inspect subject tags, range-select picks, and export client-ready ZIPs.",
  },
];

export function HowItWorksSection() {
  const theme = useOptionalTheme();
  const prefersReduced = useReducedMotion();
  const [activeWorkflowIdx, setActiveWorkflowIdx] = useState(0);
  const [audienceId, setAudienceId] = useState<"everyday" | "pro">("everyday");

  const activeAudience =
    AUDIENCE_MODES.find((a) => a.id === audienceId) ?? AUDIENCE_MODES[0]!;

  const dockItems = WORKFLOW_STEPS.map((step, index) => {
    const Icon = step.icon;
    return {
      id: step.id,
      label: step.title,
      icon: <Icon className="w-5 h-5" />,
      active: index === activeWorkflowIdx,
      onClick: () => setActiveWorkflowIdx(index),
    };
  });

  const activeStep = WORKFLOW_STEPS[activeWorkflowIdx]!;

  return (
    <section
      id="features"
      className="relative w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 z-10"
    >
      <div id="how-it-works" className="-mt-20 pt-20" />
      <div id="architecture" className="-mt-20 pt-20" />
      <div id="security" className="-mt-20 pt-20" />

      <ScrollReveal>
        <div className="max-w-2xl mb-12">
          <span className="inline-block text-xs font-semibold uppercase tracking-wider text-primary dark:text-primary-neon mb-2">
            Built Around Real Workflows
          </span>
          <h2 className="font-display tracking-display text-3xl sm:text-5xl font-bold text-text mb-3">
            Designed to Save Hours, Not Just Rename One File.
          </h2>
          <p className="text-base text-muted leading-relaxed">
            Whether organizing weekend memories or delivering client assets, the whole flow moves from raw folder to clean ZIP in seconds.
          </p>
        </div>
      </ScrollReveal>

      {/* Asymmetric Magic Bento Grid (6-Column SaaS Mosaic) */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
        {/* Tile 1 (4 cols): Hero Iridescence WebGL Feature — 1-Click ZIP Batch Export */}
        <motion.div
          className="md:col-span-4"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
        >
          <SpotlightCard
            theme={theme}
            spotlightColor={theme === "dark" ? "#E6001A" : "#990011"}
            className="h-full p-7 sm:p-8 flex flex-col justify-between min-h-[260px]"
          >
            <div className="pointer-events-none absolute inset-0 opacity-20 dark:opacity-30">
              <Iridescence color={[0.85, 0.14, 0.22]} speed={0.45} mouseReact={false} />
            </div>

            <div className="relative z-10 flex items-center justify-between gap-4">
              <span className="px-3 py-1 rounded-full bg-white/90 dark:bg-black/70 border border-black/10 dark:border-white/20 text-xs font-semibold text-primary dark:text-[#FF8592]">
                No Tedious 1-by-1 Clicking
              </span>
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#990011] to-[#E6001A] text-white flex items-center justify-center shadow-lg">
                <FolderArchive className="w-5 h-5" />
              </div>
            </div>

            <div className="relative z-10 mt-10">
              <h3 className="font-display tracking-display text-2xl sm:text-3xl font-bold text-text mb-2">
                Select 100 Photos. Export 1 Clean ZIP.
              </h3>
              <p className="text-sm sm:text-base text-muted max-w-xl leading-relaxed">
                Select everything with one click, Shift-Click ranges, optionally add numbering or dates, and package your entire batch into an instant ZIP download.
              </p>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Tile 2 (2 cols): Smart Visual Understanding */}
        <motion.div
          className="md:col-span-2"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08 }}
        >
          <SpotlightCard
            theme={theme}
            spotlightColor={theme === "dark" ? "#E6001A" : "#990011"}
            className="h-full p-6 sm:p-7 flex flex-col justify-between"
          >
            <DotGridBg />
            <div className="relative z-10">
              <div className="w-10 h-10 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary dark:text-primary-neon mb-5">
                <Search className="w-5 h-5" />
              </div>
              <h3 className="font-display tracking-display text-xl font-bold text-text mb-2">
                Instant Finder &amp; Search Clarity
              </h3>
              <p className="text-sm text-muted leading-relaxed">
                Every photo becomes searchable by subject, setting, or color on Mac, Windows, and Google Drive.
              </p>
            </div>

            <div className="relative z-10 mt-6 p-3 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] font-mono text-xs text-muted space-y-1.5">
              <div className="line-through opacity-60">IMG_4901.JPG</div>
              <div className="text-primary dark:text-primary-neon font-bold">
                beach-golden-sunset.jpg
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Tile 3 (3 cols): Interactive Dock Workflow Explorer */}
        <motion.div
          className="md:col-span-3"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.14 }}
        >
          <SpotlightCard
            theme={theme}
            spotlightColor={theme === "dark" ? "#E6001A" : "#990011"}
            className="h-full p-6 sm:p-7 flex flex-col justify-between"
          >
            <MeshGridBg className="opacity-35 dark:opacity-20" />
            <div className="relative z-10">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                Interactive Workflow Dock
              </span>
              <h3 className="font-display tracking-display text-xl sm:text-2xl font-bold text-text mt-2 mb-1">
                {activeStep.title}
              </h3>
              <p className="text-sm text-muted leading-relaxed min-h-[42px]">
                {activeStep.desc}
              </p>
            </div>

            <div className="relative z-10 mt-6 flex justify-center sm:justify-start">
              <Dock items={dockItems} />
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Tile 4 (3 cols): Audience Switcher + Privacy Guarantee */}
        <motion.div
          className="md:col-span-3"
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <SpotlightCard
            theme={theme}
            spotlightColor={theme === "dark" ? "#E6001A" : "#990011"}
            className="h-full p-6 sm:p-7 flex flex-col justify-between"
          >
            <CrimsonAuraBg />
            <div className="relative z-10 flex items-center justify-between gap-2 flex-wrap mb-4">
              <div className="inline-flex p-1 rounded-full bg-black/[0.04] dark:bg-white/[0.05] border border-black/8 dark:border-white/10">
                {AUDIENCE_MODES.map((m) => {
                  const active = m.id === audienceId;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setAudienceId(m.id as "everyday" | "pro")}
                      className={`relative z-10 px-3 py-1 rounded-full text-xs font-semibold transition-colors ${
                        active ? "text-white" : "text-muted hover:text-text"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId={prefersReduced ? undefined : "bento-audience-pill"}
                          transition={{ type: "spring", stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#990011] to-[#E6001A] -z-10"
                        />
                      )}
                      {m.label}
                    </button>
                  );
                })}
              </div>

              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                <Lock className="w-3 h-3" /> Private Library
              </span>
            </div>

            <div className="relative z-10">
              <h3 className="font-display tracking-display text-xl sm:text-2xl font-bold text-text mb-2">
                {activeAudience.headline}
              </h3>
              <p className="text-sm text-muted leading-relaxed">{activeAudience.summary}</p>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
