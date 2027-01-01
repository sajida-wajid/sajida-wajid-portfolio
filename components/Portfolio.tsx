"use client";

/*
 * Sajida Wajid — Swift Code Studio portfolio (standalone Next.js version).
 * Sections: Home, About, Services, Portfolio (+ Portfolio Detail dialog),
 * Resume, Work Experience, Contact. The contact form posts to
 * /api/inquiries, which saves into your PostgreSQL (Neon) database and
 * emails you instantly (Resend); read messages at /admin too.
 * WhatsApp buttons appear automatically when NEXT_PUBLIC_WHATSAPP_NUMBER
 * is set (see .env.example / README) and stay hidden until then.
 * Images use next/image (right-sized AVIF/WebP, lazy below the fold,
 * hero preloaded) and live in /public/images — swap a file to change one.
 */
import { useEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import {
  ArrowRight, ArrowUp, ArrowUpRight, Briefcase,
  Check, CheckCircle2, ChevronDown, ChevronUp, Code, Download, Globe, LayoutGrid,
  Sparkles,
  GraduationCap, LayoutDashboard, Lightbulb, Linkedin, Mail, MapPin,
  Menu, MessageCircle, Palette, PenTool, Send, ShieldCheck, X,
} from "lucide-react";
import CoverTile from "./CoverTile";
import { HAS_WHATSAPP, whatsappDisplay, whatsappLink } from "@/lib/site";

/* Portfolio Detail dialog: separate chunk, downloaded only when a project
   is opened, so the first load ships less JavaScript. */
const ProjectDetail = dynamic(() => import("./ProjectDetail"), {
  ssr: false,
  loading: () => null,
});
const haulingImg = "/images/behance/hauling-ops.webp";
const simpsonsImg = "/images/behance/simpsons-tree.webp";
const roomrestImg = "/images/behance/roomrest.webp";
const stationeryImg = "/images/behance/stationery.webp";
const careDentalImg = "/images/behance/care-dental.webp";
const dentistWestImg = "/images/behance/dentist-west.webp";
const aatmaImg = "/images/behance/aatma.webp";
const sandovalImg = "/images/behance/sandoval.webp";
const finalYearImg = "/images/behance/final-year.webp";
const arabianImg = "/images/behance/arabian-pillar.webp";
const ayeshaAtelierImg = "/images/behance/ayesha-atelier.webp";
const socialBannerImg = "/images/behance/social-media-banner.webp";
const vectorArtImg = "/images/behance/vector-art-editing.webp";
const vectorDesignImg = "/images/behance/vector-design-illustrator.webp";
const travelingImg = "/images/behance/social-media-traveling.webp";
const pocketVectorImg = "/images/behance/pocket-vector.webp";
const cartoonCharacterImg = "/images/behance/cartoon-character.webp";
const carDesignImg = "/images/behance/car-design-vector.webp";
const dogCharacterImg = "/images/behance/dog-character.webp";
const characterBuildImg = "/images/behance/character-build.webp";
const luxuryLogoImg = "/images/behance/luxury-metallic-logo.webp";
const coffeeLogoImg = "/images/behance/coffee-logo.webp";
const tshirtMockupImg = "/images/behance/text-tshirt-mockup.webp";
const roseWaterImg = "/images/behance/rose-water-spray.webp";
const sajoraPosterImg = "/images/sajora/poster.webp";
const sajoraCoverImg = "/images/sajora/cover.webp";
const sajoraPosImg = "/images/sajora/pos.webp";
const sajoraDashboardImg = "/images/sajora/dashboard.webp";
const sajoraAccountingImg = "/images/sajora/accounting.webp";
const sajoraReportsImg = "/images/sajora/reports.webp";
const sajoraAiImg = "/images/sajora/ai.webp";
const sajoraMobileImg = "/images/sajora/mobile.webp";
const sajoraFbrImg = "/images/sajora/fbr.webp";
const heroPortraitImg = "/images/ai/hero-girl-900.webp";
const experienceImg = "/images/ai/about-girl-900.webp";
const logoIcon = "/images/brand/logo-icon.webp";
const logoFull = "/images/brand/logo-full.webp";
const favicon512 = "/images/brand/favicon-512.png";
const favicon180 = "/images/brand/favicon-180.png";
const cvPdf = "/Sajida-Wajid-CV.pdf";

const EMAIL = "sajidawajid867@gmail.com";
const LINKEDIN = "https://www.linkedin.com/in/sajida-wajid/";
const BEHANCE = "https://www.behance.net/SWGraphicDesigner";
const ARABIAN_PILLAR = "https://arabianpillar.com.sa/";

/* ---------- logo: her own S/code-bracket mark, recoloured blue -> hot pink ---------- */
function LogoMark({ size = 44 }: { size?: number }) {
  return (
    <Image src={logoIcon} width={902} height={828} sizes={`${size}px`} alt="Sajida Wajid — SwiftCode logo"
      className="logo-mark shrink-0 object-contain" style={{ width: size, height: size }} />
  );
}

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="leading-none">
        <span className="font-display block text-[20px] font-black tracking-[0.02em] uppercase whitespace-nowrap">
          Sajida <span style={{ color: "var(--accent)" }}>Wajid</span>
        </span>
        {!compact && (
          <span className="mt-1 block text-[9px] font-bold tracking-[0.34em] uppercase" style={{ color: "var(--faint)" }}>
            Swift Code Studio
          </span>
        )}
      </span>
    </span>
  );
}

/* ---------- scroll reveal ----------
   Root-cause fix (owner: "scroll krti to animations nhi ho rhi"):
   1. Observers used to start during the 3s loader, so elements revealed
      behind the loader. Now nothing observes until the loader finishes
      (body.ready / "sw:ready").
   2. rootMargin was +12% bottom, which EXPANDS the viewport — reveals fired
      before the element was visible and the transition was over by the time
      she scrolled to it. Now -12%: the element must be properly inside the
      viewport, so she sees the whole animation.
   3. Gallery cards used a mount-time keyframe, finished long before scroll.
      They now use this same scroll reveal.
   One shared manager: IntersectionObserver + scroll/resize/orientation
   fallback + interval safety net, so content can never stay invisible. */
type RevealEntry = { el: HTMLElement; done: () => void };
const revealPending = new Set<RevealEntry>();
let revealIO: IntersectionObserver | null = null;
let revealListening = false;

function revealCheck() {
  if (!document.body.classList.contains("ready")) return;
  const vh = window.innerHeight || document.documentElement.clientHeight;
  revealPending.forEach((entry) => {
    const r = entry.el.getBoundingClientRect();
    if (r.bottom <= 0) {
      /* Already scrolled past (anchor jump): show instantly, no transition. */
      entry.el.classList.add("in-instant");
      entry.done();
    } else if (r.top < vh * 0.86) {
      entry.done();
    }
  });
}

function revealInit() {
  if (revealListening) return;
  revealListening = true;
  if ("IntersectionObserver" in window) {
    revealIO = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) revealCheck(); }),
      { threshold: 0, rootMargin: "0px 0px -12% 0px" },
    );
  }
  window.addEventListener("scroll", revealCheck, { passive: true });
  window.addEventListener("resize", revealCheck);
  window.addEventListener("orientationchange", () => setTimeout(revealCheck, 250));
  window.addEventListener("sw:ready", revealCheck);
  /* Safety net: even if IO/scroll events misbehave in the shell iframe,
     anything in view is revealed within a second — never stuck hidden. */
  window.setInterval(revealCheck, 900);
}

function onVisible(el: HTMLElement, cb: () => void): () => void {
  revealInit();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cb(); return () => {}; }
  let fired = false;
  const entry: RevealEntry = {
    el,
    done: () => {
      if (fired) return;
      fired = true;
      revealPending.delete(entry);
      revealIO?.unobserve(el);
      cb();
    },
  };
  revealPending.add(entry);
  revealIO?.observe(el);
  /* Check on the next frames too (filter changes mount cards already in view). */
  requestAnimationFrame(() => requestAnimationFrame(revealCheck));
  return () => { revealPending.delete(entry); revealIO?.unobserve(el); };
}

function Reveal({ children, className = "", delay = 0, variant = "" }: { children: ReactNode; className?: string; delay?: number; variant?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    return onVisible(el, () => el.classList.add("in"));
  }, []);
  return (
    <div ref={ref} className={`reveal ${variant} ${className}`} style={{ "--d": `${delay}ms` } as CSSProperties}>
      {children}
    </div>
  );
}

/* ---------- animated counter to a real value, counts when scrolled into view ---------- */
function Counter({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [n, setN] = useState(value);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    const off = onVisible(el, () => {
      let start: number | null = null;
      const step = (t: number) => {
        if (start === null) { start = t; setN(0); }
        const k = Math.max(0, Math.min((t - start) / 1400, 1));
        setN(Math.round(value * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    return () => { off(); cancelAnimationFrame(raf); };
  }, [value]);
  return <span ref={ref}>{n}{suffix}</span>;
}

/* ---------- section eyebrow with corner brackets (reference style) ---------- */
function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="eyebrow">
      <span className="eyebrow-corner tl" aria-hidden="true" />
      <span className="eyebrow-corner tr" aria-hidden="true" />
      <span className="eyebrow-corner bl" aria-hidden="true" />
      <span className="eyebrow-corner br" aria-hidden="true" />
      {children}
    </span>
  );
}

function SectionHead({ eyebrow, title, intro }: { eyebrow: string; title: ReactNode; intro?: string }) {
  return (
    <Reveal className="text-center">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h2 className="font-display mt-5 text-4xl font-extrabold leading-tight sm:text-[56px]">{title}</h2>
      <span className="head-line mx-auto mt-6 block" aria-hidden="true" />
      {intro ? <p className="mx-auto mt-5 max-w-2xl leading-relaxed" style={{ color: "var(--dim)" }}>{intro}</p> : null}
    </Reveal>
  );
}

/* ---------- loader: logo + progress, exactly ~3s, then site opens ---------- */
function Loader({ done }: { done: boolean }) {
  return (
    <div className={`loader-veil ${done ? "done" : ""}`} aria-hidden={done} role="status" aria-label="Loading portfolio">
      <div className="px-6 text-center">
        <div className="loader-logo flex items-center justify-center">
          <Image src={logoFull} width={1255} height={1092} sizes="240px" alt="Sajida Wajid — SwiftCode logo" className="h-44 w-auto object-contain sm:h-52" />
        </div>
        <div className="loader-word mt-7 flex items-end justify-center gap-2" style={{ animationDelay: "150ms" }} aria-hidden="true">
          <span className="loader-dot" style={{ background: "#ffffff" }} />
          <span className="loader-dot" style={{ background: "var(--accent)", animationDelay: "140ms" }} />
          <span className="loader-dot" style={{ background: "#ffffff", animationDelay: "280ms" }} />
        </div>
        <p className="loader-word mt-6 text-[11px] font-bold tracking-[0.42em] uppercase" style={{ color: "var(--faint)", animationDelay: "220ms" }}>
          Swift Code Studio
        </p>
        <div className="loader-progress mx-auto mt-7" aria-hidden="true"><span /></div>
      </div>
    </div>
  );
}

/* ---------- data: real CV facts + her real Behance work ---------- */
/* The owner's section list — exactly these seven, in this order. */
const NAV = [
  { id: "home", label: "Home" }, { id: "about", label: "About" },
  { id: "services", label: "Services" }, { id: "work", label: "Portfolio" },
  { id: "resume", label: "Resume" }, { id: "experience", label: "Work Experience" },
  { id: "contact", label: "Contact" },
];
const ROLES = ["Full-Stack Developer", "Web Designer", "CS Teacher", "UI/UX Designer"];

const SERVICE_CARDS = [
  {
    icon: PenTool, title: "UI/UX Design",
    text: "Clean interfaces and brand graphics planned around real users — from first sketch to the final pixel.",
  },
  {
    icon: Lightbulb, title: "Web Development",
    text: "Fast, responsive websites and web applications in React, Laravel, PHP, Node.js and WordPress.",
  },
  {
    icon: LayoutDashboard, title: "Systems & Portals",
    text: "Data-driven systems with structured databases — booking, inventory and records that stay reliable.",
  },
];

type Work = {
  title: string; year: string; kind: "web" | "design"; note: string; href: string;
  img?: string; alt?: string; live?: string; slug?: string;
  detail?: {
    source: string; coverNote: string; features: string[]; stack: string[];
    gallery: { src: string; alt: string; label: string }[];
    video?: string; videoPoster?: string; demoUrl?: string;
  };
};

/* Every project from behance.net/SWGraphicDesigner, in profile order.
   Covers are her actual Behance cover images, owned locally as WebP.
   Only "Mockup Design in Photoshop" has no cover yet (not found in her
   Behance account, 2026-12-30) and renders as a designed tile. */
const WORK: Work[] = [
  {
    title: "SAJORA — POS & Inventory Ecosystem", year: "2027", kind: "web",
    note: "Multi-tenant POS, inventory, accounting & AI platform",
    href: "#project/sajora", slug: "sajora", img: sajoraCoverImg,
    alt: "SAJORA point-of-sale screen with a cart, coupon discount and product grid",
    detail: {
      source: "Original product by Sajida Wajid",
      coverNote: "Real screens from the SAJORA demo store.",
      features: [
        "Fast POS checkout with barcode scanning, coupons, split payments and thermal receipts",
        "Offline POS that keeps selling without internet and syncs when the connection returns",
        "Inventory ledger with batches, expiry alerts, transfers and stock counts",
        "Purchasing, suppliers, customer credit, loyalty points and gift cards",
        "Double-entry accounting with profit & loss, balance sheet and tax reports",
        "FBR Digital Invoicing — every sale is submitted to FBR (PRAL) automatically, with the FBR invoice number and QR code printed on the receipt",
        "HR, attendance and payroll with payslips",
        "BI dashboards and an AI assistant that answers questions from real store data",
        "Multi-branch, multi-tenant design with role-based permissions and audit logs",
        "200 automated tests covering sales, stock, accounting and security rules",
      ],
      stack: ["Laravel", "Vue 3", "TypeScript", "MySQL", "Redis", "Docker", "Tailwind CSS"],
      gallery: [
        { src: sajoraPosImg, alt: "SAJORA POS checkout screen", label: "POS checkout" },
        { src: sajoraDashboardImg, alt: "SAJORA dashboard with sales and stock indicators", label: "Dashboard" },
        { src: sajoraAccountingImg, alt: "SAJORA accounting overview", label: "Accounting" },
        { src: sajoraReportsImg, alt: "SAJORA business intelligence reports", label: "BI reports" },
        { src: sajoraAiImg, alt: "SAJORA AI assistant answering a sales question", label: "AI assistant" },
        { src: sajoraFbrImg, alt: "SAJORA sale detail with FBR digital invoice status and receipt showing the FBR invoice number and QR code", label: "FBR digital invoicing" },
        { src: sajoraMobileImg, alt: "SAJORA POS on a mobile phone", label: "Mobile POS" },
      ],
      video: "/videos/sajora-demo.mp4",
      videoPoster: sajoraPosterImg,
      demoUrl: "https://sajora-demo-production.up.railway.app",
    },
  },
  { title: "Hauling Ops", year: "2026", kind: "web", note: "Booking & pricing pages", href: "https://www.behance.net/gallery/260413993/Hauling-Ops", img: haulingImg, alt: "Hauling Ops project cover from Behance — pricing cards with Book Now buttons" },
  { title: "Simpsons Tree Services", year: "2026", kind: "web", note: "Service business website", href: "https://www.behance.net/gallery/260413927/Simpsons-Tree-Services", img: simpsonsImg, alt: "Simpsons Tree Services project cover from Behance" },
  { title: "RoomRest Hostel Management System", year: "2026", kind: "web", note: "Hostel booking & records system", href: "https://www.behance.net/gallery/260413775/ON-RoomRest-Hostel-Management-System", img: roomrestImg, alt: "RoomRest Hostel Management System project cover from Behance" },
  { title: "Stationery Management System", year: "2026", kind: "web", note: "Inventory & order workflow app", href: "https://www.behance.net/gallery/260413375/Stationary-Mangement-System", img: stationeryImg, alt: "Stationery Management System project cover from Behance" },
  { title: "Care For You Dental", year: "2026", kind: "web", note: "Dental clinic website", href: "https://www.behance.net/gallery/260412077/Care-For-You-Dental", img: careDentalImg, alt: "Care For You Dental project cover from Behance" },
  { title: "The Dentist West", year: "2026", kind: "web", note: "Dental practice website", href: "https://www.behance.net/gallery/260411977/The-Dentist-West", img: dentistWestImg, alt: "The Dentist West project cover from Behance" },
  { title: "Aatma-Aesthetics", year: "2026", kind: "web", note: "Aesthetics brand website", href: "https://www.behance.net/gallery/260411847/Aatma-Aesthetics", img: aatmaImg, alt: "Aatma-Aesthetics project cover from Behance" },
  { title: "A Sandoval Tree Service", year: "2026", kind: "web", note: "Service business website", href: "https://www.behance.net/gallery/260411739/A-Sandoval-tree-service", img: sandovalImg, alt: "A Sandoval Tree Service project cover from Behance" },
  { title: "Final Year Project", year: "2026", kind: "web", note: "BSCS final-year project, Hazara University", href: "https://www.behance.net/gallery/260411029/Final-Year-Project", img: finalYearImg, alt: "Final Year Project cover from Behance" },
  { title: "Arabian Pillar", year: "2026", kind: "web", note: "Live company website · Saudi Arabia", href: "https://www.behance.net/gallery/260410919/Arabian-Pillar", img: arabianImg, alt: "Arabian Pillar project cover from Behance — testimonial section of the live site", live: ARABIAN_PILLAR },
  { title: "Ayesha Atelier", year: "2026", kind: "web", note: "Atelier website", href: "https://www.behance.net/gallery/260410511/Ayesha-Atelier", img: ayeshaAtelierImg, alt: "Ayesha Atelier project cover from Behance — perfume product listings and Spring Into Style banner" },
  { title: "Social Media Banner", year: "2021", kind: "design", note: "Adobe Illustrator · advertising", href: "https://www.behance.net/gallery/131517075/Social-Media-Banner", img: socialBannerImg, alt: "Social Media Banner project cover from Behance — purple Summer Season super offer banner" },
  { title: "Vector Art and Editing — Adobe Photoshop", year: "2021", kind: "design", note: "Adobe Photoshop · social media post", href: "https://www.behance.net/gallery/131514337/Vector-Art-And-Editing-Adobe-Photoshop", img: vectorArtImg, alt: "Vector Art and Editing project cover from Behance — woman with laptop in a framed-picture room illustration" },
  { title: "Vector Design in Adobe Illustrator", year: "2021", kind: "design", note: "Adobe Illustrator · vector post", href: "https://www.behance.net/gallery/131513159/Vector-Design-In-Adobe-Illustrator", img: vectorDesignImg, alt: "Vector Design in Adobe Illustrator project cover from Behance — woman in a black-and-white striped hat illustration" },
  { title: "Social Media Post — Traveling Design", year: "2021", kind: "design", note: "Adobe Illustrator · typography", href: "https://www.behance.net/gallery/131512273/Social-Media-Post-Traveling-Design", img: travelingImg, alt: "Social Media Post Traveling Design project cover from Behance — yellow and black travel sale poster" },
  { title: "Make a Pocket Vector Design", year: "2021", kind: "design", note: "Adobe Illustrator · character design", href: "https://www.behance.net/gallery/131511559/Make-a-Pocket-Vector-Design", img: pocketVectorImg, alt: "Make a Pocket Vector Design project cover from Behance — panda peeking out of a blue pocket" },
  { title: "Cartoon Character in Illustrator & Photoshop", year: "2021", kind: "design", note: "Photoshop · character design", href: "https://www.behance.net/gallery/131510731/Create-a-Cartoon-Character-In-Illustrator-And-photoshop", img: cartoonCharacterImg, alt: "Cartoon Character project cover from Behance — illustrated girl holding flowers beside a forest path" },
  { title: "Car Design in Vector", year: "2021", kind: "design", note: "Vector illustration", href: "https://www.behance.net/gallery/131500083/Car-Design-In-vector", img: carDesignImg, alt: "Car Design in Vector project cover from Behance — red sports car vector illustration" },
  { title: "Dog Character Build in Vector", year: "2021", kind: "design", note: "Adobe Illustrator · character design", href: "https://www.behance.net/gallery/131498659/Dog-Character-Build-In-Vector", img: dogCharacterImg, alt: "Dog Character Build in Vector project cover from Behance — black-and-white bulldog illustration" },
  { title: "Character Build in Adobe Illustrator", year: "2021", kind: "design", note: "Photoshop · character design", href: "https://www.behance.net/gallery/131385051/Character-Build-In-Adobe-Illustrator", img: characterBuildImg, alt: "Character Build in Adobe Illustrator project cover from Behance — white-haired character in an underwater scene" },
  { title: "Luxury Metallic 3D Wall Logo Mockup", year: "2021", kind: "design", note: "Photoshop · logo mockup", href: "https://www.behance.net/gallery/131242433/Luxury-Metallic-3D-Wall-Logo-Mockup", img: luxuryLogoImg, alt: "Luxury Metallic 3D Wall Logo Mockup project cover from Behance — silver company logo on a white brick wall" },
  { title: "3D Coffee Logo Mockup", year: "2021", kind: "design", note: "Photoshop · brand identity", href: "https://www.behance.net/gallery/131242167/3D-Coffee-Logo-Mockup", img: coffeeLogoImg, alt: "3D Coffee Logo Mockup project cover from Behance — Coffee Shop sign with steaming cup logo" },
  { title: "3D Text & T-Shirt Mockup Design", year: "2021", kind: "design", note: "Adobe Illustrator · typography", href: "https://www.behance.net/gallery/131193373/I-will-create-a-3D-text-and-T-shit-Mockup-Design", img: tshirtMockupImg, alt: "3D Text and T-Shirt Mockup Design project cover from Behance — printed hoodie mockup" },
  { title: "Rose Water Spray Bottle Mockup Design", year: "2021", kind: "design", note: "Photoshop · packaging", href: "https://www.behance.net/gallery/131193003/Rose-Water-Spray-Bottle-Mockup-Design", img: roseWaterImg, alt: "Rose Water Spray Bottle Mockup Design project cover from Behance — spray bottles with a white rose" },
  { title: "Mockup Design in Photoshop", year: "2021", kind: "design", note: "Photoshop · product mockup", href: "https://www.behance.net/gallery/131038553/Mockup-Design-In-PhotoShop" },
];

const FEATURED = [
  {
    headline: "A Complete Retail Operating System",
    title: "Project - SAJORA POS & Inventory Ecosystem",
    text: "SAJORA is my own multi-tenant retail platform: POS, inventory, purchasing, CRM, double-entry accounting, HR and payroll, BI reports and an AI assistant — including an offline POS that keeps selling when the internet drops, and FBR Digital Invoicing that submits every sale to FBR (PRAL) automatically with the FBR invoice number and QR code on the receipt. Built with Laravel, Vue 3 and TypeScript, and verified by 200 automated tests.",
    tag: "Web Application", img: sajoraCoverImg,
    alt: "SAJORA point-of-sale screen with a cart, coupon discount and product grid",
    href: "#project/sajora",
  },
  {
    headline: "Live Company Website, Built For Trust",
    title: "Project - Arabian Pillar",
    text: "A live company website for Arabian Pillar in Saudi Arabia — services, projects and client proof presented clearly, deployed and running for real visitors today.",
    tag: "Web Development", img: arabianImg,
    alt: "Arabian Pillar Company website cover from Behance",
    href: "https://www.behance.net/gallery/260410919/Arabian-Pillar", live: ARABIAN_PILLAR,
  },
  {
    headline: "Booking Systems With Structured Data",
    title: "Project - RoomRest Hostel System",
    text: "My BSCS final-year project at Hazara University: hostel booking with student and room records, built on a structured database design that keeps every record in its place.",
    tag: "Web Application", img: roomrestImg,
    alt: "RoomRest Hostel Management System cover from Behance",
    href: "https://www.behance.net/gallery/260413775/ON-RoomRest-Hostel-Management-System",
  },
  {
    headline: "Interfaces Designed To Convert",
    title: "Project - Hauling Ops",
    text: "Booking and pricing pages designed so a visitor can compare plans and book in a few taps — clear pricing cards, honest hierarchy, mobile-first layout.",
    tag: "UI Design", img: haulingImg,
    alt: "Hauling Ops project cover from Behance — pricing cards with Book Now buttons",
    href: "https://www.behance.net/gallery/260413993/Hauling-Ops",
  },
];

const EXPERIENCE = [
  { role: "Computer Science Teacher (Part-time)", org: "Government Higher Secondary School", place: "Mansehra, Pakistan", period: "Oct 2022 — Present", detail: "Teaching Computer Science to Grades 11–12." },
  { role: "Independent Full-Stack Developer", org: "Swift Code (self-employed)", place: "Mansehra, Pakistan · Remote clients", period: "Nov 2022 — Present", detail: "Building websites and data-driven web applications for remote clients under my own practice, Swift Code." },
  { role: "Senior Web Developer (Remote)", org: "Muhammad Shaeen Carpentry", place: "Sharjah, United Arab Emirates", period: "May 2023 — Jan 2025", detail: "Remote web development for a company based in Sharjah, UAE." },
  { role: "Web Developer Intern", org: "Web development team", place: "Islamabad, Pakistan", period: "Mar 2021 — Jul 2021", detail: "Web development internship in Islamabad, Pakistan." },
];

const EDUCATION = [
  { title: "BSCS — Computer Science", org: "Hazara University, Mansehra", period: "2016 — 2021", note: "Final-year project: RoomRest Hostel Management System" },
  { title: "Web Development", org: "HKUST", period: "2021", note: "Certification" },
  { title: "WordPress & Hosting", org: "Coursera Project Network", period: "2022", note: "Certification" },
  { title: "Advanced Graphics Designing", org: "Digital Flare", period: "2021", note: "Certification" },
  { title: "Remote Developer Award", org: "XABTA", period: "2022", note: "Award" },
];

const SKILL_BARS = [
  { name: "React & JavaScript", pct: 90 },
  { name: "Laravel & PHP", pct: 88 },
  { name: "HTML / CSS / Tailwind", pct: 95 },
  { name: "MySQL & Database Design", pct: 85 },
  { name: "WordPress", pct: 90 },
  { name: "UI/UX & Graphic Design", pct: 86 },
];

const EXPERTISE = [
  "Grades 11–12 CS Teaching", "Remote Client Collaboration",
  "Clear Project Documentation", "Student Mentoring",
  "Structured Problem Solving", "Honest Scope & Timelines",
];

/* Each named skill appears in exactly one list on the page:
   Resume bars (React/JavaScript, Laravel/PHP, HTML/CSS/Tailwind, MySQL,
   WordPress, UI/UX & Graphic Design) and hero chips (Photoshop, Illustrator,
   Node.js, Python, Bootstrap, Git) never repeat each other. */

/* Download CV serves her uploaded CV-SW_Boths.pdf, copied byte-for-byte to
   assets/Sajida-Wajid-CV.pdf so it downloads as Sajida-Wajid-CV.pdf. */

/* ---------- typing role (reference hero) ---------- */
function useTyping(words: string[]) {
  const [text, setText] = useState(words[0] ?? "");
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let word = 0, char = (words[0] ?? "").length, deleting = true, timer = 0;
    const tick = () => {
      const current = words[word] ?? "";
      if (deleting) {
        char -= 1;
        if (char <= 0) { deleting = false; word = (word + 1) % words.length; }
      } else {
        char += 1;
        if (char >= (words[word] ?? "").length) deleting = true;
      }
      setText((words[word] ?? "").slice(0, Math.max(char, 0)));
      timer = window.setTimeout(tick, deleting && char === current.length ? 1700 : deleting ? 38 : 78);
    };
    timer = window.setTimeout(tick, 1700);
    return () => window.clearTimeout(timer);
  }, [words]);
  return text;
}

const SOCIALS = [
  { label: "Sajida Wajid on LinkedIn", href: LINKEDIN, icon: Linkedin },
  { label: "Sajida Wajid on Behance", href: BEHANCE, icon: Palette },
  { label: "Email Sajida Wajid", href: `mailto:${EMAIL}`, icon: Mail },
  ...(HAS_WHATSAPP
    ? [{
        label: "Chat with Sajida Wajid on WhatsApp",
        href: whatsappLink("Assalam-o-Alaikum Sajida, I found your portfolio and I would like to discuss a project."),
        icon: MessageCircle,
      }]
    : []),
  { label: "Arabian Pillar live website built by Sajida Wajid", href: ARABIAN_PILLAR, icon: Globe },
];

/* Floating WhatsApp chat button — rendered only when
   NEXT_PUBLIC_WHATSAPP_NUMBER is set, so no dead button ever shows. */
function WhatsAppFloat() {
  if (!HAS_WHATSAPP) return null;
  return (
    <a
      href={whatsappLink("Assalam-o-Alaikum Sajida, I found your portfolio and I would like to discuss a project.")}
      target="_blank" rel="noopener noreferrer"
      aria-label="Chat with Sajida Wajid on WhatsApp"
      className="whatsapp-float"
    >
      <MessageCircle size={24} strokeWidth={2.4} aria-hidden="true" />
      <span className="whatsapp-float-label">Chat on WhatsApp</span>
    </a>
  );
}

/* Aesthetic hero backdrop (owner direction): soft pink bokeh, glowing orbs
   and drifting sparkle particles on black — premium designer feel, no techy
   code rain. Self-made canvas + CSS orbs (no stock video, no licence or
   weight cost), blurred and darkened behind the content so text, chips,
   buttons and the portrait stay perfectly readable. Pauses off-screen;
   one static frame under prefers-reduced-motion; fewer particles on phones. */
function AestheticBackdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    type P = { x: number; y: number; r: number; vx: number; vy: number; a: number; hue: number; tw: number };
    let w = 0, h = 0, raf = 0, running = true, parts: P[] = [], last = performance.now();
    const seed = () => {
      const count = w < 520 ? 64 : 110;
      parts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 2 + Math.random() * (Math.random() < 0.3 ? 52 : 9),
        vx: (Math.random() - 0.5) * 0.12,
        vy: -0.05 - Math.random() * 0.22,
        a: 0.4 + Math.random() * 0.6,
        hue: Math.random(),
        tw: Math.random() * Math.PI * 2,
      }));
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = canvas.width = Math.max(320, Math.floor(r.width / 2));
      h = canvas.height = Math.max(240, Math.floor(r.height / 2));
      seed();
    };
    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        const tw = 0.72 + 0.28 * Math.sin(t / 900 + p.tw);
        const col = p.hue < 0.55 ? "255,15,94" : p.hue < 0.85 ? "255,92,143" : "255,214,228";
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
        g.addColorStop(0, `rgba(${col},${(p.a * tw).toFixed(3)})`);
        g.addColorStop(0.55, `rgba(${col},${(p.a * tw * 0.38).toFixed(3)})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    const tick = (t: number) => {
      if (!running) return;
      const dt = Math.min(50, t - last); last = t;
      for (const p of parts) {
        p.x += p.vx * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        if (p.y < -40) { p.y = h + 40; p.x = Math.random() * w; }
        if (p.x < -40) p.x = w + 40;
        if (p.x > w + 40) p.x = -40;
      }
      draw(t);
      raf = requestAnimationFrame(tick);
    };
    resize(); draw(0);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver((e) => {
      const vis = !!e[0]?.isIntersecting;
      if (vis && !running && !reduced) { running = true; last = performance.now(); raf = requestAnimationFrame(tick); }
      if (!vis) { running = false; cancelAnimationFrame(raf); }
    }, { threshold: 0.02 });
    io.observe(canvas);
    if (!reduced) raf = requestAnimationFrame(tick); else running = false;
    window.addEventListener("resize", resize);
    return () => { running = false; cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); };
  }, []);
  return (
    <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
      <span className="hero-orb hero-orb-a" />
      <span className="hero-orb hero-orb-b" />
      <span className="hero-orb hero-orb-c" />
      <span className="silk-wave silk-wave-a" />
      <span className="silk-wave silk-wave-b" />
      <canvas ref={ref} className="aesthetic-backdrop" />
    </div>
  );
}

export default function Portfolio() {
  const [loaded, setLoaded] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("home");
  const [showTop, setShowTop] = useState(false);
  const progressRef = useRef<HTMLSpanElement>(null);
  const typed = useTyping(ROLES);

  /* Favicon + touch icon from her recoloured logo mark. */
  useEffect(() => {
    const set = (rel: string, href: string, sizes?: string) => {
      let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!el) { el = document.createElement("link"); el.rel = rel; document.head.appendChild(el); }
      el.href = href; el.type = "image/png"; if (sizes) el.setAttribute("sizes", sizes);
    };
    set("icon", favicon512, "512x512");
    set("apple-touch-icon", favicon180, "180x180");
  }, []);

  useEffect(() => {
    /* Logo loader holds for a full 3 seconds; hero entrance starts as it opens.
       Scroll is locked during the loader and the page starts at the top, so no
       scroll animation can fire unseen behind the loader or from a restored
       scroll position — every reveal happens while she is looking at it. */
    if (!window.location.hash.startsWith("#project/")) window.scrollTo(0, 0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setLoaded(true);
      document.body.classList.add("ready");
      window.dispatchEvent(new Event("sw:ready"));
    }, 3000);
    return () => { clearTimeout(t); document.body.style.overflow = prevOverflow; };
  }, []);

  /* Back-to-top only appears after the hero, so it never covers hero buttons on mobile. */
  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 700);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const k = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${k})`;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-38% 0px -55% 0px" },
    );
    NAV.forEach(({ id }) => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  /* Hero chips show tools/stack NOT repeated in the Resume skill bars,
     which remain the single detailed skills presentation. */
  const chipGroups = [
    { label: "Design Tools", chips: ["Photoshop", "Illustrator"] },
    { label: "Also Build With", chips: ["Node.js", "Python", "Bootstrap", "Git"] },
  ];

  return (
    <div className="min-h-screen overflow-x-clip" style={{ background: "var(--bg)", color: "var(--text)" }}>
      <Loader done={loaded} />
      {/* pink scroll-progress line: moves as she scrolls, on every device */}
      <span ref={progressRef} className="scroll-progress" aria-hidden="true" />

      {/* ---------- header ---------- */}
      <header className="fixed inset-x-0 top-0 z-50 pt-safe" style={{ background: "rgba(16,16,18,0.97)", backdropFilter: "blur(14px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <button type="button" onClick={() => go("home")} className="text-left" aria-label="Sajida Wajid — Swift Code Studio, back to top">
            <Logo />
          </button>
          <nav aria-label="Portfolio sections" className="hidden items-center gap-6 xl:flex">
            {NAV.map((n) => (
              <button key={n.id} type="button" onClick={() => go(n.id)} className={`nav-link whitespace-nowrap text-[15px] font-semibold ${active === n.id ? "active" : ""}`}>
                {n.label}
              </button>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => go("contact")} className="btn-ghost hidden px-7 py-3 text-[15px] font-bold sm:inline-flex">
              Let&apos;s Talk
            </button>
            <button type="button" onClick={() => go("contact")} className="btn-gold hidden px-7 py-3 text-[15px] font-bold sm:inline-flex">
              Hire Me
            </button>
            <button type="button" className="btn-ghost grid h-11 w-11 place-items-center xl:hidden" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((v) => !v)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Mobile menu" className="rule-t px-4 pb-6 xl:hidden" style={{ background: "rgba(8,8,10,0.98)" }}>
            {NAV.map((n, i) => (
              <button key={n.id} type="button" onClick={() => go(n.id)} className="rule-b font-display flex w-full items-baseline justify-between py-3.5 text-left text-2xl font-extrabold" style={{ color: active === n.id ? "var(--accent)" : "var(--text)" }}>
                {n.label}
                <span className="font-mono text-xs" style={{ color: "var(--faint)" }}>0{i + 1}</span>
              </button>
            ))}
            <button type="button" onClick={() => go("contact")} className="btn-gold font-display mt-5 flex w-full items-center justify-center gap-2 py-4 text-lg font-extrabold">
              Hire Me <ArrowUpRight size={18} strokeWidth={2.6} />
            </button>
          </nav>
        )}
      </header>

      <main className="relative">
        {/* ---------- 1. home (hero) ---------- */}
        <section id="home" className="relative scroll-mt-24 overflow-hidden">
          <AestheticBackdrop />
          <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: "linear-gradient(180deg, rgba(6,6,8,0.38), rgba(6,6,8,0.22) 42%, rgba(6,6,8,0.72)), radial-gradient(720px 520px at 12% -6%, rgba(255,15,94,0.30), transparent 62%), radial-gradient(560px 420px at 96% 30%, rgba(255,15,94,0.18), transparent 60%)" }} />
          <div className="relative mx-auto max-w-7xl px-4 pt-28 pb-12 sm:px-6 lg:pt-36 lg:pb-16">
            <div className="grid items-center gap-14 lg:grid-cols-[1.12fr_0.88fr]">
              <div>
                <p className="hero-in text-lg font-semibold" style={{ "--d": "40ms", color: "var(--dim)" } as CSSProperties}>
                  Hi, I&apos;m
                </p>
                <h1 className="hero-in font-display mt-2 font-black leading-[1.08]" style={{ "--d": "120ms", fontSize: "clamp(2.7rem, 7.5vw, 4.9rem)" } as CSSProperties}>
                  Sajida Wajid
                  <span className="block min-h-[2.3em] sm:min-h-[1.15em]" style={{ color: "var(--accent)" }} aria-label={ROLES[0]}>
                    <span aria-hidden="true">{typed}</span>
                    <span className="typing-cursor" aria-hidden="true">|</span>
                  </span>
                </h1>
                <p className="hero-in mt-5 max-w-xl text-base leading-relaxed sm:text-lg" style={{ "--d": "260ms", color: "var(--dim)" } as CSSProperties}>
                  I build websites and data-driven web applications for clients in Pakistan,
                  the UAE and Saudi Arabia — and I teach Grades 11–12 how the web actually works.
                </p>

                <div className="hero-in mt-9 space-y-5" style={{ "--d": "330ms" } as CSSProperties}>
                  {chipGroups.map((g) => (
                    <div key={g.label} className="flex flex-wrap items-center gap-3">
                      <span className="w-full shrink-0 text-sm font-bold uppercase tracking-[0.08em] sm:w-32" style={{ color: "var(--faint)" }}>{g.label}</span>
                      {g.chips.map((c) => (
                        <span key={c} title={c} className="chip grid h-12 min-w-12 cursor-default place-items-center rounded-full px-4 text-[12px] font-black" style={{ background: "var(--surface)", border: "1px solid var(--border)", color: "var(--dim)" }}>
                          {c}
                        </span>
                      ))}
                    </div>
                  ))}
                </div>

                <div className="hero-in mt-10 flex flex-wrap items-center gap-4" style={{ "--d": "400ms" } as CSSProperties}>
                  <a href={cvPdf} download="Sajida-Wajid-CV.pdf" className="btn-gold inline-flex items-center gap-2.5 px-9 py-4 text-base font-bold" aria-label="Download Sajida Wajid CV (PDF)">
                    Download CV <Download size={17} strokeWidth={2.6} />
                  </a>
                  <button type="button" onClick={() => go("work")} className="btn-ghost inline-flex items-center gap-2 px-9 py-4 text-base font-bold">
                    My Portfolio
                  </button>
                  <span className="inline-flex items-center gap-2.5 text-sm font-bold" style={{ color: "var(--accent-2)" }}>
                    <span className="pulse-dot h-2.5 w-2.5 rounded-full" style={{ background: "var(--accent)" }} />
                    Available for new projects
                  </span>
                </div>
                <div className="hero-in mt-8 flex items-center gap-3" style={{ "--d": "470ms" } as CSSProperties}>
                  {SOCIALS.map((so) => (
                    <a key={so.label} href={so.href} target="_blank" rel="noopener noreferrer" aria-label={so.label} className="social-icon grid h-12 w-12 place-items-center rounded-full">
                      <so.icon size={19} />
                    </a>
                  ))}
                </div>
              </div>

              {/* Just the girl, like the original: head-to-waist portrait centred in a
                  tall arch, large pink gradient circle partly behind her, clean dark
                  background, no scene and no caption underneath. */}
              <div className="hero-in relative mx-auto w-full max-w-[420px] px-2" style={{ "--d": "220ms" } as CSSProperties}>
                <div className="floaty absolute -right-2 top-[30%] aspect-square w-[76%] rounded-full sm:-right-6" aria-hidden="true" style={{ background: "radial-gradient(circle at 32% 30%, #ff5c8f, #ff0f5e 48%, #5c0a28 108%)", opacity: 0.95 }} />
                <span className="spin-slow absolute -left-1 top-14 hidden h-24 w-24 rounded-full sm:block" aria-hidden="true" style={{ border: "2.5px dashed rgba(255,15,94,.75)" }} />
                <div className="portrait-arch relative mx-auto block w-[88%] max-w-[370px]" style={{ borderRadius: "999px 999px 22px 22px", boxShadow: "0 38px 64px -26px rgba(255,15,94,.55)", border: "1px solid rgba(255,255,255,.14)" }}>
                  <Image src={heroPortraitImg} width={900} height={1125} sizes="(max-width: 640px) 80vw, 370px" alt="Professional hijabi woman developer in a black hijab and dark blazer, arms crossed, against a clean dark background" className="aspect-[4/5] w-full object-cover" style={{ objectPosition: "center 22%" }} preload fetchPriority="high" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <AboutSection go={go} />
        {/* ---------- 3. services ---------- */}
        <section id="services" className="scroll-mt-24 py-16 sm:py-24" style={{ background: "var(--bg-2)" }}>
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <SectionHead
              eyebrow="What I Do"
              title="My Services"
              intro="Design and development under one roof — the interface your visitors see and the system behind it, planned together from the first sketch."
            />
            <div className="mx-auto mt-12 grid max-w-6xl gap-7 md:grid-cols-3">
              {SERVICE_CARDS.map((s, i) => (
                <Reveal key={s.title} delay={i * 100} variant="zoom" className="h-full">
                  <article className="service-card h-full px-8 py-12 text-center" style={{ background: "#141414", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "14px" }}>
                    <span className="inline-grid place-items-center" style={{ color: "var(--accent)" }}>
                      <s.icon size={62} strokeWidth={1.15} aria-hidden="true" />
                    </span>
                    <h3 className="font-display mt-7 text-[24px] font-extrabold uppercase tracking-wide">{s.title}</h3>
                    <p className="mx-auto mt-3 max-w-xs leading-relaxed" style={{ color: "var(--dim)" }}>{s.text}</p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <PortfolioSection go={go} />
        <ResumeSection />
        <WorkExperienceSection />
        <ContactSection />
      </main>

      {/* ---------- small footer: copyright + socials (back-to-top floats below) ---------- */}
      <footer className="rule-t pb-safe" style={{ background: "#0c0c10" }}>
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4 py-8 sm:px-6">
          <Logo compact />
          <div className="flex items-center gap-3">
            {SOCIALS.map((so) => (
              <a key={so.label} href={so.href} target="_blank" rel="noopener noreferrer" aria-label={so.label} className="social-icon grid h-11 w-11 place-items-center rounded-full">
                <so.icon size={17} />
              </a>
            ))}
          </div>
          <p className="text-sm" style={{ color: "var(--faint)" }}>© {new Date().getFullYear()} Sajida Wajid · Swift Code Studio. All rights reserved.</p>
        </div>
      </footer>

      <WhatsAppFloat />

      {/* back to top; hidden until past the hero so it never covers hero CTAs */}
      <button
        type="button" onClick={() => go("home")} aria-label="Back to top" aria-hidden={!showTop} tabIndex={showTop ? 0 : -1}
        className="dashed-ring fixed right-4 z-40 bottom-safe-offset-6 sm:right-6"
        style={{
          opacity: showTop ? 1 : 0,
          transform: showTop ? "translateY(0)" : "translateY(16px)",
          pointerEvents: showTop ? "auto" : "none",
          transition: "opacity .35s ease, transform .35s ease",
        }}
      >
        <span className="h-12 w-12"><ArrowUp size={20} strokeWidth={2.6} /></span>
      </button>
    </div>
  );
}

/* ---------- 2. about ---------- */
function AboutSection({ go }: { go: (id: string) => void }) {
  return (
    <section id="about" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: "radial-gradient(560px 420px at -6% 55%, rgba(255,15,94,0.10), transparent 62%)" }} />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        {/* Responsive order: heading/text first on phone, image below it;
            on desktop the image sits beside the text on the left. */}
        <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-14">
          <Reveal variant="from-right" delay={100} className="order-1 lg:order-2">
            <Eyebrow>Let&apos;s Know About Me</Eyebrow>
            <h2 className="font-display mt-5 text-4xl font-black sm:text-5xl">About Me</h2>
            <p className="mt-6 max-w-xl text-base leading-relaxed sm:text-lg" style={{ color: "var(--dim)" }}>
              In my career I&apos;ve worked with clients in Pakistan, a remote team in Sharjah,
              UAE, and a company in Saudi Arabia — building websites and systems that improve
              their digital presence. I also teach Computer Science to Grades 11–12, which
              keeps my work clear: if I can explain a system to a classroom, I can build it
              clearly for a client.
            </p>
            <div className="mt-9 grid max-w-lg grid-cols-2 gap-5">
              {[
                { value: 25, label: "Behance Projects" },
                { value: 3, label: "Countries Served" },
              ].map((s, i) => (
                <div key={s.label} className="lift stagger-item px-6 py-7 text-center" style={{ "--d": `${i * 130}ms`, background: "#141414", borderRadius: "12px" } as CSSProperties}>
                  <p className="font-display text-4xl font-extrabold"><Counter value={s.value} /></p>
                  <p className="mt-1.5 font-semibold" style={{ color: "var(--dim)" }}>{s.label}</p>
                </div>
              ))}
            </div>
            <h3 className="font-display mt-10 text-xl font-extrabold">My expertise includes:</h3>
            <ul className="mt-5 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
              {EXPERTISE.map((e, i) => (
                <li key={e} className="stagger-item flex items-center gap-2.5 font-semibold" style={{ color: "var(--dim)", "--d": `${i * 90}ms` } as CSSProperties}>
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full" style={{ background: "rgba(255,15,94,.16)", color: "var(--accent)" }}>
                    <Check size={12} strokeWidth={3.4} />
                  </span>
                  {e}
                </li>
              ))}
            </ul>
            <div className="mt-10 flex flex-wrap gap-4">
              <button type="button" onClick={() => go("contact")} className="btn-gold inline-flex items-center gap-2.5 px-9 py-4 text-base font-bold">
                Contact Me <ArrowUpRight size={16} strokeWidth={2.6} />
              </button>
              <button type="button" onClick={() => go("work")} className="btn-ghost inline-flex items-center gap-2 px-9 py-4 text-base font-bold">
                My Portfolio
              </button>
            </div>
          </Reveal>

          {/* Just the girl again, different pose/outfit: centred head-to-waist in
              the tall arch with the pink circle partly behind her, no scene,
              no caption underneath. */}
          <Reveal variant="from-left" className="order-2 lg:order-1">
            <div className="relative mx-auto w-full max-w-[420px] px-2">
              <div className="floaty absolute -left-2 top-[34%] aspect-square w-[72%] rounded-full sm:-left-6" aria-hidden="true" style={{ background: "radial-gradient(circle at 32% 30%, #ff5c8f, #ff0f5e 48%, #5c0a28 108%)", opacity: 0.95 }} />
              <span className="spin-slow absolute -right-1 top-14 hidden h-28 w-28 rounded-full sm:block" aria-hidden="true" style={{ border: "2.5px dashed rgba(255,15,94,.85)" }} />
              <div className="portrait-arch relative mx-auto block w-[88%] max-w-[370px]" style={{ borderRadius: "999px 999px 22px 22px", boxShadow: "0 38px 64px -26px rgba(255,15,94,.5)", border: "1px solid rgba(255,255,255,.14)" }}>
                <Image src={experienceImg} width={900} height={1125} sizes="(max-width: 640px) 80vw, 370px" alt="Professional hijabi woman in a maroon hijab and black blazer holding a notebook, against a clean dark background" className="aspect-[4/5] w-full object-cover" style={{ objectPosition: "center 20%" }} loading="lazy" />
              </div>
              <div className="absolute bottom-8 right-0 px-7 py-5 sm:px-8 sm:py-6" style={{ background: "rgba(10,10,13,.85)", backdropFilter: "blur(10px)", borderRadius: "14px 0 0 14px", border: "1px solid rgba(255,15,94,.35)" }}>
                <p className="font-display text-[36px] font-extrabold leading-none sm:text-[42px]"><Counter value={5} suffix="+Years" /></p>
                <p className="mt-2 font-semibold" style={{ color: "var(--dim)" }}>Experience</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. portfolio: featured entries + full Behance gallery ---------- */
/* Portfolio filter menu: counts are computed from WORK (all 26 projects,
   featured included) so the pill count always matches the cards shown. */
const FILTERS = [
  { id: "all", label: "All Work", icon: LayoutGrid },
  { id: "web", label: "Websites & Systems", icon: Globe },
  { id: "design", label: "Graphic Design", icon: Palette },
] as const;
type FilterId = (typeof FILTERS)[number]["id"];
const projectSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/* Detail copy uses only what the site/Behance already states about the
   project — no invented clients, dates, results or features. */
function projectDescription(w: Work): string {
  const featured = FEATURED.find((f) => f.href === w.href);
  if (featured) return featured.text;
  return `${w.note}. This ${w.kind === "web" ? "website / system" : "graphic design"} project (${w.year}) is part of Sajida Wajid's portfolio on Behance — open the full project there to see the complete presentation.`;
}

/* Original-template portfolio hover: image zooms, dark-to-pink gradient fades
   in, title/category + View Project slide up over the image, pink glow border.
   Works on hover, keyboard focus and touch press; on touch devices a soft
   bottom gradient + View Project pill stays visible as the tap affordance,
   and tapping still opens Portfolio Detail. */
function PortfolioMedia({ title, category, img, alt, tileIndex = 0, onOpen }: {
  title: string; category: string; img?: string; alt?: string; tileIndex?: number;
  onOpen: (opener: HTMLElement) => void;
}) {
  return (
    <button
      type="button"
      onClick={(e) => onOpen(e.currentTarget)}
      aria-label={`View details for ${title}`}
      className="portfolio-media block w-full text-left"
    >
      {img ? (
        <Image src={img} alt={alt ?? `${title} cover from Behance`} width={808} height={632} sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw" className="aspect-[4/3] w-full object-cover object-top" loading="lazy" />
      ) : (
        <CoverTile title={title} category={category} tileIndex={tileIndex} />
      )}
      <span className="portfolio-overlay" aria-hidden="true">
        <span className="portfolio-overlay-inner">
          <span className="label block" style={{ color: "#ffd3e2" }}>{category}</span>
          <span className="font-display mt-1.5 block text-xl font-extrabold leading-snug text-white sm:text-2xl">{title}</span>
          <span className="portfolio-view-pill">
            View Project <ArrowUpRight size={15} strokeWidth={2.8} />
          </span>
        </span>
      </span>
    </button>
  );
}

function PortfolioSection({ go }: { go: (id: string) => void }) {
  const [filter, setFilter] = useState<FilterId>("all");
  /* Owner's display rule: only 4 projects in front; the rest appear on
     "View All Projects" and "Show Less" collapses back to 4. This state is
     deliberately NOT persisted (no storage/URL), so every page refresh
     returns to All Work with just the first 4 showing. */
  const [expanded, setExpanded] = useState(false);
  const gridHeadRef = useRef<HTMLDivElement>(null);
  /* Portfolio Detail: selected project href, mirrored in the URL hash
     (#project/<slug>) so the back button closes it and links are shareable.
     Prev/next walks the current filter's projects (all 26 on All Work). */
  const [selected, setSelected] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);

  const openProject = (w: Work, opener?: HTMLElement | null) => {
    openerRef.current = opener ?? (document.activeElement as HTMLElement | null);
    setSelected(w.href);
    pushedRef.current = true;
    window.history.pushState(null, "", `#project/${w.slug ?? projectSlug(w.title)}`);
  };
  const closeProject = () => {
    /* If we pushed the hash, Back closes the detail (popstate syncs state);
       from a shared link, just clear the hash so Close never leaves the site. */
    if (pushedRef.current && window.location.hash.startsWith("#project/")) window.history.back();
    else {
      setSelected(null);
      if (window.location.hash.startsWith("#project/"))
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  };
  const featuredHrefs = new Set(FEATURED.map((f) => f.href));
  /* All Work order: the 3 featured projects (real covers) first, then the
     next project with a real cover, so the 4 in front are the strongest;
     the remaining 21 follow in Behance profile order. Category filters keep
     profile order. Detail prev/next walks this full ordered set. */
  const featuredWorks = FEATURED
    .map((f) => WORK.find((w) => w.href === f.href))
    .filter((w): w is Work => Boolean(w));
  const nextCovered = WORK.find((w) => !featuredHrefs.has(w.href) && w.img);
  const frontFour = [...featuredWorks, ...(nextCovered ? [nextCovered] : [])].slice(0, 4);
  const frontHrefs = new Set(frontFour.map((w) => w.href));
  const ordered = filter === "all"
    ? [...frontFour, ...WORK.filter((w) => !frontHrefs.has(w.href))]
    : WORK.filter((w) => w.kind === filter);
  const visible = expanded ? ordered : ordered.slice(0, 4);
  const navList = ordered;
  const stepProject = (dir: 1 | -1) => {
    setSelected((cur) => {
      if (cur === null) return cur;
      const list = navList.some((w) => w.href === cur) ? navList : WORK;
      const idx = list.findIndex((w) => w.href === cur);
      const w = list[(idx + dir + list.length) % list.length];
      if (w) window.history.replaceState(null, "", `#project/${w.slug ?? projectSlug(w.title)}`);
      return w ? w.href : cur;
    });
  };

  /* Open from a shared #project/<slug> link; back/forward stays in sync. */
  useEffect(() => {
    const syncFromHash = () => {
      const m = window.location.hash.match(/^#project\/(.+)$/);
      if (!m) { pushedRef.current = false; setSelected(null); return; }
      const found = WORK.find((w) => (w.slug ?? projectSlug(w.title)) === m[1]);
      setSelected(found ? found.href : null);
    };
    syncFromHash();
    window.addEventListener("popstate", syncFromHash);
    return () => window.removeEventListener("popstate", syncFromHash);
  }, []);

  /* While the detail is open: lock body scroll, focus the close button,
     Esc closes, arrow keys move between projects, Tab stays in the dialog. */
  useEffect(() => {
    if (selected === null) {
      openerRef.current?.focus?.();
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeProject();
      else if (e.key === "ArrowRight") stepProject(1);
      else if (e.key === "ArrowLeft") stepProject(-1);
      else if (e.key === "Tab" && panelRef.current) {
        const focusable = panelRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (!first || !last) return;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected === null]);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [selected]);

  const detail = selected !== null ? WORK.find((w) => w.href === selected) : undefined;
  const detailList = detail && navList.some((w) => w.href === detail.href) ? navList : WORK;
  const detailIdx = detail ? detailList.findIndex((w) => w.href === detail.href) : -1;
  const prevWork = detailIdx >= 0 ? detailList[(detailIdx - 1 + detailList.length) % detailList.length] : undefined;
  const nextWork = detailIdx >= 0 ? detailList[(detailIdx + 1) % detailList.length] : undefined;
  const count = (id: FilterId) => (id === "all" ? WORK.length : WORK.filter((w) => w.kind === id).length);
  const filterLabel = filter === "web" ? "Websites & Systems" : filter === "design" ? "Graphic Design" : "All Work";
  const toggleExpanded = () => {
    if (expanded) {
      /* Collapse back to 4 first, then return to the grid heading (scrolling
         before the collapse overshoots as the page shrinks) so the visitor
         is not stranded far down the now-shorter page. */
      setExpanded(false);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        gridHeadRef.current?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
          block: "start",
        });
      }));
    } else {
      setExpanded(true);
    }
  };

  return (
    <section id="work" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-24">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead
          eyebrow="My Awesome Work"
          title="My Portfolio"
          intro="With a strong foundation in full-stack development and a keen eye for design, I specialize in creating interactive, responsive websites and systems. SAJORA, my own retail platform, leads the list — followed by real client and design work from my Behance."
        />

        {/* ---- portfolio filter menu: click a category, only its work shows ---- */}
        <Reveal className="mt-10">
          <p className="mb-3 text-center text-sm font-extrabold uppercase tracking-[0.14em]" style={{ color: "var(--accent-2)" }}>
            Choose a category — only its work will show
          </p>
          <div className="filter-menu" role="group" aria-label="Filter portfolio by category">
            <div className="flex flex-wrap items-center justify-center gap-2.5 px-1 py-1">
              {FILTERS.map((f) => {
                const isActive = filter === f.id;
                return (
                  <button
                    key={f.id} type="button" aria-pressed={isActive}
                    aria-label={`Show ${f.label} (${count(f.id)} projects)`}
                    onClick={() => { setFilter(f.id); setExpanded(false); }}
                    className={`filter-pill ${isActive ? "active" : ""}`}
                  >
                    <f.icon size={17} strokeWidth={2.4} aria-hidden="true" />
                    {f.label}
                    <span className="filter-count">{count(f.id)}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <p className="mt-4 text-center text-sm font-semibold" style={{ color: "var(--faint)" }} role="status">
            Showing {visible.length} of {ordered.length} projects · {filterLabel}
            {!expanded && ordered.length > visible.length ? ` — tap View All Projects to see the remaining ${ordered.length - visible.length}` : ""}
          </p>
        </Reveal>

        {/* ---- project grid: 4 in front, View All reveals the rest ---- */}
        <div ref={gridHeadRef} className="scroll-mt-32">
          <Reveal className="mt-14 text-center" key={`head-${filter}-${expanded ? "all" : "front"}`}>
            <h3 className="font-display text-3xl font-extrabold sm:text-4xl">
              {filter === "all"
                ? expanded ? "All Projects" : "Featured Projects"
                : filterLabel}
            </h3>
            <p className="mx-auto mt-3 max-w-xl leading-relaxed" style={{ color: "var(--dim)" }}>
              {filter === "all"
                ? expanded
                  ? "All 26 projects — SAJORA first, then client websites and systems, then the graphic design work where I started."
                  : "Four highlighted projects up front — SAJORA, my POS and inventory ecosystem, a live company website, my hostel management system and booking pages. Tap View All Projects below to see all 26."
                : expanded
                  ? filter === "web"
                    ? "All 12 website and system projects, led by SAJORA and including the featured builds."
                    : "All 14 graphic design projects from my Behance — the design work where I started."
                  : `The first 4 of my ${ordered.length} ${filter === "web" ? "website and system" : "graphic design"} projects — tap View All Projects below to see the rest.`}
            </p>
          </Reveal>
        </div>

        <div id="portfolio-grid" key={filter} className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((w, i) => (
            <Reveal key={w.href} variant="zoom" delay={(i % 4) * 110} className="h-full">
            <article
              className="lift card-in flex h-full flex-col p-4"
              style={{ "--d": `${Math.min(Math.max(i - 4, 0), 8) * 70}ms`, background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "20px" } as CSSProperties}
            >
              <PortfolioMedia
                title={w.title}
                category={`${w.year} · ${w.kind === "web" ? "Web Development" : "Graphic Design"}`}
                img={w.img} alt={w.alt} tileIndex={i}
                onOpen={(opener) => openProject(w, opener)}
              />
              <div className="flex flex-1 flex-col px-2 pt-5 pb-2">
                <h4 className="font-display text-lg font-extrabold leading-snug xl:text-xl">
                  <button type="button" onClick={(e) => openProject(w, e.currentTarget)} className="link-line text-left">{w.title}</button>
                </h4>
                <p className="mt-1.5 text-sm" style={{ color: "var(--dim)" }}>{w.note}</p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {featuredHrefs.has(w.href) ? (
                    <span className="inline-flex items-center gap-1 px-3.5 py-1.5 text-xs font-extrabold text-white" style={{ background: "var(--grad)", borderRadius: "999px" }}>
                      <Sparkles size={12} strokeWidth={2.6} aria-hidden="true" /> Featured
                    </span>
                  ) : null}
                  <span className="px-3.5 py-1.5 text-xs font-extrabold" style={{ background: "rgba(255,15,94,.14)", color: "var(--accent-2)", borderRadius: "999px" }}>
                    {w.kind === "web" ? "Web Development" : "Graphic Design"}
                  </span>
                  <span className="px-3.5 py-1.5 text-xs font-extrabold" style={{ border: "1px solid var(--border)", color: "var(--faint)", borderRadius: "999px" }}>{w.year}</span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
                  <button type="button" onClick={(e) => openProject(w, e.currentTarget)} aria-label={`View details for ${w.title}`} className="link-line inline-flex items-center gap-1 py-1 text-sm font-extrabold" style={{ color: "var(--accent-2)" }}>
                    View Details <ArrowRight size={14} strokeWidth={2.6} />
                  </button>
                  {w.live ? (
                    <a href={w.live} target="_blank" rel="noopener noreferrer" aria-label={`Visit the live ${w.title} website`} className="link-line inline-flex items-center gap-1 py-1 text-sm font-extrabold" style={{ color: "var(--dim)" }}>
                      Live Site <ArrowUpRight size={14} strokeWidth={2.6} />
                    </a>
                  ) : null}
                </div>
              </div>
            </article>
            </Reveal>
          ))}
        </div>

        {/* View All / Show Less — prominent hot-pink toggle below the grid */}
        {ordered.length > 4 ? (
          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={toggleExpanded}
              aria-expanded={expanded}
              aria-controls="portfolio-grid"
              className="btn-gold view-all-btn inline-flex items-center gap-2.5 px-12 py-4 text-lg font-extrabold"
            >
              {expanded ? (
                <>Show Less <ChevronUp size={20} strokeWidth={2.8} aria-hidden="true" /></>
              ) : (
                <>View All Projects ({ordered.length}) <ChevronDown size={20} strokeWidth={2.8} aria-hidden="true" className="view-all-chevron" /></>
              )}
            </button>
            <p className="mt-3.5 text-sm font-semibold" style={{ color: "var(--faint)" }} role="status">
              {expanded
                ? `Showing all ${ordered.length} ${filterLabel} projects`
                : `Showing 4 of ${ordered.length} — ${ordered.length - 4} more waiting below`}
            </p>
          </div>
        ) : null}

        <Reveal className="mt-10 text-center">
            <div className="flex flex-wrap items-center justify-center gap-4">
              <a href={BEHANCE} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2 px-10 py-4 text-base font-bold">
                View All on Behance <ArrowUpRight size={17} strokeWidth={2.6} />
              </a>
              <button type="button" onClick={() => go("contact")} className="btn-ghost inline-flex items-center gap-2 px-10 py-4 text-base font-bold">
                Your Project Next?
              </button>
            </div>
        </Reveal>

        {/* ---------- Portfolio Detail (opens for every project) ---------- */}
        {detail && selected !== null ? (
          <ProjectDetail
            detail={detail}
            description={projectDescription(detail)}
            detailIdx={detailIdx}
            detailCount={detailList.length}
            filterLabel={filter !== "all" ? (filter === "web" ? "Websites & Systems" : "Graphic Design") : null}
            prevTitle={prevWork?.title}
            nextTitle={nextWork?.title}
            panelRef={panelRef}
            closeRef={closeRef}
            onClose={closeProject}
            onPrev={() => stepProject(-1)}
            onNext={() => stepProject(1)}
            onStartSimilar={() => { setSelected(null); if (window.location.hash.startsWith("#project/")) window.history.replaceState(null, "", window.location.pathname + window.location.search); go("contact"); }}
          />
        ) : null}
      </div>
    </section>
  );
}

/* ---------- 5. resume: education + skills (work experience is its own section) ---------- */
function ResumeSection() {
  return (
    <section id="resume" className="scroll-mt-24 py-16 sm:py-24" style={{ background: "var(--bg-2)" }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead
          eyebrow="Education & Skills"
          title="My Resume"
          intro="A computer science degree, professional certifications, and the skills I build with every day. My work history has its own section below."
        />
        <div className="mt-12 grid items-start gap-6 lg:grid-cols-2">
          <Reveal variant="from-left">
            <div className="p-6 sm:p-9" style={{ border: "1px solid var(--border)", borderRadius: "20px", background: "var(--bg)" }}>
              <h3 className="font-display flex items-center gap-3.5 text-3xl font-extrabold">
                <GraduationCap size={32} style={{ color: "var(--faint)" }} aria-hidden="true" /> Education
              </h3>
              <div className="mt-8 space-y-5">
                {EDUCATION.map((e, i) => (
                  <article key={e.title} className="lift stagger-item p-6" style={{ "--d": `${i * 110}ms`, background: "#171717", borderRadius: "10px" } as CSSProperties}>
                    <h4 className="font-display text-xl font-extrabold leading-snug">{e.title}</h4>
                    <p className="mt-2 font-semibold" style={{ color: "var(--dim)" }}>{e.org}</p>
                    <p className="mt-1 text-sm font-bold" style={{ color: "var(--accent-2)" }}>{e.period}</p>
                    <p className="mt-2 text-sm" style={{ color: "var(--faint)" }}>{e.note}</p>
                  </article>
                ))}
              </div>
            </div>
          </Reveal>

          <div className="space-y-6">
            <Reveal variant="from-right" delay={80}>
              <div className="p-6 sm:p-9" style={{ border: "1px solid var(--border)", borderRadius: "20px", background: "var(--bg)" }}>
                <h3 className="font-display flex items-center gap-3.5 text-3xl font-extrabold">
                  <Code size={30} style={{ color: "var(--faint)" }} aria-hidden="true" /> Skill
                </h3>
                <SkillBars />
                <a href={cvPdf} download="Sajida-Wajid-CV.pdf" className="btn-gold mt-9 inline-flex items-center gap-2.5 px-9 py-4 text-base font-bold" aria-label="Download Sajida Wajid CV (PDF)">
                  Download CV <Download size={17} strokeWidth={2.6} />
                </a>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}


/* ---------- skill bars that fill when scrolled into view ---------- */
function SkillBars() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { setOn(true); return; }
    return onVisible(el, () => setOn(true));
  }, []);
  return (
    <div ref={ref} className="mt-8 space-y-6">
      {SKILL_BARS.map((sk, i) => (
        <div key={sk.name}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="font-semibold">{sk.name}</span>
            <span className="font-display font-extrabold">{sk.pct}%</span>
          </div>
          <div className="mt-2.5 h-2.5 overflow-hidden rounded-full" style={{ background: "rgba(255,255,255,.16)" }} role="img" aria-label={`${sk.name}: ${sk.pct} percent`}>
            <div className="h-full rounded-full" style={{ width: on ? `${sk.pct}%` : "0%", background: "var(--accent)", transition: `width 1.25s cubic-bezier(.22,.61,.21,1) ${i * 120}ms` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- 6. work experience: real roles only, no education/skills repeat ---------- */
function WorkExperienceSection() {
  return (
    <section id="experience" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-24">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: "radial-gradient(560px 420px at 104% 30%, rgba(255,15,94,0.09), transparent 62%)" }} />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead
          eyebrow="Career Journey"
          title="Work Experience"
          intro="Teaching in Mansehra, building for remote clients under Swift Code, and web development work with teams in the UAE — the roles behind the projects above."
        />
        <div className="relative mx-auto mt-14 max-w-4xl">
          <span className="absolute bottom-2 left-[19px] top-2 w-px sm:left-1/2" aria-hidden="true" style={{ background: "linear-gradient(180deg, transparent, rgba(255,15,94,.55) 12%, rgba(255,15,94,.55) 88%, transparent)" }} />
          <div className="space-y-8">
            {EXPERIENCE.map((j, i) => (
              <Reveal key={j.role} delay={i * 90} variant={i % 2 === 0 ? "from-left" : "from-right"}>
                <article className={`relative pl-14 sm:w-1/2 sm:pl-0 ${i % 2 === 0 ? "sm:pr-14" : "sm:ml-auto sm:pl-14"}`}>
                  <span
                    className={`absolute left-0 top-7 grid h-10 w-10 place-items-center rounded-full sm:top-8 ${i % 2 === 0 ? "sm:left-auto sm:-right-5" : "sm:-left-5"}`}
                    style={{ background: "var(--grad)", color: "#ffffff" }}
                    aria-hidden="true"
                  >
                    <Briefcase size={17} strokeWidth={2.2} />
                  </span>
                  <div className="lift p-6 sm:p-7" style={{ background: "#141414", border: "1px solid var(--border)", borderRadius: "16px" }}>
                    <p className="label" style={{ color: "var(--accent)" }}>{j.period}</p>
                    <h3 className="font-display mt-2.5 text-[22px] font-extrabold leading-snug">{j.role}</h3>
                    <p className="mt-1.5 font-semibold" style={{ color: "var(--dim)" }}>{j.org}</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm" style={{ color: "var(--faint)" }}>
                      <MapPin size={14} style={{ color: "var(--accent)" }} aria-hidden="true" /> {j.place}
                    </p>
                    <p className="mt-3 leading-relaxed" style={{ color: "var(--dim)" }}>{j.detail}</p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 7. contact: DB-backed validated form + contact panel ---------- */
const PROJECT_TYPES = ["Business website", "Web application / portal", "E-commerce / online store", "WordPress site", "UI/UX & graphic design", "Something else"] as const;
const BUDGETS = ["", "Under $300", "$300 – $800", "$800 – $2,000", "$2,000+", "Not sure yet"] as const;

function ContactSection() {
  const startedAt = useRef(Date.now());
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [projectType, setProjectType] = useState<(typeof PROJECT_TYPES)[number]>("Business website");
  const [budget, setBudget] = useState<(typeof BUDGETS)[number]>("");
  const [message, setMessage] = useState("");
  const [refCode, setRefCode] = useState(""); // honeypot
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sent, setSent] = useState("");
  /* Snapshot of the inquiry just sent, so the "Send on WhatsApp" button
     can prefill the same details even after the form fields clear. */
  const [sentInquiry, setSentInquiry] = useState<null | {
    name: string; email: string; projectType: string; budget: string; message: string;
  }>(null);

  const [sending, setSending] = useState(false);
  const submitInquiry = async () => {
    setSending(true);
    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(), email: email.trim(), projectType, budget,
          message: message.trim(), refCode, elapsedMs: Date.now() - startedAt.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string; error?: string };
      if (!res.ok) throw new Error(data.error || "Something went wrong — please try again or email me directly.");
      setSent(data.message || "Thank you — your project inquiry is saved. Sajida will reply by email soon.");
      setSentInquiry({
        name: name.trim(), email: email.trim(), projectType, budget, message: message.trim(),
      });
      setName(""); setEmail(""); setMessage(""); setBudget("");
      startedAt.current = Date.now();
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong — please try again or email me directly." });
    } finally {
      setSending(false);
    }
  };

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = "Please enter your name (at least 2 characters).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) e.email = "Please enter a valid email so I can reply.";
    if (message.trim().length < 20) e.message = `Tell me a little more about your project — ${Math.max(0, 20 - message.trim().length)} more characters needed.`;
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const onSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    setSent("");
    setSentInquiry(null);
    if (validate()) void submitInquiry();
  };

  const fieldCls = "field w-full px-4 py-3.5 text-base";
  const fieldStyle = { background: "var(--bg)", border: "1px solid var(--border)", color: "var(--text)", borderRadius: "14px" } as CSSProperties;
  const err = (k: string) => errors[k] ? <p role="alert" className="mt-1.5 text-sm font-bold" style={{ color: "var(--danger)" }}>{errors[k]}</p> : null;

  const rows = [
    { icon: Mail, label: "Email Address", value: EMAIL, href: `mailto:${EMAIL}` },
    ...(HAS_WHATSAPP
      ? [{
          icon: MessageCircle,
          label: "WhatsApp",
          value: whatsappDisplay(),
          href: whatsappLink("Assalam-o-Alaikum Sajida, I found your portfolio and I would like to discuss a project."),
        }]
      : []),
    { icon: Linkedin, label: "LinkedIn", value: "linkedin.com/in/sajida-wajid", href: LINKEDIN },
    { icon: Palette, label: "Behance Portfolio", value: "behance.net/SWGraphicDesigner", href: BEHANCE },
    { icon: MapPin, label: "Location", value: "Mansehra, Pakistan · Remote worldwide", href: undefined },
  ];

  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden py-16 sm:py-24" style={{ background: "var(--bg-2)" }}>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: "radial-gradient(640px 440px at 100% 0%, rgba(255,15,94,0.10), transparent 60%)" }} />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6">
        <SectionHead
          eyebrow="Get In Touch"
          title="Contact Me"
          intro="Tell me what you're building, who it's for, and when you need it live. I read every message myself and reply by email, usually within a couple of working days."
        />
        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <Reveal variant="from-left">
            <form onSubmit={onSubmit} noValidate className="relative p-6 sm:p-9" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "22px" }} aria-label="Project inquiry form">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="inq-name" className="label mb-2 block" style={{ color: "var(--dim)" }}>First Name *</label>
                  <input id="inq-name" maxLength={80} required className={fieldCls} style={fieldStyle} value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" autoComplete="name" aria-invalid={!!errors.name} />
                  {err("name")}
                </div>
                <div>
                  <label htmlFor="inq-email" className="label mb-2 block" style={{ color: "var(--dim)" }}>Email *</label>
                  <input id="inq-email" maxLength={160} required type="email" className={fieldCls} style={fieldStyle} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@company.com" autoComplete="email" aria-invalid={!!errors.email} />
                  {err("email")}
                </div>
                <div>
                  <label htmlFor="inq-type" className="label mb-2 block" style={{ color: "var(--dim)" }}>Subject *</label>
                  <select id="inq-type" className={fieldCls} style={fieldStyle} value={projectType} onChange={(e) => setProjectType(e.target.value as (typeof PROJECT_TYPES)[number])}>
                    {PROJECT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="inq-budget" className="label mb-2 block" style={{ color: "var(--dim)" }}>Budget Range</label>
                  <select id="inq-budget" className={fieldCls} style={fieldStyle} value={budget} onChange={(e) => setBudget(e.target.value as (typeof BUDGETS)[number])}>
                    <option value="">Select (optional)</option>
                    {BUDGETS.filter(Boolean).map((b) => <option key={b} value={b}>{b}</option>)}
                  </select>
                </div>
              </div>

              <div className="mt-5">
                <label htmlFor="inq-message" className="label mb-2 block" style={{ color: "var(--dim)" }}>Message *</label>
                <textarea id="inq-message" maxLength={2000} required className={`${fieldCls} min-h-40 resize-y`} style={fieldStyle} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What are you building, who is it for, and when do you need it live?" aria-invalid={!!errors.message} />
                <div className="mt-1.5 flex items-center justify-between">
                  {err("message") ?? <span />}
                  <span className="font-mono text-xs" style={{ color: "var(--faint)" }}>{message.trim().length}/2000</span>
                </div>
              </div>

              {/* honeypot: hidden from people, tempting to bots */}
              <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
                <label htmlFor="inq-refcode">Reference code</label>
                <input id="inq-refcode" maxLength={200} type="text" tabIndex={-1} autoComplete="off" value={refCode} onChange={(e) => setRefCode(e.target.value)} />
              </div>

              {errors.form ? <p role="alert" className="mt-4 px-4 py-3 text-sm font-bold" style={{ background: "rgba(255,154,138,.12)", color: "var(--danger)", borderRadius: "14px" }}>{errors.form}</p> : null}
              {sent ? (
                <div role="status" className="mt-4 px-4 py-3.5" style={{ background: "rgba(255,15,94,.14)", borderRadius: "14px" }}>
                  <p className="flex items-center gap-2.5 font-extrabold" style={{ color: "var(--accent-2)" }}>
                    <CheckCircle2 size={19} className="shrink-0" /> {sent}
                  </p>
                  {HAS_WHATSAPP && sentInquiry ? (
                    <a
                      href={whatsappLink(
                        `Assalam-o-Alaikum Sajida, I just sent your portfolio contact form.\n\n` +
                        `Name: ${sentInquiry.name}\nEmail: ${sentInquiry.email}\n` +
                        `Subject: ${sentInquiry.projectType}` +
                        (sentInquiry.budget ? `\nBudget: ${sentInquiry.budget}` : "") +
                        `\n\n${sentInquiry.message}`,
                      )}
                      target="_blank" rel="noopener noreferrer"
                      className="whatsapp-send-btn mt-3.5 inline-flex items-center gap-2.5 px-7 py-3 text-[15px] font-extrabold"
                      aria-label="Also send this inquiry to Sajida Wajid on WhatsApp"
                    >
                      <MessageCircle size={18} strokeWidth={2.5} aria-hidden="true" />
                      Send on WhatsApp too
                    </a>
                  ) : null}
                </div>
              ) : null}

              <button type="submit" disabled={sending} className="btn-gold mt-7 inline-flex items-center justify-center gap-2.5 px-10 py-4 text-base font-bold disabled:opacity-60">
                {sending ? "Sending securely…" : <>Send Message <Send size={16} /></>}
              </button>
              <p className="mt-5 flex items-center gap-2 text-sm" style={{ color: "var(--faint)" }}>
                <ShieldCheck size={16} style={{ color: "var(--accent)" }} />
                Protected with validation, spam traps and rate limiting. Your details are never shared.
              </p>
            </form>
          </Reveal>

          <Reveal variant="from-right" delay={100}>
            <div className="p-6 sm:p-9" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: "22px" }}>
              <h3 className="font-display text-3xl font-extrabold">Contact Info</h3>
              <p className="mt-3 leading-relaxed" style={{ color: "var(--dim)" }}>
                Prefer email{HAS_WHATSAPP ? ", WhatsApp" : ""} or social? Reach me directly —
                or send the form and it lands in my inbox instantly for me to reply to.
              </p>
              <ul className="mt-8 space-y-6">
                {rows.map((row) => {
                  const inner = (
                    <>
                      <span className="contact-row-icon grid h-14 w-14 shrink-0 place-items-center rounded-full" style={{ background: "rgba(255,15,94,.13)", color: "var(--accent)" }}>
                        <row.icon size={23} />
                      </span>
                      <span className="min-w-0">
                        <span className="label block" style={{ color: "var(--faint)" }}>{row.label}</span>
                        <span className="font-display mt-1 block break-all text-base font-extrabold sm:text-lg">{row.value}</span>
                      </span>
                    </>
                  );
                  return row.href ? (
                    <li key={row.label}>
                      <a href={row.href} {...(row.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="contact-row flex items-center gap-4">{inner}</a>
                    </li>
                  ) : (
                    <li key={row.label} className="flex items-center gap-4">{inner}</li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
