import { useState, useEffect } from 'react';
import { Menu, ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

export default function Header({
  title,
  subtitle,
  onOpenMobileMenu,
  user,
  action,
  publicPreviewUrl,
}) {
  const avatarSrc = user?.logo || user?.avatar || '';
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [avatarSrc]);

  const initials = (user?.name || 'U')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return (
    <header className="h-[72px] sm:h-20 shrink-0 px-4 sm:px-6 lg:px-8 border-b border-theme bg-white/95 dark:bg-[#183037]/95 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="md:hidden p-2 rounded-xl border border-theme text-main hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="min-w-0">
          <h1 className="text-sm sm:text-base font-semibold text-main truncate">{title}</h1>
          {subtitle && <p className="text-xs text-muted truncate hidden sm:block">{subtitle}</p>}
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {publicPreviewUrl && (
          <Link to={publicPreviewUrl} className="hidden sm:inline-flex btn btn-outline btn-xs">
            Public site
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>
        )}
        {action}
        <ThemeToggle />
        {user && (
          <div className="flex items-center gap-2.5 pl-2.5 border-l border-theme">
            {avatarSrc && !imgError ? (
              <img
                src={avatarSrc}
                alt={user.name}
                onError={() => setImgError(true)}
                className="w-9 h-9 rounded-xl object-cover border border-theme bg-[#FFF3C8] dark:bg-[#1D3840]"
              />
            ) : (
              <div className="w-9 h-9 rounded-xl bg-[#FFF3C8] border border-[#E5CB90] text-[#458393] dark:bg-[#1D3840] dark:border-[#2F5965] dark:text-[#E5CB90] font-semibold text-xs flex items-center justify-center shrink-0">
                {initials}
              </div>
            )}
            <div className="hidden lg:block text-left leading-tight">
              <p className="text-xs font-medium text-main max-w-[130px] truncate">{user.name}</p>
              <p className="text-[11px] text-muted capitalize">{user.role}</p>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
