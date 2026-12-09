import { Link } from 'react-router-dom';
import { CalendarRange, Check } from 'lucide-react';
import ThemeToggle from '../components/common/ThemeToggle';

const DEFAULT_HIGHLIGHTS = [
  'Publish your event page and registration form in minutes',
  'Track seats across General, Student, and VIP passes',
  'Export attendee records anytime',
];

export default function AuthLayout({
  title,
  subtitle,
  asideTitle = 'Simple event publishing for your team.',
  asideDescription = 'Create a clean event website, collect registrations, and manage attendees without extra tools.',
  highlights = DEFAULT_HIGHLIGHTS,
  badge,
  maxWidth = 'max-w-md',
  children,
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[var(--bg-primary)] text-main">
      {/* Left Brand Panel */}
      <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between p-10 xl:p-14 bg-[#458393] text-[#FFF3C8] border-r border-[#E5CB90]/40">
        <div>
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#34A99D] border border-[#FFF3C8]/30 flex items-center justify-center">
              <CalendarRange className="w-5 h-5 text-white" />
            </div>
            <span className="font-semibold text-lg tracking-tight text-white">EventPulse</span>
          </Link>

          <div className="mt-14 space-y-4 max-w-md">
            <div className="w-10 h-1 rounded-full bg-[#E5CB90]" />
            <h2 className="text-3xl xl:text-4xl font-semibold leading-tight tracking-tight text-white">
              {asideTitle}
            </h2>
            <p className="text-sm xl:text-base text-[#FFF3C8]/90 leading-relaxed">
              {asideDescription}
            </p>
          </div>

          <ul className="mt-10 space-y-3.5 max-w-md">
            {highlights.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-[#FFF3C8]">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-[#34A99D] text-white flex items-center justify-center shrink-0">
                  <Check className="w-3.5 h-3.5" />
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between text-xs text-[#FFF3C8]/80 pt-8 border-t border-[#FFF3C8]/20">
          <span>EventPulse</span>
          <Link to="/" className="hover:text-white transition-colors">
            Browse public events →
          </Link>
        </div>
      </aside>

      {/* Right Form Panel */}
      <main className="lg:col-span-7 flex flex-col justify-between p-6 sm:p-10 lg:p-14">
        <div className="flex items-center justify-between lg:justify-end">
          <Link to="/" className="flex lg:hidden items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#34A99D] flex items-center justify-center">
              <CalendarRange className="w-4 h-4 text-white" />
            </div>
            <span className="font-semibold text-base text-main">EventPulse</span>
          </Link>
          <ThemeToggle />
        </div>

        <div className={`w-full ${maxWidth} mx-auto my-auto py-8`}>
          <div className="mb-6">
            {badge && (
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FFF3C8] text-[#458393] border border-[#E5CB90] dark:bg-[#1D3840] dark:text-[#E5CB90] dark:border-[#2F5965] mb-2.5">
                {badge}
              </span>
            )}
            <h1 className="text-2xl sm:text-3xl font-semibold text-main tracking-tight">
              {title}
            </h1>
            {subtitle && (
              <p className="text-sm text-muted mt-1.5 leading-relaxed">{subtitle}</p>
            )}
          </div>

          {children}
        </div>

        <div className="text-center lg:text-left text-xs text-muted">
          <Link to="/" className="hover:text-main transition-colors">
            ← Back to public directory
          </Link>
        </div>
      </main>
    </div>
  );
}
