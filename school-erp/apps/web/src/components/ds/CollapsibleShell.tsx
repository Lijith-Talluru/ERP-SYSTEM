'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Bell, ChevronLeft, ChevronRight, LogOut, Menu, Search, X } from 'lucide-react';
import { useSchoolErp } from '@/lib/SchoolErpContext';
import { AbstractLogoMark } from './AbstractLogoMark';

export interface NavItem {
  id: string;
  label: string;
  href?: string;
  icon: React.ReactNode;
  badge?: string;
}

interface CollapsibleShellProps {
  roleLabel: string;
  workspaceName: string;
  userName: string;
  userSubtitle: string;
  navItems: NavItem[];
  activeNavId: string;
  onSelectNav?: (id: string) => void;
  darkRail?: boolean;
  isEmptyState?: boolean;
  onToggleEmptyState?: () => void;
  headerActions?: React.ReactNode;
  embedded?: boolean;
  children: React.ReactNode;
}

export function CollapsibleShell({
  roleLabel,
  workspaceName,
  userName,
  userSubtitle,
  navItems,
  activeNavId,
  onSelectNav,
  darkRail = false,
  isEmptyState = false,
  onToggleEmptyState,
  headerActions,
  embedded = false,
  children,
}: CollapsibleShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState('');
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const { state, signOutUser } = useSchoolErp();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen(true);
        setTimeout(() => searchInputRef.current?.focus(), 20);
      } else if (e.key === 'Escape') {
        setCmdOpen(false);
        setNotifOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const railClasses = darkRail
    ? 'bg-[#131232] text-white border-r border-white/10'
    : 'bg-white/90 backdrop-blur-md text-[#11132E] border-r border-slate-200/60';

  const renderRail = (compact: boolean) => (
    <div className="flex h-full flex-col justify-between px-3 py-4">
      <div>
        <div className={`flex items-center ${compact ? 'justify-center' : 'justify-between'} px-2`}>
          <Link href="/" className="flex items-center gap-2.5">
            <AbstractLogoMark size={30} />
            {!compact && (
              <span
                className={`text-xs font-semibold tracking-tight ${
                  darkRail ? 'text-zinc-300' : 'text-zinc-600'
                }`}
              >
                {roleLabel}
              </span>
            )}
          </Link>

          {!compact && (
            <button
              type="button"
              onClick={() => setCollapsed(true)}
              className={`hidden lg:flex h-6 w-6 items-center justify-center rounded-md transition ${
                darkRail ? 'text-white/50 hover:bg-white/10' : 'text-zinc-400 hover:bg-zinc-200/60'
              }`}
              aria-label="Collapse sidebar"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {compact && (
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className={`mt-3 hidden lg:flex h-7 w-full items-center justify-center rounded-md transition ${
              darkRail ? 'text-white/50 hover:bg-white/10' : 'text-zinc-400 hover:bg-zinc-200/60'
            }`}
            aria-label="Expand sidebar"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        )}

        <nav className="mt-6 space-y-0.5 max-h-[calc(100vh-190px)] overflow-y-auto pr-0.5">
          {navItems.map((item) => {
            const active = item.id === activeNavId;
            const style = active
              ? darkRail
                ? 'bg-gradient-to-r from-[#2F5BFF] to-[#7C5CFF] text-white font-bold shadow-xs'
                : 'bg-[#EEF0FF] text-[#2F5BFF] font-bold'
              : darkRail
                ? 'text-indigo-200/75 hover:bg-white/8 hover:text-white'
                : 'text-slate-600 hover:bg-[#F4F5FB] hover:text-[#11132E]';

            const inner = (
              <div
                className={`flex items-center ${compact ? 'justify-center' : 'justify-between'} rounded-lg px-2.5 py-2 text-[13px] transition ${style}`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className={active && !darkRail ? 'text-[#2F5BFF]' : ''}>{item.icon}</span>
                  {!compact && <span className="truncate">{item.label}</span>}
                </div>
                {!compact && item.badge ? (
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      darkRail
                        ? 'bg-white/15 text-white'
                        : active
                          ? 'bg-[#EEF0FF] text-[#2F5BFF]'
                          : 'bg-zinc-200/70 text-zinc-600'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </div>
            );

            return item.href ? (
              <Link key={item.id} href={item.href}>
                {inner}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectNav?.(item.id);
                  setMobileOpen(false);
                }}
                className="w-full text-left"
              >
                {inner}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-3">
        {!compact && !embedded && (
          <div className="flex items-center justify-between px-2.5">
            <Link
              href="/mobile"
              className={`text-[11px] font-semibold ${
                darkRail ? 'text-zinc-400 hover:text-white' : 'text-zinc-400 hover:text-[#2F5BFF]'
              }`}
            >
              Mobile Preview →
            </Link>
            <Link
              href="/login"
              onClick={() => signOutUser()}
              className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                darkRail ? 'text-rose-300 hover:text-rose-200' : 'text-rose-500 hover:text-rose-600'
              }`}
            >
              <LogOut className="h-3 w-3" />
              Sign out
            </Link>
          </div>
        )}

        <div
          className={`flex items-center ${compact ? 'justify-center' : 'gap-2.5'} rounded-xl p-2 ${
            darkRail ? 'bg-white/5' : 'bg-white border border-[#EAECEF]'
          }`}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E1B4B] text-[11px] font-bold text-white">
            {userName.slice(0, 2).toUpperCase()}
          </div>
          {!compact && (
            <div className="min-w-0">
              <div className={`truncate text-xs font-semibold ${darkRail ? 'text-white' : 'text-[#09090B]'}`}>
                {userName}
              </div>
              <div className={`truncate text-[11px] ${darkRail ? 'text-zinc-400' : 'text-zinc-500'}`}>
                {userSubtitle}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`${
        embedded
          ? 'h-full min-h-[720px] rounded-[26px] border border-slate-200/60 shadow-[0_20px_50px_-20px_rgba(28,34,96,0.12)] overflow-hidden'
          : 'min-h-screen'
      } flex youth-canvas`}
    >
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${railClasses} ${
          collapsed ? 'w-[68px]' : 'w-[244px]'
        }`}
      >
        <div className={embedded ? 'h-full' : 'sticky top-0 h-screen'}>{renderRail(collapsed)}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-zinc-950/30 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
          <aside className={`relative z-10 h-full w-[256px] ${railClasses}`}>
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              className="absolute right-3 top-3 rounded-lg p-1.5 text-zinc-400"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
            {renderRail(false)}
          </aside>
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {!embedded && (
          <header className="sticky top-0 z-20 min-h-14 py-2 border-b border-slate-200/60 bg-white/85 backdrop-blur-md px-3 sm:px-7 flex flex-wrap items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EAECEF] bg-white text-[#09090B]"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <span className="text-xs font-semibold text-zinc-500 truncate max-w-[160px] sm:max-w-none">{workspaceName}</span>
              <span className="hidden md:inline-block h-3.5 w-[1px] bg-zinc-200" />
              <div className="relative hidden md:block">
                <div className="flex items-center gap-2 rounded-lg border border-[#EAECEF] bg-[#FAFAFC] px-2.5 py-1 text-xs text-zinc-600 w-60 focus-within:border-[#2F5BFF] focus-within:bg-white transition">
                  <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  <input
                    ref={searchInputRef}
                    value={cmdQuery}
                    onFocus={() => setCmdOpen(true)}
                    onChange={(e) => {
                      setCmdQuery(e.target.value);
                      setCmdOpen(true);
                    }}
                    placeholder="Search students, sections..."
                    className="w-full bg-transparent text-xs outline-none placeholder:text-zinc-400"
                  />
                  <span className="ml-auto rounded bg-white px-1 text-[10px] font-semibold text-zinc-400 border border-[#EAECEF]">
                    ⌘K
                  </span>
                </div>
                {cmdOpen && cmdQuery.trim().length > 0 && (
                  <div className="absolute left-0 top-10 z-50 w-80 rounded-xl border border-slate-200 bg-white p-2 shadow-xl space-y-1 max-h-72 overflow-y-auto">
                    <div className="flex items-center justify-between px-2 py-1 text-[10px] font-bold uppercase text-zinc-400">
                      <span>Quick Jump</span>
                      <button type="button" onClick={() => setCmdOpen(false)} className="hover:text-zinc-700">Esc</button>
                    </div>
                    {navItems
                      .filter((n) => n.label.toLowerCase().includes(cmdQuery.toLowerCase()))
                      .map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            onSelectNav?.(n.id);
                            setCmdOpen(false);
                            setCmdQuery('');
                          }}
                          className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-xs font-semibold text-zinc-700 hover:bg-[#EEF0FF] hover:text-[#2F5BFF]"
                        >
                          {n.icon}
                          <span>Section: {n.label}</span>
                        </button>
                      ))}
                    {state.students
                      .filter(
                        (s) =>
                          s.name.toLowerCase().includes(cmdQuery.toLowerCase()) ||
                          s.rollNumber.toLowerCase().includes(cmdQuery.toLowerCase())
                      )
                      .slice(0, 6)
                      .map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => {
                            onSelectNav?.('students');
                            setCmdOpen(false);
                            setCmdQuery('');
                          }}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-slate-50"
                        >
                          <span className="font-bold text-[#181824]">{s.name}</span>
                          <span className="text-[10px] text-zinc-500">{s.className} · {s.section}</span>
                        </button>
                      ))}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
              {onToggleEmptyState && (
                <button
                  type="button"
                  onClick={onToggleEmptyState}
                  className="hidden sm:inline-flex rounded-lg border border-[#EAECEF] bg-white px-2.5 py-1 text-xs font-semibold text-zinc-600 hover:border-[#2F5BFF] hover:text-[#2F5BFF] transition"
                >
                  {isEmptyState ? 'Live Data' : 'Empty State'}
                </button>
              )}
              {headerActions}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setNotifOpen((p) => !p)}
                  className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#EAECEF] bg-white text-zinc-600 hover:text-[#09090B] transition"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  <span className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-[#EF4444]" />
                </button>
                {notifOpen && (
                  <div className="absolute right-0 top-10 z-50 w-72 sm:w-80 rounded-xl border border-slate-200 bg-white p-3 shadow-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-extrabold text-[#181824]">Recent Activity &amp; Alerts</span>
                      <button type="button" onClick={() => setNotifOpen(false)} className="text-[11px] font-bold text-zinc-400 hover:text-zinc-700">
                        Close
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                      {state.auditLog.slice(0, 6).map((log) => (
                        <div key={log.id} className="rounded-lg bg-slate-50 px-2.5 py-2 text-[11px]">
                          <div className="font-bold text-[#181824]">{log.action}</div>
                          <div className="text-zinc-400">{log.actor} · {log.timestampLabel}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </header>
        )}

        {embedded && (
          <div className="px-4 pt-4 sm:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden flex h-8 w-8 items-center justify-center rounded-xl bg-white text-[#11132E] shadow-xs"
                aria-label="Open navigation"
              >
                <Menu className="h-4 w-4" />
              </button>
              <span className="text-xs font-semibold text-slate-500">{workspaceName}</span>
            </div>
            <div className="flex items-center gap-2">
              {onToggleEmptyState && (
                <button
                  type="button"
                  onClick={onToggleEmptyState}
                  className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-xs hover:text-[#2F5BFF] transition"
                >
                  {isEmptyState ? 'Live Data' : 'Empty State'}
                </button>
              )}
              {headerActions}
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-[1320px] mx-auto px-3 pt-5 pb-24 lg:pb-8 sm:px-8 overflow-x-hidden">
          {children}
        </main>

        <div className="lg:hidden sticky bottom-3 z-30 mx-auto w-full max-w-md px-4 pointer-events-none">
          <nav className="pointer-events-auto flex items-center justify-between gap-1 rounded-full border border-white/90 bg-white/92 p-1.5 backdrop-blur-xl shadow-[0_14px_34px_-10px_rgba(23,22,59,0.22)]">
            {navItems.slice(0, 4).map((item) => {
              const active = item.id === activeNavId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectNav?.(item.id)}
                  className={`flex items-center justify-center gap-1.5 rounded-full py-2 text-xs font-bold transition-all ${
                    active
                      ? 'flex-[1.4] bg-[#17163B] px-3.5 text-white shadow-xs'
                      : 'flex-1 px-2 text-slate-500 hover:text-[#11132E]'
                  }`}
                >
                  {item.icon}
                  {active && <span className="truncate">{item.label}</span>}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
