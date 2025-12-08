'use client';

import Link from 'next/link';

// Decorative floating elements
function FloatingElements() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Animated sun */}
      <div className="absolute top-10 right-10 md:top-20 md:right-20">
        <div className="relative">
          <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-yellow-300 via-orange-400 to-orange-500 opacity-80 animate-pulse-slow" />
          <div className="absolute inset-0 w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-yellow-200 to-orange-300 blur-xl opacity-50" />
        </div>
      </div>

      {/* Floating flowers */}
      <div className="absolute bottom-20 left-10 text-4xl animate-float opacity-70">🌸</div>
      <div className="absolute bottom-40 left-20 text-3xl animate-float-delayed opacity-60">🌺</div>
      <div className="absolute bottom-10 right-20 text-4xl animate-float opacity-70">🌻</div>
      <div className="absolute bottom-32 right-10 text-3xl animate-float-delayed opacity-60">🌷</div>

      {/* Floating leaves */}
      <div className="absolute top-1/4 left-10 text-2xl animate-float-slow opacity-50">🍃</div>
      <div className="absolute top-1/3 right-16 text-2xl animate-float opacity-50">🌿</div>

      {/* Decorative circles */}
      <div className="absolute top-1/2 left-1/4 w-64 h-64 rounded-full bg-gradient-to-br from-peach-200/20 to-sunset-300/10 blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full bg-gradient-to-br from-nature-200/20 to-sky-200/10 blur-3xl" />
    </div>
  );
}

// SVG Mountain silhouette for bottom
function MountainSilhouette() {
  return (
    <svg
      className="absolute bottom-0 left-0 w-full h-32 md:h-48"
      viewBox="0 0 1440 200"
      preserveAspectRatio="none"
      fill="none"
    >
      <path
        d="M0 200L60 180C120 160 240 120 360 110C480 100 600 120 720 125C840 130 960 120 1080 100C1200 80 1320 50 1380 35L1440 20V200H0Z"
        fill="url(#mountain-gradient)"
        fillOpacity="0.3"
      />
      <path
        d="M0 200L80 170C160 140 320 80 480 70C640 60 800 100 960 110C1120 120 1280 100 1360 90L1440 80V200H0Z"
        fill="url(#mountain-gradient-2)"
        fillOpacity="0.5"
      />
      <defs>
        <linearGradient id="mountain-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#581c87" stopOpacity="0.3" />
        </linearGradient>
        <linearGradient id="mountain-gradient-2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e1b4b" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#0f172a" stopOpacity="0.4" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Animated gradient background */}
      <div className="absolute inset-0 gradient-sunset-hero" />

      {/* Overlay for better readability */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-purple-900/20" />

      {/* Decorative elements */}
      <FloatingElements />

      {/* Mountain silhouette */}
      <MountainSilhouette />

      {/* Content */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center p-4">
        {/* Logo */}
        <Link href="/" className="mb-8 flex items-center gap-2 group">
          <span className="text-4xl group-hover:animate-bounce-soft transition-transform">🌱</span>
          <span className="text-2xl font-display font-bold gradient-text-sunset">Zhero</span>
        </Link>

        {/* Auth Card */}
        {children}

        {/* Footer */}
        <p className="mt-8 text-sm text-gray-600/80">
          Your journey to zero procrastination starts here
        </p>
      </div>

      {/* Custom animations */}
      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-15px) rotate(5deg); }
        }
        @keyframes float-delayed {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(-5deg); }
        }
        @keyframes float-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.8; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
        .animate-float { animation: float 4s ease-in-out infinite; }
        .animate-float-delayed { animation: float-delayed 5s ease-in-out infinite 1s; }
        .animate-float-slow { animation: float-slow 6s ease-in-out infinite; }
        .animate-pulse-slow { animation: pulse-slow 4s ease-in-out infinite; }
      `}</style>
    </div>
  );
}
