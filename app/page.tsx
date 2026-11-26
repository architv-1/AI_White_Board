import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { auth } from '@clerk/nextjs/server';
import {
  ArrowRight,
  Bot,
  Cloud,
  Download,
  Layers,
  MessageSquareText,
  PencilRuler,
  Smile,
} from 'lucide-react';

const features = [
  {
    icon: PencilRuler,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    title: 'Infinite Whiteboard Canvas',
    description:
      'Draw freely with shapes, arrows, frames, laser pointer, web embeds, and a floating properties bar for quick edits.',
    tag: 'Excalidraw Engine',
  },
  {
    icon: Bot,
    color: 'text-teal-700 bg-teal-50 border-teal-200',
    title: 'Smart Diagram Assistant',
    description:
      'Describe a system architecture, flowchart, or database schema and generate clean, connected blocks right on your board.',
    tag: 'Diagram Helper',
  },
  {
    icon: MessageSquareText,
    color: 'text-amber-700 bg-amber-50 border-amber-200',
    title: 'Sticky Notes & Task Cards',
    description:
      'Drop grouped Sticky Notes, Glass Notes, and structured Task Cards onto your canvas in one click from the bottom dock.',
    tag: 'Quick Ideation',
  },
  {
    icon: Smile,
    color: 'text-green-700 bg-green-50 border-green-200',
    title: 'Emoji & 1,500+ Icons',
    description:
      'Insert expressive emojis and searchable Lucide icons straight onto your diagrams so complex flows stay easy to scan.',
    tag: 'Visual Library',
  },
  {
    icon: Cloud,
    color: 'text-emerald-700 bg-emerald-50 border-emerald-200',
    title: 'Auto-Save & Live Previews',
    description:
      'Every change saves automatically with live WebP board thumbnails on your dashboard so your work stays intact on reload.',
    tag: 'Cloud Sync',
  },
  {
    icon: Download,
    color: 'text-slate-700 bg-slate-100 border-slate-200',
    title: 'One-Click PNG Export',
    description:
      'Export your entire whiteboard as a crisp PNG image anytime for documentation, slides, or sharing with your team.',
    tag: 'Instant Export',
  },
];

const steps = [
  {
    step: '01',
    title: 'Create a Workspace',
    description: 'Sign in and spin up a named board from your personal dashboard in seconds.',
  },
  {
    step: '02',
    title: 'Sketch, Note & Diagram',
    description: 'Draw by hand, drop notes and icons from the dock, or generate structured layouts.',
  },
  {
    step: '03',
    title: 'Save & Export',
    description: 'Your canvas and preview thumbnail sync automatically. Export to PNG whenever you are ready.',
  },
];

export default async function Home() {
  const { userId } = await auth();

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fbfdfc] text-slate-900 selection:bg-[#00DC33]/20 selection:text-emerald-950">
      {/* Subtle whiteboard dot-grid background */}
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-70"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Navigation */}
      <header className="sticky top-0 z-50 border-b border-emerald-950/10 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-3.5">
          <Link href="/" className="flex items-center gap-2.5">
            <Image src="/logo.svg" alt="Kavro Logo" width={36} height={36} />
            <span className="text-xl font-bold tracking-tight text-slate-900">Kavro</span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a href="#features" className="transition hover:text-emerald-700">
              Features
            </a>
            <a href="#workflow" className="transition hover:text-emerald-700">
              How it Works
            </a>
            <a href="#preview" className="transition hover:text-emerald-700">
              Workspace
            </a>
          </nav>

          <div className="flex items-center gap-3">
            {!userId ? (
              <>
                <Link
                  href="/sign-in"
                  className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-900"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                >
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                Go to Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-6 pt-16 pb-14 text-center md:pt-24">
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-[#c3e6d4] bg-[#eef9f3] px-3.5 py-1.5 text-xs font-semibold text-[#17523c]">
          <span className="h-2 w-2 rounded-full bg-[#57cf9c]" />
          <span>Visual Whiteboard &amp; Diagramming Workspace</span>
        </div>

        <h1 className="mx-auto max-w-3xl text-4xl font-extrabold tracking-tight text-slate-950 sm:text-6xl">
          Think Visually.{' '}
          <span className="text-[#1f7a58] underline decoration-[#7ee0b3] decoration-4 underline-offset-8">
            Map Ideas Faster.
          </span>
        </h1>

        <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
          Sketch system architectures, drop sticky notes and icons, and build clean diagrams on an
          infinite canvas that auto-saves every stroke.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
          {!userId ? (
            <Link
              href="/sign-up"
              className="inline-flex items-center gap-2 rounded-xl border border-[#5fc797] bg-[#7ee0b3] px-6 py-3 text-sm font-bold text-[#0d2e22] shadow-xs transition hover:bg-[#69d4a3]"
            >
              Start Creating Free
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <Link
              href="/dashboard"
              className="inline-flex items-center gap-2 rounded-xl border border-[#5fc797] bg-[#7ee0b3] px-6 py-3 text-sm font-bold text-[#0d2e22] shadow-xs transition hover:bg-[#69d4a3]"
            >
              <Layers className="h-4 w-4" />
              Open Your Boards
            </Link>
          )}

          <a
            href="#features"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50/50"
          >
            Explore Features
          </a>
        </div>

        {/* Whiteboard Workspace Mockup */}
        <div
          id="preview"
          className="relative mx-auto mt-14 max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-emerald-950/5"
        >
          {/* Mockup Top Bar */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/90 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#00DC33]" />
              <span className="ml-2 text-xs font-medium text-slate-500">
                System Architecture — Kavro Workspace
              </span>
            </div>
            <span className="rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
              Auto-saved
            </span>
          </div>

          {/* Mockup Canvas Area */}
          <div
            className="relative flex min-h-[290px] flex-col items-center justify-center gap-6 px-6 py-10"
            style={{
              backgroundImage: 'radial-gradient(#e2e8f0 1px, transparent 1px)',
              backgroundSize: '18px 18px',
            }}
          >
            {/* Diagram Nodes Preview */}
            <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <div className="rounded-xl border-2 border-emerald-400 bg-emerald-50 px-5 py-3 text-sm font-semibold text-emerald-950 shadow-sm">
                Client App
              </div>
              <ArrowRight className="h-5 w-5 text-slate-400" />
              <div className="rounded-xl border-2 border-teal-400 bg-teal-50 px-5 py-3 text-sm font-semibold text-teal-950 shadow-sm">
                API Gateway
              </div>
              <ArrowRight className="h-5 w-5 text-slate-400" />
              <div className="rounded-xl border-2 border-slate-300 bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-900 shadow-sm">
                Neon Postgres
              </div>
            </div>

            {/* Sticky Note Preview */}
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-left shadow-sm">
              <span className="inline-block rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                Sticky Note
              </span>
              <p className="mt-1 text-xs font-medium text-amber-950">
                Sketch flows, drop icons, or generate diagrams right on the board.
              </p>
            </div>

            {/* Bottom Floating Dock Mockup */}
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white/95 px-3 py-1.5 shadow-lg">
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-slate-700">
                <MessageSquareText className="h-3.5 w-3.5 text-slate-500" />
                Notes
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium text-slate-700">
                <Smile className="h-3.5 w-3.5 text-slate-500" />
                Emoji
              </span>
              <span className="mx-0.5 h-4 w-px bg-slate-200" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 py-1 text-xs font-semibold text-white">
                <Bot className="h-3.5 w-3.5" />
                AI Helper
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <div className="text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            Built For Everyday Sketching
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Everything You Need On One Canvas
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            Designed to take you from rough brainstorm to clean architecture diagram without friction.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md"
              >
                <div>
                  <div
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-xl border ${feature.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feature.description}</p>
                </div>
                <div className="mt-5">
                  <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800">
                    {feature.tag}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section id="workflow" className="mx-auto max-w-6xl px-6 py-14">
        <div className="rounded-3xl border border-emerald-100 bg-emerald-50/40 p-8 sm:p-12">
          <h2 className="text-center text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            From Blank Board to Clarity in 3 Steps
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
            {steps.map((item) => (
              <div key={item.step} className="rounded-2xl border border-emerald-100 bg-white p-6">
                <span className="text-xs font-bold text-emerald-700">STEP {item.step}</span>
                <h3 className="mt-2 text-lg font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-6xl px-6 py-14">
        <div className="rounded-3xl border border-emerald-200 bg-slate-900 px-8 py-12 text-center text-white shadow-xl">
          <h2 className="text-2xl font-bold sm:text-3xl">Ready to map out your next big idea?</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-300 sm:text-base">
            Start with 3 free whiteboard workspaces and bring your diagrams to life on Kavro.
          </p>
          <div className="mt-7 flex justify-center">
            {!userId ? (
              <Link
                href="/sign-up"
                className="inline-flex items-center gap-2 rounded-xl border border-[#5fc797] bg-[#7ee0b3] px-6 py-3 text-sm font-bold text-[#0d2e22] shadow-xs transition hover:bg-[#69d4a3]"
              >
                Create Free Account
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-xl border border-[#5fc797] bg-[#7ee0b3] px-6 py-3 text-sm font-bold text-[#0d2e22] shadow-xs transition hover:bg-[#69d4a3]"
              >
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-6 py-6 sm:flex-row">
          <div className="flex items-center gap-2">
            <Image src="/logo.svg" alt="Kavro Logo" width={28} height={28} />
            <span className="text-sm font-bold text-slate-900">Kavro</span>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} Kavro Whiteboard. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
