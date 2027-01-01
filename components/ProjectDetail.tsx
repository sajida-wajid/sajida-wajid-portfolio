"use client";

/*
 * Portfolio Detail dialog. Loaded with next/dynamic from Portfolio.tsx so
 * its code ships in a separate chunk and is only downloaded when a
 * visitor actually opens a project — the first page load stays lighter.
 */
import type { RefObject } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from "lucide-react";
import CoverTile from "./CoverTile";

export type ProjectDetailWork = {
  title: string;
  year: string;
  kind: "web" | "design";
  note: string;
  href: string;
  img?: string;
  alt?: string;
  live?: string;
  slug?: string;
  detail?: {
    source: string; coverNote: string; features: string[]; stack: string[];
    gallery: { src: string; alt: string; label: string }[];
    video?: string; videoPoster?: string; demoUrl?: string;
  };
};

export default function ProjectDetail({
  detail,
  description,
  detailIdx,
  detailCount,
  filterLabel,
  prevTitle,
  nextTitle,
  panelRef,
  closeRef,
  onClose,
  onPrev,
  onNext,
  onStartSimilar,
}: {
  detail: ProjectDetailWork;
  description: string;
  detailIdx: number;
  detailCount: number;
  filterLabel: string | null;
  prevTitle?: string;
  nextTitle?: string;
  panelRef: RefObject<HTMLDivElement | null>;
  closeRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onStartSimilar: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-6"
      role="dialog" aria-modal="true" aria-labelledby="project-detail-title"
    >
      <button
        type="button" aria-label="Close project details" onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default"
        style={{ background: "rgba(4,4,6,0.82)", backdropFilter: "blur(6px)" }}
      />
      <div
        ref={panelRef}
        className="card-in relative max-h-[94dvh] w-full max-w-5xl overflow-y-auto overscroll-contain"
        style={{ background: "#101014", border: "1px solid rgba(255,15,94,.35)", borderRadius: "22px 22px 0 0", boxShadow: "0 40px 90px -30px rgba(0,0,0,.9)" }}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-5 py-4 sm:px-8" style={{ background: "rgba(16,16,20,.96)", borderBottom: "1px solid var(--border)", backdropFilter: "blur(10px)" }}>
          <p className="label" style={{ color: "var(--accent)" }}>
            Portfolio Detail · {detailIdx + 1} / {detailCount}{filterLabel ? ` · ${filterLabel}` : ""}
          </p>
          <button
            ref={closeRef} type="button" onClick={onClose} aria-label="Close project details"
            className="btn-ghost grid h-11 w-11 shrink-0 place-items-center rounded-full"
          >
            <X size={19} strokeWidth={2.6} />
          </button>
        </div>

        <div className="grid gap-8 px-5 py-7 sm:px-8 lg:grid-cols-2 lg:gap-10">
          <div>
            {detail.detail?.video ? (
              <div style={{ borderRadius: "16px", overflow: "hidden", border: "1px solid var(--border)", background: "#000" }}>
                <video
                  src={detail.detail.video}
                  poster={detail.detail.videoPoster}
                  controls playsInline preload="metadata"
                  className="aspect-video w-full"
                  aria-label={`${detail.title} demo video`}
                />
              </div>
            ) : detail.img ? (
              <div className="img-zoom" style={{ borderRadius: "16px", border: "1px solid var(--border)" }}>
                <Image
                  src={detail.img}
                  alt={detail.alt ?? `${detail.title} cover from Behance`}
                  width={808} height={632}
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="aspect-[4/3] w-full object-cover object-top"
                />
              </div>
            ) : (
              <div style={{ borderRadius: "16px", overflow: "hidden", border: "1px solid rgba(255,15,94,.28)" }}>
                <CoverTile title={detail.title} category={`${detail.year} · ${detail.kind === "web" ? "Website / system" : "Graphic design"}`} tileIndex={Math.max(detailIdx, 0)} large />
              </div>
            )}
            <p className="mt-4 text-sm" style={{ color: "var(--faint)" }}>
              {detail.detail ? detail.detail.coverNote : detail.img ? "Project cover from Behance." : "Behance currently hides this project's cover behind a sign-in gate, so it is shown with a designed cover tile — tap View on Behance (signed in) to see the full artwork."}
            </p>
            {detail.detail ? (
              <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {detail.detail.gallery.map((g) => (
                  <figure key={g.src} className="min-w-0">
                    <div className="img-zoom" style={{ borderRadius: "12px", border: "1px solid var(--border)" }}>
                      <Image src={g.src} alt={g.alt} width={640} height={400}
                        sizes="(max-width: 640px) 50vw, 220px"
                        className="aspect-[8/5] w-full object-cover object-top" loading="lazy" />
                    </div>
                    <figcaption className="mt-1.5 text-xs font-bold" style={{ color: "var(--faint)" }}>{g.label}</figcaption>
                  </figure>
                ))}
              </div>
            ) : null}
          </div>

          <div>
            <h2 id="project-detail-title" className="font-display text-3xl font-black leading-tight sm:text-4xl">{detail.title}</h2>
            <div className="mt-5 flex flex-wrap gap-2">
              <span className="px-4 py-1.5 text-xs font-extrabold" style={{ background: "rgba(255,15,94,.15)", color: "var(--accent-2)", borderRadius: "999px" }}>
                {detail.kind === "web" ? "Web Development" : "Graphic Design"}
              </span>
              <span className="px-4 py-1.5 text-xs font-extrabold" style={{ border: "1px solid var(--border)", color: "var(--dim)", borderRadius: "999px" }}>{detail.year}</span>
              <span className="px-4 py-1.5 text-xs font-extrabold" style={{ border: "1px solid var(--border)", color: "var(--dim)", borderRadius: "999px" }}>{detail.note}</span>
            </div>
            <p className="mt-6 leading-relaxed" style={{ color: "var(--dim)" }}>{description}</p>
            {detail.detail ? (
              <>
                <h3 className="font-display mt-7 text-lg font-extrabold">Key features</h3>
                <ul className="mt-3 space-y-2 text-[15px] leading-relaxed" style={{ color: "var(--dim)" }}>
                  {detail.detail.features.map((f) => (
                    <li key={f} className="flex gap-2.5">
                      <span aria-hidden="true" className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: "var(--accent)" }} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <h3 className="font-display mt-7 text-lg font-extrabold">Tech stack</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {detail.detail.stack.map((t) => (
                    <span key={t} className="px-3.5 py-1.5 text-xs font-extrabold" style={{ border: "1px solid var(--border)", color: "var(--dim)", borderRadius: "999px" }}>{t}</span>
                  ))}
                </div>
              </>
            ) : null}

            <dl className="mt-7 space-y-3 text-[15px]">
              <div className="flex gap-3"><dt className="w-24 shrink-0 font-extrabold" style={{ color: "var(--faint)" }}>Category</dt><dd className="font-semibold">{detail.kind === "web" ? "Website / system" : "Graphic design"}</dd></div>
              <div className="flex gap-3"><dt className="w-24 shrink-0 font-extrabold" style={{ color: "var(--faint)" }}>Year</dt><dd className="font-semibold">{detail.year}</dd></div>
              <div className="flex gap-3"><dt className="w-24 shrink-0 font-extrabold" style={{ color: "var(--faint)" }}>Source</dt><dd className="min-w-0 break-all font-semibold">{detail.detail ? detail.detail.source : "Behance — behance.net/SWGraphicDesigner"}</dd></div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              {detail.href.startsWith("http") ? (
                <a href={detail.href} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold" aria-label={`View ${detail.title} on Behance`}>
                  View on Behance <ArrowUpRight size={16} strokeWidth={2.6} />
                </a>
              ) : detail.detail?.demoUrl ? (
                <a href={detail.detail.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-gold inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold" aria-label={`Open live demo of ${detail.title}`}>
                  Live Demo <ArrowUpRight size={16} strokeWidth={2.6} />
                </a>
              ) : null}
              {detail.live ? (
                <a href={detail.live} target="_blank" rel="noopener noreferrer" className="btn-ghost inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold">
                  Visit Live Site <ArrowUpRight size={16} strokeWidth={2.6} />
                </a>
              ) : null}
              <button
                type="button"
                onClick={onStartSimilar}
                className="btn-ghost inline-flex items-center gap-2 px-8 py-3.5 text-base font-bold"
              >
                Start a Similar Project
              </button>
            </div>
          </div>
        </div>

        <div className="flex items-stretch justify-between gap-3 px-5 pb-7 sm:px-8" style={{ paddingBottom: "max(1.75rem, env(safe-area-inset-bottom))" }}>
          <button type="button" onClick={onPrev} aria-label={`Previous project${prevTitle ? `: ${prevTitle}` : ""}`} className="btn-ghost inline-flex min-w-0 items-center gap-2 px-5 py-3.5 text-sm font-bold sm:px-7 sm:text-base">
            <ArrowLeft size={16} strokeWidth={2.6} className="shrink-0" />
            <span className="truncate">{prevTitle ?? "Previous"}</span>
          </button>
          <button type="button" onClick={onNext} aria-label={`Next project${nextTitle ? `: ${nextTitle}` : ""}`} className="btn-gold inline-flex min-w-0 items-center gap-2 px-5 py-3.5 text-sm font-bold sm:px-7 sm:text-base">
            <span className="truncate">{nextTitle ?? "Next"}</span>
            <ArrowRight size={16} strokeWidth={2.6} className="shrink-0" />
          </button>
        </div>
      </div>
    </div>
  );
}
