"use client";

import { useMemo } from "react";
import { useLanguage } from "@/context/LanguageContext";

import DepthCarousel from "../AnimationLibraries/DepthCarousel";
import PortfolioCard from "./PortfolioCard";
// import PortfolioTextPath from "../AnimationLibraries/PortfolioTextPath";
import CurvedLoop from "../AnimationLibraries/CurvedLoop";

// Portfolio projects content.
const projects = [
  {
    id: "01",
    category: {
      en: "WEB DEVELOPMENT",
      ar: "تطوير المواقع",
    },
    title: {
      en: "Business Website",
      ar: "موقع شركة",
    },
    challenge: {
      en: "Building a strong digital presence that reflects the brand identity.",
      ar: "إنشاء حضور رقمي احترافي يعكس هوية العلامة التجارية.",
    },
    approach: {
      en: "Designing and developing a responsive website with intuitive navigation.",
      ar: "تصميم وتطوير موقع متجاوب بتجربة استخدام سهلة.",
    },
    result: {
      en: "A modern digital experience built to engage and convert visitors.",
      ar: "تجربة رقمية عصرية تساعد على جذب الزوار وتحقيق أهداف العمل.",
    },
    tags: ["Next.js", "React", "UI/UX"],
    image: "/Images/portfolio/business-website.jpg",
    href: "/portfolio/business-website",
  },
  {
    id: "02",
    category: {
      en: "SOFTWARE TESTING & QA",
      ar: "اختبار البرمجيات وضمان الجودة",
    },
    title: {
      en: "Enterprise QA Project",
      ar: "مشروع ضمان جودة الأنظمة",
    },
    challenge: {
      en: "Identifying critical defects and improving reliability across enterprise workflows.",
      ar: "اكتشاف الأخطاء المؤثرة وتحسين موثوقية العمليات داخل نظام إداري متكامل.",
    },
    approach: {
      en: "Executing structured test plans, manual testing, and detailed bug reporting.",
      ar: "تنفيذ خطط اختبار منظمة، واختبارات يدوية، وتوثيق تفصيلي للأخطاء.",
    },
    result: {
      en: "1,518 test cases, 119 reported bugs, and 80 documented user stories.",
      ar: "1518 حالة اختبار، و119 خطأ موثقًا، و80 قصة مستخدم.",
    },
    tags: ["Test Plans", "Bug Reports", "Automation"],
    image: "/Images/portfolio/software-testing.jpg",
    href: "/portfolio/software-testing",
  },
  {
    id: "03",
    category: {
      en: "WEB DEVELOPMENT",
      ar: "تطوير المواقع",
    },
    title: {
      en: "E-Commerce Platform",
      ar: "منصة تجارة إلكترونية",
    },
    challenge: {
      en: "Creating a seamless shopping experience with clear product discovery.",
      ar: "توفير تجربة تسوق سهلة مع تنظيم عرض المنتجات.",
    },
    approach: {
      en: "Building a responsive storefront with reusable components and interactive features.",
      ar: "تطوير واجهة متجاوبة بمكونات قابلة لإعادة الاستخدام وتفاعلات سلسة.",
    },
    result: {
      en: "A flexible storefront ready for future business integrations.",
      ar: "واجهة متجر مرنة قابلة للتطوير والتكامل مع خدمات مستقبلية.",
    },
    tags: ["React", "JavaScript", "Bootstrap"],
    image: "/Images/portfolio/ecommerce.jpg",
    href: "/portfolio/ecommerce",
  },
];

// Carousel dimensions.
const CARD_W = 960;
const CARD_H = 520;

export default function PortfolioPage() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  // Prepare image placeholders for the carousel.
  const items = useMemo(
    () =>
      projects.map((project) => ({
        content: <PortfolioCard project={project} isArabic={isArabic} />,
      })),
    [isArabic],
  );

  return (
    <section
      id="portfolio"
      dir={isArabic ? "rtl" : "ltr"}
      className="relative min-h-screen w-full overflow-hidden bg-[#02090D] px-4 pt-16 pb-8 text-white sm:px-6 sm:pt-16 sm:pb-10 lg:py-20"
    >
      {/* Section heading. */}
      <div className="mx-auto mb-8 max-w-3xl text-center">
        <span className="font-mono text-xs font-semibold tracking-[0.25em] text-[#00A6BD] uppercase">
          {isArabic ? "أعمالنا" : "SELECTED WORK"}
        </span>

        <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
          {isArabic ? (
            <>
              أعمال تصنع <span className="text-[#00D5E8]">الفرق.</span>
            </>
          ) : (
            <>
              Work That Makes <span className="text-[#00D5E8]">an Impact.</span>
            </>
          )}
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-400 sm:text-base">
          {isArabic
            ? "من تطوير الأفكار إلى ضمان الجودة، نقدم حلولًا رقمية تجمع بين الإبداع والدقة."
            : "From building digital experiences to ensuring software quality, we turn ideas into reliable solutions."}
        </p>
      </div>

      {/* Active project card.
      <div className="relative z-20 mx-auto mb-[-100px] w-full max-w-5xl">
        <PortfolioCard project={projects[activeIndex]} isArabic={isArabic} />
      </div> */}

      {/* Project carousel. */}
      {/* Project carousel. */}
      <div className="mx-auto flex h-[800px] w-full max-w-7xl items-center justify-center md:h-[500px] lg:h-[640px]">
        <DepthCarousel
          key={isArabic ? "ar" : "en"}
          className="portfolio-carousel"
          items={items}
          depth={165}
          spread={95}
          tilt={18}
          tiltDirection={isArabic ? "left" : "right"}
          perspective={1400}
          visibleCards={3}
          falloff={0.14}
          blur={3}
          autoplay={false}
          loop
          cardWidth={CARD_W}
          cardHeight={CARD_H}
          radius={24}
          tint="#061926"
          duration={700}
          ease="power3.out"
          showControls
          showIndicators
        />
      </div>

      {/* Section footer.
      <div className="mx-auto mt-4 flex max-w-xl items-center justify-center gap-4 text-xs tracking-[0.2em] text-slate-400 uppercase">
        <span>{isArabic ? "استكشف مشاريعنا" : "EXPLORE OUR PROJECTS"}</span>

        <span className="h-px w-16 bg-[#00A6BD]/40" />
      </div> */}

      {/* Animated expertise text path. */}
      <div className="portfolio-curved-loop relative left-1/2 w-screen -translate-x-1/2 overflow-hidden">
        <CurvedLoop
          marqueeText="WEB DEVELOPMENT  APPLICATION DEVELOPMENT  SOFTWARE TESTING  AUTOMATION TESTING  API TESTING  UI / UX DESIGN  QUALITY ASSURANCE  DIGITAL SOLUTIONS"
          logoSrc="/Images/4lpha-logo.svg"
          shape="arc"
          speed={2.5}
          curveAmount={180}
          direction="left"
          fontSize={35}
          fontWeight={600}
          marginBottom={15}
          letterSpacing={1}
          separator=""
          outline={false}
          scrollBoost={0}
          edgeFade={0}
          interactive
          pauseOnHover={false}
        />
      </div>
    </section>
  );
}
