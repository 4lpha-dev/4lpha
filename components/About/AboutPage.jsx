"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";

import { useLanguage } from "@/context/LanguageContext";

import AboutStory from "./AboutStory";
import AboutTimeline from "./AboutTimeline";
import ProfileCard from "./ProfileCard";

import "./AboutPage.css";
import { ArrowUpRight } from "lucide-react";

// --------------------------------------------------
// Founder Data
// Temporary content until the real team information
// and profile images are ready.
// --------------------------------------------------

const FOUNDERS = [
  {
    id: 1,
    name: "Afram Hanna",
    title: "Web Developer",
    handle: "founder.one",
    avatarUrl: "/Images/AvatarAfram.jpg",
    whatsappUrl: "https://wa.me/201224787747",
    linkedinUrl: "https://www.linkedin.com/in/afram-hanna/",
    email: "aframatic@gmail.com",
  },
  {
    id: 2,
    name: "Aly Salem",
    title: "Application Developer",
    handle: "founder.two",
    avatarUrl: "",
    whatsappUrl: "https://wa.me/201224787747",
    linkedinUrl: "https://www.linkedin.com/in/afram-hanna/",
    email: "aframatic@gmail.com",
  },
  {
    id: 3,
    name: "Ahmed Magdy",
    title: "Software Tester",
    handle: "founder.three",
    avatarUrl: "",
    whatsappUrl: "https://wa.me/201224787747",
    linkedinUrl: "https://www.linkedin.com/in/afram-hanna/",
    email: "aframatic@gmail.com",
  },
  {
    id: 4,
    name: "Abdelrahman Yasser",
    title: "UI/UX Design",
    handle: "founder.four",
    avatarUrl: "",
    whatsappUrl: "https://wa.me/201224787747",
    linkedinUrl: "https://www.linkedin.com/in/afram-hanna/",
    email: "aframatic@gmail.com",
  },
];

// --------------------------------------------------
// About Page
// --------------------------------------------------

export default function AboutPage() {
  const { language } = useLanguage();
  const router = useRouter();

  const isArabic = language === "ar";

  // Page content in both languages.
  const content = {
    en: {
      story: {
        eyebrow: "01 · OUR STORY",
        title: (
          <>
            Why <span>4</span> became 4Lpha
          </>
        ),
        description:
          "Four friends in Alexandria who kept seeing the same problem: products launched fast and broke faster. We combined building and testing in one team so quality is part of the process, not an afterthought.",
        joinText: "Want to be part of what comes next?",
        joinButton: "Join Us",
      },

      timeline: [
        {
          id: 1,
          label: "THE IDEA",
          description: "Build and test under one roof.",
        },
        {
          id: 2,
          label: "THE TEAM",
          description: "Four founders, four strengths.",
        },
        {
          id: 3,
          label: "THE FIRST PROJECTS",
          description: "Turning ideas into real products.",
        },
        {
          id: 4,
          label: "WHAT'S NEXT",
          description: "Your product. Our next challenge.",
        },
      ],

      team: {
        eyebrow: "02 · THE FOUR A'S",
        title: (
          <>
            Meet the <span>team</span>
          </>
        ),
        description: "Four minds. Different strengths. One shared vision.",
        contact: "Contact",
        status: "4LPHA Team",
      },
    },

    ar: {
      story: {
        eyebrow: "01 · قصتنا",
        title: (
          <>
            لماذا أصبح <span>4</span> هو 4Lpha؟
          </>
        ),
        description:
          "أربعة أصدقاء من الإسكندرية لاحظوا مشكلة متكررة: منتجات تُطلق بسرعة، لكنها لا تصمد طويلاً. قررنا الجمع بين التطوير والاختبار داخل فريق واحد، لتكون الجودة جزءاً من عملية البناء منذ البداية، وليست مجرد خطوة أخيرة.",
        joinText: "حابب تكون جزء من اللي جاي؟",
        joinButton: "انضم إلينا",
      },

      timeline: [
        {
          id: 1,
          label: "الفكرة",
          description: "التطوير والاختبار تحت سقف واحد.",
        },
        {
          id: 2,
          label: "الفريق",
          description: "أربعة مؤسسين، وأربع نقاط قوة.",
        },
        {
          id: 3,
          label: "أول المشروعات",
          description: "تحويل الأفكار إلى منتجات حقيقية.",
        },
        {
          id: 4,
          label: "الخطوة القادمة",
          description: "منتجك هو التحدي القادم.",
        },
      ],

      team: {
        eyebrow: "02 · FOUR A'S",
        title: (
          <>
            تعرف على <span>الفريق</span>
          </>
        ),
        description: "أربع عقول، مهارات مختلفة، ورؤية واحدة.",
        contact: "تواصل",
        status: "فريق 4LPHA",
      },
    },
  };

  const currentContent = content[isArabic ? "ar" : "en"];

  return (
    <main className="about-page starfield-bg" dir={isArabic ? "rtl" : "ltr"}>
      {/* ==========================================
          Section 01 - Our Story
      ========================================== */}

      <motion.section
        className="about-section about-story-section "
        initial={{ opacity: 0, y: 35 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <AboutStory content={currentContent.story} />

        <AboutTimeline items={currentContent.timeline} />
        <div className="about-story-join">
          <span>{currentContent.story.joinText}</span>

          <button
            className="neon-button"
            onClick={() => router.push("/join-us")}
          >
            {currentContent.story.joinButton}
            <ArrowUpRight size={16} />
          </button>
        </div>
      </motion.section>

      {/* ==========================================
          Section 02 - Meet the Team
      ========================================== */}

      <section className="about-section about-team-section">
        <motion.div
          className="about-section-heading"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
        >
          <span className="about-eyebrow">{currentContent.team.eyebrow}</span>

          <h2 className="about-heading">{currentContent.team.title}</h2>

          <p className="about-section-description">
            {currentContent.team.description}
          </p>
        </motion.div>

        {/* Founder Cards */}
        <div className="about-team-grid">
          {FOUNDERS.map((founder, index) => (
            <motion.div
              className="about-team-item"
              key={founder.id}
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.55,
                delay: index * 0.12,
                ease: "easeOut",
              }}
            >
              <ProfileCard
                name={founder.name}
                title={founder.title}
                handle={founder.handle}
                avatarUrl={founder.avatarUrl}
                whatsappUrl={founder.whatsappUrl}
                linkedinUrl={founder.linkedinUrl}
                email={founder.email}
                status={currentContent.team.status}
                radius={16}
                holo={0.65}
                glare={0.45}
                tiltStrength={9}
                parallax={5}
                enableTilt
                intro={false}
                showUserInfo
              />
            </motion.div>
          ))}
        </div>
      </section>
    </main>
  );
}
