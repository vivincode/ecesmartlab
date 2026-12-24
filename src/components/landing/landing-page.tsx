"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ActionButton, BrutalCard, MonoLabel, StatusBadge } from "@/components/ui/primitives";
import { StudentRegisterCard } from "@/components/auth/student-register-card";

interface LandingStats {
  configured: boolean;
  totalComponents: number;
  totalLabs: number;
  totalDepartments: number;
  availableUnits: number;
  featuredComponents: Array<{
    id: string;
    name: string;
    sku: string;
    available_quantity: number;
    total_quantity: number;
    condition: string;
    status: string;
    storage_location: string;
    image_urls?: string[];
    laboratories?: { name: string; code: string } | null;
    categories?: { name: string } | null;
  }>;
  departments: Array<{
    id: string;
    name: string;
    code: string;
  }>;
}

export function LandingPage({ stats }: { stats: LandingStats }) {
  return (
    <div className="min-h-screen bg-tech-grid text-slate-900">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 border-b-2 border-slate-900 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-3">
            <div className="shadow-brutal-2 flex h-10 w-10 shrink-0 items-center justify-center border-2 border-slate-900 bg-white p-0.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/psgitech-crest.png"
                alt="PSG iTech Crest"
                className="h-full w-full object-contain"
              />
            </div>
            <div>
              <span className="font-display block text-sm font-bold tracking-tight text-slate-950 uppercase">
                PSG iTech SmartLab
              </span>
              <span className="hidden font-mono text-[9px] font-black tracking-widest text-slate-600 uppercase sm:block">
                PSG Institute of Technology and Applied Research
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2.5">
            <a
              href="#catalog"
              className="hidden px-3 py-1.5 font-mono text-xs font-bold tracking-wider text-slate-700 uppercase hover:text-sky-700 sm:inline-block"
            >
              Catalog
            </a>
            <Link href="/login">
              <ActionButton variant="secondary" size="sm">
                Sign In
              </ActionButton>
            </Link>
            <Link href="/catalog">
              <ActionButton variant="primary" size="sm">
                Browse Lab Stock
                <ArrowRight className="h-3.5 w-3.5" />
              </ActionButton>
            </Link>
          </div>
        </div>
      </header>

      {/* Centered Registration Section */}
      <section id="register" className="mx-auto max-w-5xl px-4 pt-10 pb-12 sm:px-6 lg:pt-12">
        <div className="text-center">
          <div className="mx-auto inline-block border-2 border-slate-900 bg-white px-3.5 py-2 shadow-brutal-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/psgitech-logo.webp"
              alt="PSG Institute of Technology and Applied Research"
              className="h-10 w-auto object-contain sm:h-12"
            />
          </div>
        </div>

        <div className="mx-auto mt-6 w-full max-w-lg">
          <StudentRegisterCard
            initialDepartments={stats.departments}
            initialConfigured={stats.configured}
            headingAs="h1"
          />
        </div>

        {/* Live Lab Stats */}
        <div className="mx-auto mt-8 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            {
              label: "CATALOG ITEMS",
              value: stats.configured ? String(stats.totalComponents) : "—",
            },
            {
              label: "UNITS AVAILABLE",
              value: stats.configured ? String(stats.availableUnits) : "—",
            },
            {
              label: "ACTIVE LABS",
              value: stats.configured ? String(stats.totalLabs) : "—",
            },
            {
              label: "DEPARTMENTS",
              value: stats.configured ? String(stats.totalDepartments) : "—",
            },
          ].map((m) => (
            <div
              key={m.label}
              className="shadow-brutal-2 border-2 border-slate-900 bg-white px-4 py-3 text-center"
            >
              <span className="block font-mono text-[9px] font-black tracking-wider text-sky-700 uppercase">
                {m.label}
              </span>
              <span className="font-display mt-1 block text-xl font-black text-slate-950">
                {m.value}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Equipment Catalog */}
      <section id="catalog" className="border-t-2 border-slate-900 bg-white/85">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b-2 border-slate-900 pb-4">
            <div>
              <MonoLabel>AVAILABLE EQUIPMENT</MonoLabel>
              <h2 className="font-display mt-1 text-2xl font-black tracking-tight uppercase sm:text-3xl">
                Lab Component Catalog
              </h2>
            </div>
            <Link href="/catalog">
              <ActionButton variant="secondary" size="sm">
                View Full Catalog
                <ArrowRight className="h-3.5 w-3.5" />
              </ActionButton>
            </Link>
          </div>

          {stats.featuredComponents.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stats.featuredComponents.map((c) => (
                <BrutalCard key={c.id} className="flex flex-col justify-between bg-white p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <MonoLabel>{c.sku}</MonoLabel>
                      <StatusBadge status={c.status} />
                    </div>
                    {c.image_urls && c.image_urls[0] && (
                      <div className="mt-3 overflow-hidden border-2 border-slate-900 bg-slate-50">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={c.image_urls[0]}
                          alt={c.name}
                          className="h-40 w-full object-contain p-2"
                        />
                      </div>
                    )}
                    <h3 className="mt-3 text-base font-black text-slate-950">{c.name}</h3>
                    <p className="mt-1 font-mono text-[11px] font-bold text-slate-500">
                      {c.laboratories?.name ?? "Laboratory"} · {c.storage_location}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t-2 border-slate-200 pt-3">
                    <span className="font-mono text-xs font-black text-slate-900">
                      {c.available_quantity} / {c.total_quantity} AVAILABLE
                    </span>
                    <Link
                      href="/login"
                      className="font-mono text-[11px] font-black text-sky-700 uppercase hover:underline"
                    >
                      Request →
                    </Link>
                  </div>
                </BrutalCard>
              ))}
            </div>
          ) : (
            <BrutalCard className="p-6">
              <p className="text-sm font-medium text-slate-600">
                Sign in or browse the catalog to view live laboratory component availability.
              </p>
            </BrutalCard>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t-2 border-slate-900 bg-white px-4 py-6 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/psgitech-crest.png"
              alt="PSG iTech Crest"
              className="h-7 w-7 border border-slate-900 bg-white object-contain p-0.5"
            />
            <span className="font-mono text-xs font-bold text-slate-700 uppercase">
              PSG Institute of Technology and Applied Research — SmartLab
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-5 font-mono text-xs font-bold uppercase">
            <Link href="/catalog" className="text-slate-600 hover:text-sky-700">
              Catalog
            </Link>
            <Link href="/login" className="text-slate-600 hover:text-sky-700">
              Sign In
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
