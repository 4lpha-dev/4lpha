"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Send } from "lucide-react";

import { useLanguage } from "@/context/LanguageContext";

export default function ContactFormCard() {
  const { language } = useLanguage();
  const isArabic = language === "ar";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    service: "",
    projectType: "",
    message: "",
  });

  const [countryCode, setCountryCode] = useState("+20");
  const [status, setStatus] = useState("");
  const [statusType, setStatusType] = useState("info");
  const [fieldErrors, setFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const content = {
    badge: isArabic ? "ابدأ مشروعك" : "START A PROJECT",

    title: isArabic ? "أخبرنا عن فكرتك" : "Let's Talk About Your Project",

    description: isArabic
      ? "املأ النموذج وسنتواصل معك لمناقشة التفاصيل والخطوات القادمة. مع مراعاة السرية التامة لأفكارك وبياناتك التجارية، ولن نكشف أو نشارك تفاصيل مشروعك مع أي طرف ثالث."
      : "Fill out the form and tell us what you have in mind. Let's build something great together. Your ideas and business information will remain strictly confidential, and we will never disclose or share your project details with any third party.",

    namePlaceholder: isArabic ? "الاسم بالكامل" : "Your full name",

    emailPlaceholder: isArabic ? "البريد الإلكتروني" : "you@example.com",

    phonePlaceholder: isArabic ? "رقم الهاتف" : "Phone number",

    servicePlaceholder: isArabic ? "اختر الخدمة" : "Select a service",

    projectTypePlaceholder: isArabic
      ? "اختر نوع المشروع"
      : "Select project type",

    messagePlaceholder: isArabic
      ? "أخبرنا المزيد عن فكرتك أو مشروعك..."
      : "Tell us more about your idea or project...",

    countries: [
      { value: "+20", label: "🇪🇬 مصر (+20)" },
      
    ],

    services: [
      {
        value: "web-design",
        label: isArabic ? "تصميم المواقع الإلكترونية" : "Website Design",
      },
      {
        value: "mobile-apps",
        label: isArabic
          ? "برمجة تطبيقات الهاتف الجوال"
          : "Mobile App Development",
      },
      {
        value: "digital-marketing",
        label: isArabic
          ? "خدمات التسويق الإلكتروني"
          : "Digital Marketing Services",
      },
      {
        value: "seo",
        label: isArabic
          ? "تهيئة الموقع في محركات البحث"
          : "Search Engine Optimization (SEO)",
      },
      {
        value: "ecommerce",
        label: isArabic
          ? "تصميم وتطوير المتاجر الإلكترونية"
          : "E-commerce Design & Development",
      },
      {
        value: "hosting",
        label: isArabic ? "استضافة المواقع الإلكترونية" : "Website Hosting",
      },
      {
        value: "crm",
        label: "CRM",
      },
      {
        value: "odoo",
        label: "ODOO ERP",
      },
      {
        value: "branding",
        label: isArabic
          ? "تصميم الهوية التجارية للشركات"
          : "Corporate Branding & Identity",
      },
      {
        value: "custom-web",
        label: isArabic ? "برمجة خاصة لمواقع الويب" : "Custom Web Development",
      },
      {
        value: "content-writing",
        label: isArabic
          ? "كتابة المحتوى والمقالات"
          : "Content & Article Writing",
      },
      {
        value: "technical-support",
        label: isArabic ? "الدعم الفني" : "Technical Support",
      },
    ],

    projectTypes: [
      {
        value: "website",
        label: isArabic ? "موقع إلكتروني" : "Website",
      },
      {
        value: "mobile-app",
        label: isArabic ? "تطبيق موبايل" : "Mobile Application",
      },
      {
        value: "online-store",
        label: isArabic ? "متجر إلكتروني" : "Online Store",
      },
      {
        value: "custom-software",
        label: isArabic ? "برمجة خاصة" : "Custom Software",
      },
      {
        value: "crm-erp",
        label: "CRM / ERP",
      },
      {
        value: "other",
        label: isArabic ? "أخرى" : "Other",
      },
    ],

    submit: isArabic ? "إرسال الرسالة" : "Send Your Message",
    submitting: isArabic ? "جارٍ الإرسال..." : "Sending...",

    note: isArabic
      ? "سنستخدم بياناتك للرد على طلب مشروعك فقط."
      : "Your details will only be used to respond to your project request.",
    success: isArabic
      ? "تم استلام طلب مشروعك بنجاح."
      : "Your project request has been received successfully.",
    validation: isArabic
      ? "يرجى مراجعة الحقول المحددة."
      : "Please review the highlighted fields.",
    rateLimit: isArabic
      ? "تم إرسال عدد كبير جدًا من الطلبات. يرجى المحاولة مرة أخرى لاحقًا."
      : "Too many requests. Please try again later.",
    serverError: isArabic
      ? "تعذر إرسال الطلب حاليًا. يرجى المحاولة مرة أخرى لاحقًا."
      : "We could not process your request. Please try again later.",
    networkError: isArabic
      ? "تعذر الاتصال بالخادم. تحقق من الإنترنت ولم تُفقد بياناتك."
      : "Could not connect to the server. Check your connection; your form data is still here.",
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFieldErrors((prev) => {
      if (!prev[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });
    setStatus("");
  };

  const validateForm = (payload) => {
    const errors = {};

    if (payload.name.trim().length < 2) {
      errors.name = isArabic
        ? ["يجب أن يحتوي الاسم على حرفين على الأقل."]
        : ["Name must contain at least 2 characters."];
    }

    if (payload.email.trim().length > 254 ||
     !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email.trim())) {
      errors.email = isArabic
        ? ["يرجى إدخال بريد إلكتروني صالح."]
        : ["Invalid email address."];
    }

    if (!/^\+[1-9]\d{1,14}$/.test(payload.phone)) {
      errors.phone = isArabic
        ? ["يرجى إدخال رقم هاتف دولي صالح."]
        : ["Enter a valid international phone number."];
    }

    if (!payload.service) {
      errors.service = isArabic
        ? ["يرجى اختيار الخدمة."]
        : ["Service is required."];
    }

    if (!payload.projectType) {
      errors.projectType = isArabic
        ? ["يرجى اختيار نوع المشروع."]
        : ["Project type is required."];
    }

    if (payload.message.trim().length < 20 || payload.message.trim().length > 5000) {
      errors.message = isArabic
        ? ["يجب أن يحتوي وصف المشروع على 20 إلى 5000 حرف."]
        : ["Message must contain between 20 and 5000 characters."];
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    const normalizedPhone = `${countryCode}${formData.phone.replace(/[^\d]/g, "")}`;
    const payload = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: normalizedPhone,
      service: formData.service,
      projectType: formData.projectType,
      message: formData.message.trim(),
    };

    const errors = validateForm(payload);
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setStatusType("error");
      setStatus(content.validation);
      return;
    }

    setIsSubmitting(true);
    setStatus("");

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch("/api/project-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      let result;
      try {
        result = await response.json();
      } catch {
        throw new Error("Invalid JSON response");
      }

      if (response.status === 201 && result?.success) {
        setFieldErrors({});
        setStatusType("success");
        setStatus(content.success);
        setFormData({
          name: "",
          email: "",
          phone: "",
          service: "",
          projectType: "",
          message: "",
        });
        setCountryCode("+20");
      } else if (response.status === 400 && result?.errors) {
        setFieldErrors(result.errors);
        setStatusType("error");
        setStatus(content.validation);
      } else if (response.status === 429) {
        setStatusType("error");
        setStatus(content.rateLimit);
      } else if (response.status >= 500) {
        setStatusType("error");
        setStatus(content.serverError);
      } else {
        throw new Error("Unexpected API response");
      }
    } catch (error) {
      setStatusType("error");
      setStatus(error?.name === "AbortError" ? content.serverError : content.networkError);
    } finally {
      window.clearTimeout(timeoutId);
      setIsSubmitting(false); 
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#23445C]/80 bg-[#091A2B]/80 px-4 py-3 text-sm text-white outline-none transition-all duration-300 placeholder:text-slate-600 focus:border-[#00A6BD] focus:bg-[#102238] focus:shadow-[0_0_15px_rgba(0,213,232,0.07)]";

  const fieldClass = (fieldName) =>
    `${inputClass} ${fieldErrors[fieldName] ? "border-red-400 focus:border-red-400" : ""}`;

  const selectClass = (value, fieldName) =>
    `${fieldClass(fieldName)} appearance-none ${value ? "text-white" : "text-slate-500"}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 35 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
      dir={isArabic ? "rtl" : "ltr"}
      className="contact-info-card relative h-full overflow-hidden rounded-[24px] border border-[#23445C] bg-[#0D1830] p-6 shadow-[0_0_35px_rgba(0,229,255,0.06)] sm:p-8 lg:p-9"
    >
      {/* Subtle grid background. */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage: `
            linear-gradient(rgba(0,229,255,0.08) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,229,255,0.08) 1px, transparent 1px)
          `,
          backgroundSize: "65px 65px",
        }}
      />

      <div className="relative z-10">
        {/* Header badge. */}
        <div className="mb-5">
          <span className="inline-flex items-center gap-2 rounded-md border border-[#00A6BD]/30 bg-[#00A6BD]/10 px-4 py-2 font-mono text-[10px] font-semibold tracking-wider text-[#00D5E8] sm:text-xs">
            <span className="h-5 w-5 animate-pulse rounded-full bg-[#00D5E8]" />
            {content.badge}
          </span>
        </div>

        {/* Heading. */}
        <div className="mb-7">
          <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            {content.title}
          </h2>

          <p className="mt-3 text-sm leading-7 text-slate-400">
            {content.description}
          </p>
        </div>

        {/* Contact form. */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name and Email. */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label htmlFor="contact-name" className="sr-only">
                {content.namePlaceholder}
              </label>

              <input
                id="contact-name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder={content.namePlaceholder}
                required
                autoComplete="name"
                className={fieldClass("name")}
              />
              {fieldErrors.name && (
                <p className="mt-2 text-xs text-red-300">{fieldErrors.name[0]}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="sr-only">
                {content.emailPlaceholder}
              </label>

              <input
                id="contact-email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder={content.emailPlaceholder}
                required
                autoComplete="email"
                className={fieldClass("email")}
                dir="ltr"
              />
              {fieldErrors.email && (
                <p className="mt-2 text-xs text-red-300">{fieldErrors.email[0]}</p>
              )}
            </div>
          </div>

          {/* Phone and Service. */}

          {/* Phone with country code. */}
          <div>
            <label htmlFor="contact-phone" className="sr-only">
              {content.phonePlaceholder}
            </label>

            <div className="flex flex-col gap-2 sm:flex-row" dir="ltr">
              {/* Country Code */}
              <select
                aria-label={
                  isArabic ? "اختر كود الدولة" : "Select country code"
                }
                value={countryCode}
                onChange={(e) => setCountryCode(e.target.value)}
                className={`
        ${inputClass}
        w-full shrink-0 cursor-pointer px-3 text-sm
        sm:w-[45%]
      `}
              >
                {content.countries.map((country, index) => (
                  <option
                    key={`${country.label}-${index}`}
                    value={country.value}
                    className="bg-[#0D1830] text-white"
                  >
                    {country.label}
                  </option>
                ))}
              </select>

              {/* Phone Number */}
              <input
                id="contact-phone"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder={content.phonePlaceholder}
                autoComplete="tel-national"
                className={`${fieldClass("phone")} min-w-0 flex-1`}
                dir="ltr"
              />
            </div>
            {fieldErrors.phone && (
              <p className="mt-2 text-xs text-red-300">{fieldErrors.phone[0]}</p>
            )}
          </div>

          {/* Service - Full Width. */}
          <div>
            <label htmlFor="contact-service" className="sr-only">
              {content.servicePlaceholder}
            </label>

            <select
              id="contact-service"
              name="service"
              value={formData.service}
              onChange={handleChange}
              required
              className={selectClass(formData.service, "service")}
            >
              <option value="" disabled className="bg-[#0D1830]">
                {content.servicePlaceholder}
              </option>

              {content.services.map((service) => (
                <option
                  key={service.value}
                  value={service.value}
                  className="bg-[#0D1830] text-white"
                >
                  {service.label}
                </option>
              ))}
            </select>
            {fieldErrors.service && (
              <p className="mt-2 text-xs text-red-300">{fieldErrors.service[0]}</p>
            )}
          </div>

          {/* Project Type. */}
          <div>
            <label htmlFor="contact-project-type" className="sr-only">
              {content.projectTypePlaceholder}
            </label>

            <select
              id="contact-project-type"
              name="projectType"
              value={formData.projectType}
              onChange={handleChange}
              className={selectClass(formData.projectType, "projectType")}
            >
              <option value="" disabled className="bg-[#0D1830]">
                {content.projectTypePlaceholder}
              </option>

              {content.projectTypes.map((type) => (
                <option
                  key={type.value}
                  value={type.value}
                  className="bg-[#0D1830] text-white"
                >
                  {type.label}
                </option>
              ))}
            </select>
            {fieldErrors.projectType && (
              <p className="mt-2 text-xs text-red-300">{fieldErrors.projectType[0]}</p>
            )}
          </div>

          {/* Project description. */}
          <div>
            <label htmlFor="contact-message" className="sr-only">
              {content.messagePlaceholder}
            </label>

            <textarea
              id="contact-message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              placeholder={content.messagePlaceholder}
              required
              rows={4}
              className={`${fieldClass("message")} min-h-30 resize-y leading-relaxed`}
            />
            {fieldErrors.message && (
              <p className="mt-2 text-xs text-red-300">{fieldErrors.message[0]}</p>
            )}
          </div>

          {/* Submission status. */}
          {status && (
            <p
              role="status"
              aria-live="polite"
              className={`rounded-xl border p-3 text-xs leading-relaxed ${
                statusType === "success"
                  ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
                  : statusType === "error"
                    ? "border-red-400/30 bg-red-400/10 text-red-300"
                    : "border-[#00A6BD]/30 bg-[#00A6BD]/10 text-[#00D5E8]"
              }`}
            >
              {status}
            </p>
          )}

          {/* Submit button. */}
          <motion.button
            type="submit"
            whileHover={isSubmitting ? undefined : { scale: 1.015 }}
            whileTap={isSubmitting ? undefined : { scale: 0.98 }}
            disabled={isSubmitting}
            className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#00D5E8] px-6 py-4 text-sm font-bold text-[#02090D] transition-all duration-300 hover:bg-[#00A6BD] hover:shadow-[0_0_25px_rgba(0,213,232,0.18)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? content.submitting : content.submit}

            <Send
              size={17}
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </motion.button>

          <p className="text-center text-[11px] leading-relaxed text-slate-500">
            {content.note}
          </p>
        </form>
      </div>
    </motion.div>
  );
}
