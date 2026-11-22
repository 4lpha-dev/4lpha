"use client";

import Link from "next/link";
import { ArrowUpLeft, ArrowUpRight } from "lucide-react";

// Get the appropriate text based on the selected language.
function getText(value, isArabic) {
  if (typeof value === "object" && value !== null) {
    return value[isArabic ? "ar" : "en"] || "";
  }

  return value || "";
}

export default function PortfolioCard({ project, isArabic = false }) {
  const title = getText(project.title, isArabic);
  const category = getText(project.category, isArabic);

  return (
    <article
      dir={isArabic ? "rtl" : "ltr"}
      className="group relative grid h-full w-full select-none grid-cols-1 overflow-hidden rounded-[24px] border border-[#23445C] bg-[#0D1830] text-white shadow-[0_0_35px_rgba(0,229,255,0.06)] md:grid-cols-[0.9fr_1.1fr]"
    >
      {/* Project image placeholder. */}
      <div className="relative flex h-[260px] items-center justify-center overflow-hidden border-b border-[#23445C] bg-[#091A26] sm:h-[280px] md:h-auto md:min-h-[420px] md:border-b-0 md:border-e">
        {" "}
        {/* Placeholder background effects. */}
        <div className="pointer-events-none absolute -top-20 -start-16 h-64 w-64 rounded-full bg-[#00D5E8]/10 blur-[90px]" />
        <div className="pointer-events-none absolute -bottom-20 -end-16 h-64 w-64 rounded-full bg-[#00A6BD]/10 blur-[90px]" />
        {/* Image will be added here later. */}
        <div className="relative z-10 mx-auto flex h-[75%] w-[85%] items-center justify-center rounded-2xl border border-dashed border-[#00A6BD]/30 bg-[#02090D]/30 md:h-[85%]">
          <span className="font-mono text-[10px] tracking-[0.2em] text-white/30 sm:text-xs">
            {isArabic ? "مساحة صورة المشروع" : "PROJECT IMAGE"}
          </span>
        </div>
        {/* Project identification. */}
        <div className="absolute inset-x-0 bottom-0 z-10 flex items-end justify-between p-3 sm:p-5 md:p-6">
          <div>
            <span className="font-mono text-[9px] tracking-[0.2em] text-[#00D5E8] sm:text-xs">
              4LPHA / PROJECT
            </span>
          </div>
          <span className="max-w-[65%] truncate rounded-full border border-white/20 bg-[#02090D]/50 px-3 py-1.5 text-[10px] text-slate-200 backdrop-blur-sm sm:text-xs">
            {category}
          </span>
        </div>
      </div>

      {/* Project information. */}
      <div className="relative flex min-w-0 flex-col justify-start p-4 sm:p-4 md:justify-between md:p-8 lg:p-9">
        {/* Subtle grid background. */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,229,255,0.07) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,229,255,0.07) 1px, transparent 1px)
            `,
            backgroundSize: "48px 48px",
          }}
        />

        <div className="relative z-10">
          {/* Project category and number. */}
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-semibold tracking-wider text-[#00A6BD] sm:text-sm">
              {project.id}
            </span>

            <span className="h-px w-6 bg-[#00A6BD]/50 sm:w-8" />

            <span className="text-[10px] font-semibold tracking-[0.12em] text-[#00A6BD] sm:text-xs sm:tracking-[0.16em]">
              {category}
            </span>
          </div>

          {/* Project title. */}
          <h3 className="mt-3 text-2xl leading-tight font-bold tracking-tight text-white sm:mt-4 sm:text-3xl md:mt-5 md:text-4xl">
            {title}
          </h3>

          {/* Project overview. */}
          <div className="mt-4 space-y-3 sm:mt-5 sm:space-y-4">
            <div>
              <h4 className="text-xs font-semibold tracking-wider text-[#00D5E8] uppercase">
                {isArabic ? "التحدي" : "The Challenge"}
              </h4>

              <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:mt-1.5 sm:text-sm">
                {getText(project.challenge, isArabic)}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wider text-[#00D5E8] uppercase">
                {isArabic ? "نهج العمل" : "Our Approach"}
              </h4>

              <p className="mt-1 text-xs leading-relaxed text-slate-400 sm:mt-1.5 sm:text-sm">
                {getText(project.approach, isArabic)}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-semibold tracking-wider text-[#00D5E8] uppercase">
                {isArabic ? "النتيجة" : "The Result"}
              </h4>

              <p className="mt-1 text-xs leading-relaxed text-slate-300 sm:mt-1.5 sm:text-sm">
                {getText(project.result, isArabic)}
              </p>
            </div>
          </div>

          {/* Project technologies and services. */}
          <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
            {project.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[#23445C] bg-[#091A26]/80 px-3 py-1.5 text-[10px] font-medium text-slate-300 transition-colors duration-300 hover:border-[#00A6BD] hover:bg-[#00A6BD]/10 sm:text-xs"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Project details link. */}
        <div className="relative z-10 mt-4 sm:mt-5 md:mt-7">
          <Link
            href={project.href}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => event.stopPropagation()}
            className="inline-flex items-center gap-3 rounded-full bg-[#00D5E8] px-5 py-3 text-xs font-semibold text-[#02090D] transition-all duration-300 hover:bg-[#00A6BD] hover:shadow-[0_0_25px_rgba(0,213,232,0.2)] sm:px-6 sm:py-3.5 sm:text-sm"
          >
            <span>{isArabic ? "عرض التفاصيل" : "View Details"}</span>

            {isArabic ? (
              <ArrowUpLeft className="h-4 w-4" />
            ) : (
              <ArrowUpRight className="h-4 w-4" />
            )}
          </Link>
        </div>
      </div>
    </article>
  );
}
