import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LogOut, CalendarRange, X } from 'lucide-react';
import { cn } from '../../utils/helpers';

export default function Sidebar({
  brandTitle = 'EventPulse',
  brandSubtitle = 'Organization',
  items = [],
  collapsed = false,
  onToggleCollapse,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
  accentBadge,
}) {
  const renderNav = (isDrawer = false) => {
    const isMini = collapsed && !isDrawer;

    return (
      <div className="flex flex-col h-full">
        <div className="h-[72px] sm:h-20 px-4 flex items-center justify-between border-b border-theme shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-[#34A99D] flex items-center justify-center shrink-0">
              <CalendarRange className="w-4 h-4 text-white" />
            </div>
            {!isMini && (
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-main truncate">{brandTitle}</span>
                  {accentBadge && (
                    <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-[#FFF3C8] text-[#458393] border border-[#E5CB90] dark:bg-[#1D3840] dark:text-[#E5CB90] dark:border-[#2F5965]">
                      {accentBadge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-muted truncate">{brandSubtitle}</p>
              </div>
            )}
          </div>

          {isDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-1.5 rounded-lg text-muted hover:text-main hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="hidden lg:flex p-1.5 rounded-lg text-muted hover:text-main hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] cursor-pointer"
              >
                {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
            )
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => isDrawer && onCloseMobile?.()}
                title={isMini ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isMini && 'justify-center px-2',
                    isActive
                      ? 'bg-[#34A99D] text-white font-semibold'
                      : 'text-[#458393] dark:text-[#B9CED3] hover:bg-[#FFF3C8] dark:hover:bg-[#213F48] hover:text-[#17323A] dark:hover:text-[#FFF3C8]'
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={cn(
                        'w-4 h-4 shrink-0',
                        isActive ? 'text-white' : 'text-current opacity-85'
                      )}
                    />
                    {!isMini && <span className="truncate flex-1">{item.label}</span>}
                    {!isMini && item.badge > 0 && (
                      <span
                        className={cn(
                          'px-2 py-0.5 text-[11px] font-semibold rounded-full',
                          isActive
                            ? 'bg-white text-[#34A99D]'
                            : 'bg-[#FFF3C8] text-[#458393] border border-[#E5CB90] dark:bg-[#1D3840] dark:text-[#E5CB90] dark:border-[#2F5965]'
                        )}
                      >
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-theme shrink-0">
          <button
            type="button"
            onClick={() => {
              if (isDrawer) onCloseMobile?.();
              onLogout?.();
            }}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition cursor-pointer',
              isMini && 'justify-center px-2'
            )}
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!isMini && <span>Sign out</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <aside
        className={cn(
          'hidden md:flex flex-col shrink-0 border-r border-theme bg-white dark:bg-[#183037] transition-all duration-200 h-screen sticky top-0',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {renderNav(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div className="fixed inset-0 bg-[#17323A]/50 backdrop-blur-xs" onClick={onCloseMobile} />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white dark:bg-[#183037] border-r border-theme h-full flex flex-col">
            {renderNav(true)}
          </aside>
        </div>
      )}
    </>
  );
}
