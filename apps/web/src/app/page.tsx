'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ThemeToggleCompact } from '@/components/theme';

// Floating Pill Navigation Component - Dark Theme
function FloatingNav() {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-6 left-1/2 -translate-x-1/2 z-50 transition-all duration-500 ${
        scrolled ? 'top-4' : 'top-6'
      }`}
    >
      <div
        className={`flex items-center gap-2 px-2 py-2 rounded-full transition-all duration-500 bg-[hsl(var(--bg-elevated)/0.9)] backdrop-blur-xl border border-[hsl(var(--border-subtle))] ${
          scrolled ? 'shadow-lg shadow-black/20' : ''
        }`}
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 px-4 py-2 rounded-full hover:bg-[hsl(var(--bg-subtle))] transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-600))] flex items-center justify-center glow-cyan">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[hsl(var(--bg-base))]"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
            >
              <path d="M12 3v18M5 8l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold text-[hsl(var(--text-primary))] font-display">Zhero</span>
        </Link>

        {/* Divider */}
        <div className="w-px h-6 bg-[hsl(var(--border-subtle))]" />

        {/* Nav Links */}
        <div className="hidden sm:flex items-center gap-1">
          <a
            href="#features"
            className="px-4 py-2 text-sm font-medium text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--cyan-400))] rounded-full hover:bg-[hsl(var(--bg-subtle))] transition-colors"
          >
            Features
          </a>
          <a
            href="#pricing"
            className="px-4 py-2 text-sm font-medium text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--cyan-400))] rounded-full hover:bg-[hsl(var(--bg-subtle))] transition-colors"
          >
            Pricing
          </a>
          <a
            href="#how-it-works"
            className="px-4 py-2 text-sm font-medium text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--cyan-400))] rounded-full hover:bg-[hsl(var(--bg-subtle))] transition-colors"
          >
            How it Works
          </a>
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-[hsl(var(--border-subtle))] hidden sm:block" />

        {/* CTA Buttons */}
        <div className="flex items-center gap-2">
          <ThemeToggleCompact className="mr-1" />
          <Link
            href="/login"
            className="px-4 py-2 text-sm font-medium text-[hsl(var(--text-secondary))] hover:text-[hsl(var(--text-primary))] rounded-full hover:bg-[hsl(var(--bg-subtle))] transition-colors"
          >
            Log in
          </Link>
          <Link
            href="/register"
            className="px-5 py-2 text-sm font-semibold text-[hsl(var(--bg-base))] bg-gradient-to-r from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-500))] rounded-full hover:from-[hsl(var(--cyan-300))] hover:to-[hsl(var(--cyan-400))] transition-all glow-cyan"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}

// Night Sky Scene with Stars and Moon
function NightSkyScene() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      <svg
        viewBox="0 0 1440 800"
        className="absolute bottom-0 w-full h-auto min-h-[600px]"
        preserveAspectRatio="xMidYMax slice"
      >
        {/* Night sky gradient background */}
        <defs>
          <linearGradient id="nightSkyGradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(220, 40%, 8%)" />
            <stop offset="30%" stopColor="hsl(220, 35%, 12%)" />
            <stop offset="60%" stopColor="hsl(220, 30%, 15%)" />
            <stop offset="100%" stopColor="hsl(220, 25%, 18%)" />
          </linearGradient>

          <linearGradient id="mountainBackNight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(220, 30%, 20%)" />
            <stop offset="100%" stopColor="hsl(220, 35%, 15%)" />
          </linearGradient>

          <linearGradient id="mountainMidNight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(220, 35%, 15%)" />
            <stop offset="100%" stopColor="hsl(220, 40%, 10%)" />
          </linearGradient>

          <linearGradient id="mountainFrontNight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(220, 40%, 10%)" />
            <stop offset="100%" stopColor="hsl(220, 45%, 6%)" />
          </linearGradient>

          <linearGradient id="groundNight" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="hsl(220, 40%, 8%)" />
            <stop offset="100%" stopColor="hsl(220, 45%, 5%)" />
          </linearGradient>

          <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(45, 100%, 95%)" />
            <stop offset="40%" stopColor="hsl(45, 90%, 85%)" />
            <stop offset="100%" stopColor="hsl(45, 80%, 70%)" stopOpacity="0" />
          </radialGradient>

          <radialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="hsl(var(--cyan-400))" />
            <stop offset="100%" stopColor="hsl(var(--cyan-400))" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Background mountains */}
        <path
          d="M0,500 Q200,350 400,400 Q550,350 700,380 Q850,300 1000,350 Q1150,280 1300,320 Q1400,300 1440,350 L1440,800 L0,800 Z"
          fill="url(#mountainBackNight)"
          className="animate-float-slow"
          style={{ animationDelay: '0s' }}
        />

        {/* Mid mountains */}
        <path
          d="M0,550 Q150,420 300,480 Q450,400 600,450 Q750,380 900,430 Q1050,350 1200,400 Q1350,360 1440,420 L1440,800 L0,800 Z"
          fill="url(#mountainMidNight)"
          className="animate-float-slow"
          style={{ animationDelay: '0.5s' }}
        />

        {/* Front mountains/hills */}
        <path
          d="M0,620 Q100,550 200,580 Q350,520 500,560 Q650,500 800,550 Q950,480 1100,530 Q1250,490 1440,540 L1440,800 L0,800 Z"
          fill="url(#mountainFrontNight)"
          className="animate-float-slow"
          style={{ animationDelay: '1s' }}
        />

        {/* Ground foreground */}
        <path
          d="M0,700 Q200,660 400,680 Q600,650 800,670 Q1000,640 1200,660 Q1350,650 1440,680 L1440,800 L0,800 Z"
          fill="url(#groundNight)"
        />

        {/* Moon */}
        <circle cx="1200" cy="150" r="60" fill="url(#moonGlow)" className="animate-float-slow" />
        <circle cx="1200" cy="150" r="45" fill="hsl(45, 100%, 95%)" />

        {/* Stars */}
        {[
          { x: 100, y: 80, size: 2 },
          { x: 200, y: 150, size: 1.5 },
          { x: 350, y: 60, size: 2.5 },
          { x: 450, y: 180, size: 1.5 },
          { x: 550, y: 100, size: 2 },
          { x: 700, y: 50, size: 1.5 },
          { x: 850, y: 130, size: 2 },
          { x: 950, y: 70, size: 1.5 },
          { x: 1050, y: 200, size: 2 },
          { x: 150, y: 250, size: 1.5 },
          { x: 300, y: 200, size: 2 },
          { x: 500, y: 220, size: 1.5 },
          { x: 750, y: 180, size: 2 },
          { x: 900, y: 250, size: 1.5 },
          { x: 1100, y: 90, size: 2 },
          { x: 1300, y: 250, size: 1.5 },
        ].map((star, i) => (
          <circle
            key={i}
            cx={star.x}
            cy={star.y}
            r={star.size}
            fill="hsl(var(--cyan-300))"
            className="animate-twinkle"
            style={{ animationDelay: `${i * 0.3}s` }}
          />
        ))}

        {/* Glowing cyan accents on hills */}
        <circle cx="300" cy="600" r="3" fill="hsl(var(--cyan-400))" className="animate-pulse" />
        <circle cx="700" cy="580" r="4" fill="hsl(var(--cyan-400))" className="animate-pulse" style={{ animationDelay: '0.5s' }} />
        <circle cx="1100" cy="560" r="3" fill="hsl(var(--cyan-400))" className="animate-pulse" style={{ animationDelay: '1s' }} />
      </svg>

      {/* Floating fireflies */}
      <div className="absolute inset-0">
        {[...Array(15)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full animate-firefly"
            style={{
              left: `${10 + i * 6}%`,
              top: `${50 + (i % 4) * 10}%`,
              background: 'hsl(var(--cyan-400))',
              boxShadow: '0 0 10px hsl(var(--cyan-400)), 0 0 20px hsl(var(--cyan-400))',
              animationDelay: `${i * 0.4}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

// Feature Card Component - Dark Theme
function FeatureCard({
  icon,
  title,
  description,
  delay = 0,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  delay?: number;
}) {
  return (
    <div
      className="group relative card-dark p-8 hover:border-[hsl(var(--cyan-400)/0.3)] transition-all duration-300 hover:-translate-y-1 opacity-0 animate-reveal-up"
      style={{ animationDelay: `${delay}s`, animationFillMode: 'forwards' }}
    >
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[hsl(var(--cyan-400)/0.2)] to-[hsl(var(--cyan-500)/0.1)] flex items-center justify-center mb-6 group-hover:scale-110 transition-transform border border-[hsl(var(--cyan-400)/0.2)]">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-[hsl(var(--text-primary))] mb-3 font-display">{title}</h3>
      <p className="text-[hsl(var(--text-secondary))] leading-relaxed">{description}</p>
    </div>
  );
}

// Step Component - Dark Theme
function HowItWorksStep({
  number,
  title,
  description,
  delay = 0,
}: {
  number: number;
  title: string;
  description: string;
  delay?: number;
}) {
  return (
    <div
      className="relative flex items-start gap-6 opacity-0 animate-reveal-up"
      style={{ animationDelay: `${delay}s`, animationFillMode: 'forwards' }}
    >
      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-600))] flex items-center justify-center text-[hsl(var(--bg-base))] font-bold text-lg glow-cyan">
        {number}
      </div>
      <div>
        <h3 className="text-lg font-semibold text-[hsl(var(--text-primary))] mb-2 font-display">{title}</h3>
        <p className="text-[hsl(var(--text-secondary))]">{description}</p>
      </div>
    </div>
  );
}

// Pricing Card Component
function PricingCard({
  title,
  price,
  period,
  description,
  features,
  cta,
  ctaLink,
  highlighted = false,
  delay = 0,
}: {
  title: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  cta: string;
  ctaLink: string;
  highlighted?: boolean;
  delay?: number;
}) {
  return (
    <div
      className={`relative card-dark p-8 opacity-0 animate-reveal-up ${
        highlighted
          ? 'border-[hsl(var(--cyan-400)/0.5)] bg-gradient-to-b from-[hsl(var(--cyan-400)/0.05)] to-transparent'
          : ''
      }`}
      style={{ animationDelay: `${delay}s`, animationFillMode: 'forwards' }}
    >
      {highlighted && (
        <div className="absolute -top-3 left-1/2 -translate-x-1/2">
          <span className="px-4 py-1 text-xs font-semibold text-[hsl(var(--bg-base))] bg-gradient-to-r from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-500))] rounded-full">
            Most Popular
          </span>
        </div>
      )}
      <div className="text-center mb-6">
        <h3 className="text-xl font-semibold text-[hsl(var(--text-primary))] mb-2 font-display">{title}</h3>
        <div className="flex items-baseline justify-center gap-1">
          <span className="text-4xl font-bold text-[hsl(var(--text-primary))]">{price}</span>
          {period && <span className="text-[hsl(var(--text-muted))]">/{period}</span>}
        </div>
        <p className="text-sm text-[hsl(var(--text-secondary))] mt-2">{description}</p>
      </div>
      <ul className="space-y-3 mb-8">
        {features.map((feature, i) => (
          <li key={i} className="flex items-center gap-3 text-sm text-[hsl(var(--text-secondary))]">
            <svg className="w-5 h-5 text-[hsl(var(--cyan-400))] flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            {feature}
          </li>
        ))}
      </ul>
      <Link
        href={ctaLink}
        className={`block w-full py-3 text-center font-semibold rounded-xl transition-all ${
          highlighted
            ? 'text-[hsl(var(--bg-base))] bg-gradient-to-r from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-500))] hover:from-[hsl(var(--cyan-300))] hover:to-[hsl(var(--cyan-400))] glow-cyan'
            : 'text-[hsl(var(--cyan-400))] border border-[hsl(var(--cyan-400)/0.3)] hover:bg-[hsl(var(--cyan-400)/0.1)]'
        }`}
      >
        {cta}
      </Link>
    </div>
  );
}

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-[hsl(var(--bg-base))] overflow-hidden">
      {/* Floating Navigation */}
      <FloatingNav />

      {/* Hero Section */}
      <section className="relative min-h-screen flex flex-col items-center justify-center px-4 pt-32 pb-48">
        {/* Night Sky Scene Background */}
        <NightSkyScene />

        {/* Hero Content */}
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[hsl(var(--bg-elevated)/0.8)] backdrop-blur-sm border border-[hsl(var(--border-subtle))] mb-8 opacity-0 animate-reveal-up">
            <span className="w-2 h-2 rounded-full bg-[hsl(var(--cyan-400))] animate-pulse glow-cyan" />
            <span className="text-sm font-medium text-[hsl(var(--text-secondary))]">
              Transform your deadlines into growth
            </span>
          </div>

          {/* Main Heading */}
          <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold text-[hsl(var(--text-primary))] mb-6 opacity-0 animate-reveal-up stagger-1 font-display">
            Grow your goals,{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[hsl(var(--cyan-300))] to-[hsl(var(--cyan-500))]">
              one countdown
            </span>{' '}
            at a time
          </h1>

          {/* Subheading */}
          <p className="text-xl text-[hsl(var(--text-secondary))] max-w-2xl mx-auto mb-10 opacity-0 animate-reveal-up stagger-2">
            Watch your deadlines bloom into beautiful achievements. Zhero turns your countdowns
            into a living garden where every completed goal helps your garden flourish.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 opacity-0 animate-reveal-up stagger-3">
            <Link
              href="/register"
              className="group relative px-8 py-4 text-lg font-semibold text-[hsl(var(--bg-base))] bg-gradient-to-r from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-500))] rounded-full hover:from-[hsl(var(--cyan-300))] hover:to-[hsl(var(--cyan-400))] transition-all glow-cyan hover:scale-105"
            >
              Start Growing Free
              <span className="absolute inset-0 rounded-full bg-white/20 opacity-0 group-hover:opacity-100 transition-opacity" />
            </Link>
            <a
              href="#how-it-works"
              className="px-8 py-4 text-lg font-semibold text-[hsl(var(--text-primary))] bg-[hsl(var(--bg-elevated)/0.8)] backdrop-blur-sm border border-[hsl(var(--border-subtle))] rounded-full hover:border-[hsl(var(--cyan-400)/0.3)] hover:bg-[hsl(var(--bg-elevated))] transition-all"
            >
              See How It Works
            </a>
          </div>

          {/* Social Proof */}
          <div className="mt-12 flex items-center justify-center gap-8 text-sm text-[hsl(var(--text-muted))] opacity-0 animate-reveal-up stagger-4">
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {['hsl(var(--cyan-400))', 'hsl(var(--violet-400))', 'hsl(187, 100%, 42%)', 'hsl(160, 84%, 39%)'].map((color, i) => (
                  <div
                    key={i}
                    className="w-8 h-8 rounded-full border-2 border-[hsl(var(--bg-base))]"
                    style={{ background: color }}
                  />
                ))}
              </div>
              <span>Join 2,000+ growers</span>
            </div>
            <div className="hidden sm:flex items-center gap-2">
              <svg className="w-5 h-5 text-[hsl(var(--warning-400))]" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <span>4.9/5 rating</span>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative py-24 px-4 bg-[hsl(var(--bg-surface))]">
        <div className="max-w-6xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4 font-display">
              Why grow with Zhero?
            </h2>
            <p className="text-xl text-[hsl(var(--text-secondary))] max-w-2xl mx-auto">
              More than just a countdown app - it&apos;s a journey of growth and achievement
            </p>
          </div>

          {/* Feature Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-[hsl(var(--cyan-400))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              }
              title="Beautiful Countdowns"
              description="Create stunning countdown timers for any event. Birthdays, deadlines, vacations - watch time transform into something beautiful."
              delay={0.1}
            />
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              }
              title="Living Garden"
              description="Your countdowns become plants that grow as deadlines approach. Complete goals early and watch your garden bloom with bonus rewards."
              delay={0.2}
            />
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-[hsl(var(--warning-400))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              }
              title="Hero Points"
              description="Earn points for completing countdowns on time or early. Track your progress and unlock achievements as you grow."
              delay={0.3}
            />
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-[hsl(var(--violet-400))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              }
              title="Day & Night Themes"
              description="Your garden adapts to the time of day with beautiful day and night modes. Watch fireflies dance at dusk and flowers bloom at dawn."
              delay={0.4}
            />
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-[hsl(var(--coral-400))]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              }
              title="Seasonal Magic"
              description="Experience spring blossoms, summer sunshine, autumn leaves, and winter snow. Your garden changes with real-world seasons."
              delay={0.5}
            />
            <FeatureCard
              icon={
                <svg className="w-7 h-7 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              }
              title="Smart Reminders"
              description="Get gentle nudges when deadlines approach. Weather effects in your garden hint at urgency - stay ahead of the storm."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="relative py-24 px-4 bg-[hsl(var(--bg-base))]">
        <div className="max-w-5xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4 font-display">
              Simple, transparent pricing
            </h2>
            <p className="text-xl text-[hsl(var(--text-secondary))] max-w-2xl mx-auto">
              Start free and upgrade when you&apos;re ready to grow unlimited gardens
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            <PricingCard
              title="Free"
              price="$0"
              description="Perfect for getting started"
              features={[
                'Up to 3 active countdowns',
                'Basic garden themes',
                'Hero points tracking',
                'Mobile-friendly design',
                'Email reminders',
              ]}
              cta="Start Free"
              ctaLink="/register"
              delay={0.1}
            />
            <PricingCard
              title="Pro"
              price="$4"
              period="month"
              description="For serious goal achievers"
              features={[
                'Unlimited countdowns',
                'All garden themes & seasons',
                'Priority notifications',
                'Advanced statistics',
                'Custom countdown colors',
                'Early access to new features',
              ]}
              cta="Go Pro"
              ctaLink="/register?plan=pro"
              highlighted={true}
              delay={0.2}
            />
          </div>

          {/* FAQ Teaser */}
          <div className="mt-12 text-center">
            <p className="text-[hsl(var(--text-muted))]">
              Questions? <a href="#" className="text-[hsl(var(--cyan-400))] hover:underline">Check our FAQ</a> or{' '}
              <a href="#" className="text-[hsl(var(--cyan-400))] hover:underline">contact us</a>
            </p>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="relative py-24 px-4 bg-[hsl(var(--bg-surface))]">
        <div className="max-w-4xl mx-auto">
          {/* Section Header */}
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-[hsl(var(--text-primary))] mb-4 font-display">
              How Zhero works
            </h2>
            <p className="text-xl text-[hsl(var(--text-secondary))] max-w-2xl mx-auto">
              Three simple steps to transform your deadlines into growth
            </p>
          </div>

          {/* Steps */}
          <div className="space-y-12">
            <HowItWorksStep
              number={1}
              title="Plant Your Goals"
              description="Create a countdown for any deadline - work projects, personal goals, special events. Each countdown becomes a seed in your garden."
              delay={0.1}
            />
            <HowItWorksStep
              number={2}
              title="Watch Them Grow"
              description="As time passes, your seeds sprout and grow into beautiful plants. The closer the deadline, the more your plant blooms and prepares for harvest."
              delay={0.2}
            />
            <HowItWorksStep
              number={3}
              title="Harvest Your Achievements"
              description="Complete your countdown on time (or early!) to harvest hero points. Your garden flourishes with each achievement, creating a beautiful record of your growth."
              delay={0.3}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 px-4 bg-gradient-to-br from-[hsl(var(--cyan-600))] to-[hsl(var(--cyan-800))] overflow-hidden">
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-10">
          <svg className="absolute top-0 left-0 w-full h-full" viewBox="0 0 1440 400" preserveAspectRatio="none">
            <path d="M0,100 Q360,200 720,100 Q1080,0 1440,100 L1440,400 L0,400 Z" fill="white" />
          </svg>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6 font-display">
            Ready to grow your goals?
          </h2>
          <p className="text-xl text-white/90 max-w-2xl mx-auto mb-10">
            Join thousands of people who have transformed their relationship with deadlines. Start your garden today - it&apos;s free.
          </p>
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-10 py-5 text-lg font-bold text-[hsl(var(--cyan-600))] bg-white rounded-full hover:bg-[hsl(var(--cyan-50))] transition-all shadow-lg hover:shadow-xl hover:scale-105"
          >
            Start Growing Free
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 bg-[hsl(var(--bg-base))] border-t border-[hsl(var(--border-subtle))]">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[hsl(var(--cyan-400))] to-[hsl(var(--cyan-600))] flex items-center justify-center glow-cyan">
                <svg
                  viewBox="0 0 24 24"
                  className="w-6 h-6 text-[hsl(var(--bg-base))]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path d="M12 3v18M5 8l7 7 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
              <span className="text-[hsl(var(--text-primary))] font-semibold text-lg font-display">Zhero</span>
            </div>

            {/* Links */}
            <div className="flex items-center gap-8 text-sm text-[hsl(var(--text-muted))]">
              <Link href="/login" className="hover:text-[hsl(var(--cyan-400))] transition-colors">
                Log in
              </Link>
              <Link href="/register" className="hover:text-[hsl(var(--cyan-400))] transition-colors">
                Sign up
              </Link>
              <a href="#features" className="hover:text-[hsl(var(--cyan-400))] transition-colors">
                Features
              </a>
              <a href="#pricing" className="hover:text-[hsl(var(--cyan-400))] transition-colors">
                Pricing
              </a>
            </div>

            {/* Copyright */}
            <p className="text-sm text-[hsl(var(--text-dim))]">
              {new Date().getFullYear()} Zhero. Grow your goals.
            </p>
          </div>
        </div>
      </footer>
    </main>
  );
}
