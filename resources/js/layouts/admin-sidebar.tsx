import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    Bone,
    Calendar,
    DollarSign,
    LayoutDashboard,
    LogOut,
    Pin,
    PinOff,
    Settings,
    Stethoscope,
    Users,
    Wallet,
    X,
    type LucideIcon,
} from 'lucide-react';

type Props = {
    mobileOpen: boolean;
    onClose: () => void;
};

type Item = { label: string; path: string; icon: LucideIcon };
type Section = { title: string; items: Item[] };

const sections: Section[] = [
    {
        title: 'Main',
        items: [
            { label: 'Overview', path: '/dashboard', icon: LayoutDashboard },
            { label: 'Patients', path: '/patients', icon: Users },
            { label: 'Appointments', path: '/appointments', icon: Calendar },
            { label: 'Dental Cases', path: '/dental-cases', icon: Stethoscope },
        ],
    },
    {
        title: 'Tooth Treatments',
        items: [
            { label: 'Treatment Types', path: '/treatment-types', icon: Bone },
            {
                label: 'Tooth Treatments',
                path: '/case-tooth-treatments',
                icon: Stethoscope,
            },
            {
                label: 'Extra Charges',
                path: '/case-extra-charges',
                icon: DollarSign,
            },
            { label: 'Payments', path: '/payments', icon: Wallet },
        ],
    },
    {
        title: 'System',
        items: [
            { label: 'Settings', path: '/settings/profile', icon: Settings },
        ],
    },
];

const reveal = (expanded: boolean) =>
    `whitespace-nowrap transition-all duration-300 ease-out ${expanded ? 'translate-x-0 opacity-100 delay-75' : 'pointer-events-none -translate-x-2 opacity-0'}`;

function isActive(url: string, path: string): boolean {
    const current = url.split('?')[0];
    return path === '/dashboard'
        ? current === path
        : current === path || current.startsWith(`${path}/`);
}

export default function AdminSidebar({ mobileOpen, onClose }: Props) {
    const { props, url } = usePage<{ name: string }>();
    const clinicName = props.name || 'Dental Clinic';
    const [hovered, setHovered] = useState(false);
    const [focused, setFocused] = useState(false);
    const [sidebarPinned, setSidebarPinned] = useState(
        () =>
            typeof window !== 'undefined' &&
            window.localStorage.getItem('sidebar-pinned') === 'true',
    );
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const expanded = hovered || focused || sidebarPinned;

    useEffect(() => {
        if (!mobileOpen) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [mobileOpen, onClose]);

    useEffect(
        () => () => {
            if (timer.current) clearTimeout(timer.current);
        },
        [],
    );

    const togglePin = () => {
        setSidebarPinned((value) => {
            window.localStorage.setItem('sidebar-pinned', String(!value));
            return !value;
        });
    };

    const panel = (isExpanded: boolean, close?: () => void, showPin = true) => (
        <div className="flex h-full w-full flex-col p-3">
            <div className="flex h-12 shrink-0 items-center">
                <span className="grid h-12 w-12 shrink-0 place-items-center">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-gradient-to-br from-red-500 to-orange-700 text-lg font-bold text-white shadow-md">
                        {clinicName.trim().charAt(0).toUpperCase() || 'C'}
                    </span>
                </span>
                <div
                    className={`min-w-0 flex-1 leading-tight ${reveal(isExpanded)}`}
                >
                    <p className="truncate text-[15px] font-semibold text-neutral-950 dark:text-white">
                        {clinicName}
                    </p>
                    <p className="text-xs text-neutral-400 dark:text-neutral-500">
                        Administration
                    </p>
                </div>
                {close && (
                    <button
                        type="button"
                        onClick={close}
                        aria-label="Close navigation"
                        className="mr-1 grid h-9 w-9 place-items-center rounded-full text-neutral-500 hover:bg-neutral-100 dark:hover:bg-white/10"
                    >
                        <X className="h-4 w-4" />
                    </button>
                )}
            </div>

            <nav className="mt-3 flex-1 [scrollbar-width:none] overflow-x-hidden overflow-y-auto [&::-webkit-scrollbar]:hidden">
                {sections.map((section) => (
                    <div key={section.title} className="mb-1">
                        <div className="relative flex h-8 items-center">
                            <span
                                className={`absolute inset-x-2 h-px bg-neutral-200 transition-opacity duration-300 dark:bg-white/10 ${isExpanded ? 'opacity-0' : 'opacity-100'}`}
                            />
                            <span
                                className={`pl-3 text-[11px] font-semibold tracking-[0.08em] text-neutral-400 uppercase dark:text-neutral-500 ${reveal(isExpanded)}`}
                            >
                                {section.title}
                            </span>
                        </div>
                        <ul className="space-y-1">
                            {section.items.map((item) => {
                                const Icon = item.icon;
                                const active = isActive(url, item.path);
                                return (
                                    <li key={item.path}>
                                        <Link
                                            href={item.path}
                                            onClick={close}
                                            title={
                                                isExpanded
                                                    ? undefined
                                                    : item.label
                                            }
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                            className={`group/item relative flex h-12 w-full items-center rounded-2xl text-sm font-medium transition-colors duration-200 ${active ? 'bg-neutral-950 text-white shadow-lg shadow-black/10 dark:bg-white dark:text-neutral-950' : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white'}`}
                                        >
                                            <span className="grid h-12 w-12 shrink-0 place-items-center">
                                                <Icon className="h-[19px] w-[19px] transition-transform duration-200 group-hover/item:scale-110" />
                                            </span>
                                            <span
                                                className={`flex-1 truncate text-left ${reveal(isExpanded)}`}
                                            >
                                                {item.label}
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                ))}
            </nav>

            <div className="mt-2 shrink-0 space-y-1 border-t border-neutral-200/80 pt-3 dark:border-white/10">
                {showPin && (
                    <button
                        type="button"
                        onClick={togglePin}
                        title={
                            isExpanded
                                ? undefined
                                : sidebarPinned
                                  ? 'Unpin sidebar'
                                  : 'Pin sidebar'
                        }
                        className="flex h-11 w-full items-center rounded-2xl text-sm font-medium text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-950 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white"
                    >
                        <span className="grid h-11 w-12 shrink-0 place-items-center">
                            {sidebarPinned ? (
                                <PinOff className="h-[18px] w-[18px]" />
                            ) : (
                                <Pin className="h-[18px] w-[18px]" />
                            )}
                        </span>
                        <span
                            className={`flex-1 truncate text-left ${reveal(isExpanded)}`}
                        >
                            {sidebarPinned ? 'Unpin sidebar' : 'Pin sidebar'}
                        </span>
                    </button>
                )}
                <button
                    type="button"
                    onClick={() => router.post('/logout')}
                    title={isExpanded ? undefined : 'Log out'}
                    className="flex h-11 w-full items-center rounded-2xl text-sm font-medium text-neutral-500 transition-colors hover:bg-red-50 hover:text-red-600 dark:text-neutral-400 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                >
                    <span className="grid h-11 w-12 shrink-0 place-items-center">
                        <LogOut className="h-[18px] w-[18px]" />
                    </span>
                    <span
                        className={`flex-1 truncate text-left ${reveal(isExpanded)}`}
                    >
                        Log out
                    </span>
                </button>
            </div>
        </div>
    );

    return (
        <>
            <div
                className="relative hidden shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:block"
                style={{ width: (sidebarPinned ? 264 : 72) + 24 }}
            >
                <aside
                    aria-label="Sidebar"
                    onMouseEnter={() => {
                        if (timer.current) clearTimeout(timer.current);
                        timer.current = setTimeout(() => setHovered(true), 80);
                    }}
                    onMouseLeave={() => {
                        if (timer.current) clearTimeout(timer.current);
                        timer.current = setTimeout(
                            () => setHovered(false),
                            140,
                        );
                    }}
                    onFocus={(event) => {
                        if (
                            event.target instanceof HTMLElement &&
                            event.target.matches(':focus-visible')
                        )
                            setFocused(true);
                    }}
                    onBlur={(event) => {
                        if (
                            !event.currentTarget.contains(
                                event.relatedTarget as Node,
                            )
                        )
                            setFocused(false);
                    }}
                    style={{ width: expanded ? 264 : 72 }}
                    className={`absolute top-3 bottom-3 left-3 z-40 overflow-hidden rounded-[28px] bg-white ring-1 ring-black/5 transition-[width,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] dark:bg-[#141416] dark:ring-white/10 ${expanded && !sidebarPinned ? 'shadow-2xl shadow-black/10 dark:shadow-black/50' : 'shadow-[0_8px_30px_rgba(0,0,0,0.04)]'}`}
                >
                    {panel(expanded)}
                </aside>
            </div>
            <div
                className={`fixed inset-0 z-50 md:hidden ${mobileOpen ? '' : 'pointer-events-none'}`}
            >
                <button
                    type="button"
                    aria-label="Close navigation"
                    onClick={onClose}
                    className={`absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${mobileOpen ? 'opacity-100' : 'opacity-0'}`}
                />
                <aside
                    className={`absolute top-3 bottom-3 left-3 w-[264px] max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-[28px] bg-white shadow-2xl ring-1 ring-black/5 transition-transform duration-300 ease-out dark:bg-[#141416] dark:ring-white/10 ${mobileOpen ? 'translate-x-0' : '-translate-x-[110%]'}`}
                >
                    {panel(true, onClose, false)}
                </aside>
            </div>
        </>
    );
}
