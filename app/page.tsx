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
      {/* Modern Floating Glass Navigation */}
      <header className="sticky top-3 z-50 mx-auto max-w-5xl px-4 sm:px-6 pt-3">
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#cde5d8] bg-white/85 px-4 sm:px-5 py-2 sm:py-2.5 backdrop-blur-xl shadow-md shadow-emerald-950/5">
          <Link href="/" className="group flex items-center gap-2.5 shrink-0">
            <Image
              src="/logo.svg"
              alt="Kavro Logo"
              width={36}
              height={36}
              className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl shadow-xs transition-transform duration-200 group-hover:scale-105"
            />
            <span className="text-lg sm:text-xl font-extrabold tracking-tight text-slate-950">
              Kavro
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 rounded-full border border-[#d6ebe0] bg-[#f4faf7] p-1 text-sm font-medium text-slate-600">
            <a
              href="#features"
              className="rounded-full px-3.5 py-1 transition hover:bg-white hover:text-[#14583d] hover:shadow-xs"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="rounded-full px-3.5 py-1 transition hover:bg-white hover:text-[#14583d] hover:shadow-xs"
            >
              How it Works
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {!userId ? (
              <>
                <Link
                  href="/sign-in"
                  className="rounded-xl px-3 sm:px-3.5 py-1.5 sm:py-2 text-sm font-semibold text-slate-700 transition hover:bg-[#eef9f3] hover:text-[#14583d]"
                >
                  Sign In
                </Link>
                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[#5fc797] bg-[#7ee0b3] px-3.5 sm:px-4 py-1.5 sm:py-2 text-sm font-bold text-[#0d2e22] shadow-xs transition hover:bg-[#69d4a3] hover:-translate-y-0.5"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#5fc797] bg-[#7ee0b3] px-3.5 sm:px-4 py-1.5 sm:py-2 text-sm font-bold text-[#0d2e22] shadow-xs transition hover:bg-[#69d4a3] hover:-translate-y-0.5"
              >
                <span>Go to Dashboard</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section with Whiteboard Dot-Grid Background */}
      <section
        className="-mt-20 w-full border-b border-emerald-950/5 px-6 pt-32 pb-20 text-center md:pt-36 md:pb-24"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1.15px, transparent 1.15px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div className="mx-auto max-w-6xl">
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

          {/* Frameless Creative Canvas Elements on the Dot-Grid */}
          <div className="mt-16 flex flex-col items-center gap-8">
            {/* Diagram Nodes Flow */}
            

            {/* Sticky Note + Floating Dock directly on canvas */}
            <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:justify-center sm:gap-10">
              <div className="max-w-sm -rotate-1 rounded-2xl border border-amber-300 bg-amber-50/95 px-5 py-4 text-left shadow-sm transition hover:rotate-0">
                <span className="inline-block rounded bg-amber-200/80 px-2 py-0.5 text-[11px] font-bold uppercase text-amber-900">
                  Sticky Note
                </span>
                <p className="mt-1.5 text-sm font-medium leading-relaxed text-amber-950">
                  Sketch flows, drop icons, or generate diagrams right on the board.
                </p>
              </div>

              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/95 px-4 py-2 shadow-xl">
                <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-700">
                  <MessageSquareText className="h-4 w-4 text-slate-500" />
                  Notes
                </span>
                <span className="inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-medium text-slate-700">
                  <Smile className="h-4 w-4 text-slate-500" />
                  Emoji
                </span>
                <span className="mx-1 h-5 w-px bg-slate-200" />
                <span className="inline-flex items-center gap-2 rounded-full border border-[#5fc797] bg-[#7ee0b3] px-4 py-1.5 text-sm font-bold text-[#0d2e22]">
                  <Bot className="h-4 w-4" />
                  AI Helper
                </span>
              </div>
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

      

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-4 px-6 py-6 text-center sm:grid-cols-3">
          <div className="flex items-center justify-center gap-2 sm:justify-self-start">
            <Image src="/logo.svg" alt="Kavro Logo" width={38} height={38} />
            <span className="text-lg font-bold text-slate-900">Kavro</span>
          </div>
          <p className="text-lg font-medium text-slate-600 sm:justify-self-center">
            Built by <span className="font-semibold text-[#1f7a58]">Archit Verma</span>
          </p>
          <p className="text-sm text-slate-500 sm:justify-self-end">
            © {new Date().getFullYear()} Kavro Whiteboard. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
