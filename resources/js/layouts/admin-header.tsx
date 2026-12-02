import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    Calendar,
    DollarSign,
    Heart,
    LayoutDashboard,
    Menu,
    Moon,
    Notebook,
    Search,
    Settings,
    Sun,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { useAppearance } from '@/hooks/use-appearance';
import type { User } from '@/types/auth';

type Props = {
    onMenuClick: () => void;
};

type SearchItem = {
    label: string;
    hint: string;
    path: string;
    icon: LucideIcon;
};

const searchItems: SearchItem[] = [
    {
        label: 'Overview',
        hint: 'Dashboard and summary',
        path: '/dashboard',
        icon: LayoutDashboard,
    },
    {
        label: 'Patients',
        hint: 'Manage patient records',
        path: '/patients',
        icon: Users,
    },
    {
        label: 'Appointments',
        hint: 'View and manage appointments',
        path: '/appointments',
        icon: Calendar,
    },
    {
        label: 'Dental Cases',
        hint: 'View and manage cases',
        path: '/dental-cases',
        icon: Heart,
    },
    {
        label: 'Treatment Types',
        hint: 'Manage treatment types',
        path: '/treatment-types',
        icon: Notebook,
    },
    {
        label: 'Tooth Treatments',
        hint: 'Manage treatments by tooth',
        path: '/case-tooth-treatments',
        icon: Heart,
    },
    {
        label: 'Extra Charges',
        hint: 'Manage case charges',
        path: '/case-extra-charges',
        icon: DollarSign,
    },
    {
        label: 'Payments',
        hint: 'Payments, refunds, and voids',
        path: '/payments',
        icon: DollarSign,
    },
    {
        label: 'Settings',
        hint: 'Profile, security, and appearance',
        path: '/settings/profile',
        icon: Settings,
    },
];

function initials(name: string): string {
    return (
        name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map((part) => part[0]?.toUpperCase())
            .join('') || 'A'
    );
}

export default function AdminHeader({ onMenuClick }: Props) {
    const { props, url } = usePage<{ auth: { user: User }; name: string }>();
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const wrapperRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const pageTitle =
        searchItems.find((item) => url.split('?')[0].startsWith(item.path))
            ?.label ?? 'Overview';
    const results = useMemo(() => {
        const value = query.trim().toLowerCase();
        return value
            ? searchItems.filter((item) =>
                  `${item.label} ${item.hint}`.toLowerCase().includes(value),
              )
            : searchItems;
    }, [query]);

    const close = useCallback(() => setOpen(false), []);

    useEffect(() => {
        if (!open) return;
        const onOutside = (event: MouseEvent | TouchEvent) => {
            if (!wrapperRef.current?.contains(event.target as Node)) close();
        };
        document.addEventListener('mousedown', onOutside);
        document.addEventListener('touchstart', onOutside);
        return () => {
            document.removeEventListener('mousedown', onOutside);
            document.removeEventListener('touchstart', onOutside);
        };
    }, [close, open]);

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => {
            if (
                (event.metaKey || event.ctrlKey) &&
                event.key.toLowerCase() === 'k'
            ) {
                event.preventDefault();
                inputRef.current?.focus();
                setOpen(true);
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, []);

    const navigate = (path: string) => {
        router.visit(path);
        setQuery('');
        setOpen(false);
    };

    const user = props.auth?.user;
    const themeIsDark = resolvedAppearance === 'dark';

    return (
        <header className="relative z-30 flex h-[76px] shrink-0 items-center gap-3 px-4 sm:px-6">
            <button
                type="button"
                onClick={onMenuClick}
                aria-label="Open navigation"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-neutral-700 shadow-sm ring-1 ring-black/5 transition-colors hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none md:hidden dark:bg-[#141416] dark:text-neutral-200 dark:ring-white/10 dark:hover:bg-white/5"
            >
                <Menu className="h-5 w-5" />
            </button>

            <div className="hidden min-w-[155px] xl:block">
                <p className="max-w-full truncate text-[10px] font-semibold tracking-[0.16em] text-neutral-400 uppercase dark:text-neutral-500">
                    {props.name}
                </p>
                <p className="mt-0.5 truncate text-sm font-semibold text-neutral-900 dark:text-white">
                    {pageTitle}
                </p>
            </div>

            <div
                ref={wrapperRef}
                className="relative min-w-0 flex-1 xl:mx-auto xl:max-w-[430px]"
            >
                <div
                    className={`flex h-11 items-center gap-3 rounded-full bg-white px-4 shadow-sm ring-1 ring-black/5 transition-shadow dark:bg-[#141416] dark:ring-white/10 ${open ? 'ring-2 ring-teal-600/35' : ''}`}
                >
                    <Search className="h-[17px] w-[17px] shrink-0 text-neutral-400" />
                    <input
                        ref={inputRef}
                        value={query}
                        onChange={(event) => {
                            setQuery(event.target.value);
                            setOpen(true);
                        }}
                        onFocus={() => setOpen(true)}
                        onKeyDown={(event) => {
                            if (event.key === 'Escape') {
                                setQuery('');
                                close();
                                inputRef.current?.blur();
                            }
                            if (event.key === 'Enter' && results[0]) {
                                event.preventDefault();
                                navigate(results[0].path);
                            }
                        }}
                        type="search"
                        placeholder="Search admin sections…"
                        aria-label="Search admin sections"
                        aria-expanded={open}
                        aria-controls="admin-search-results"
                        className="min-w-0 flex-1 bg-transparent text-sm text-neutral-900 outline-none placeholder:text-neutral-400 dark:text-white [&::-webkit-search-cancel-button]:hidden"
                    />
                    <kbd className="hidden shrink-0 rounded-lg bg-neutral-100 px-2 py-1 text-[10px] font-medium text-neutral-500 sm:block dark:bg-white/10 dark:text-neutral-400">
                        Ctrl K
                    </kbd>
                </div>
                {open && (
                    <div
                        id="admin-search-results"
                        role="listbox"
                        aria-label="Admin sections"
                        className="absolute inset-x-0 top-full z-50 mt-2 max-h-80 overflow-y-auto rounded-2xl bg-white p-2 shadow-2xl ring-1 shadow-black/10 ring-black/5 dark:bg-[#1A1A1D] dark:ring-white/10"
                    >
                        <p className="px-3 pt-2 pb-1 text-[10px] font-semibold tracking-[0.12em] text-neutral-400 uppercase">
                            {query ? 'Sections' : 'Go to'}
                        </p>
                        {results.length ? (
                            results.map((item) => {
                                const Icon = item.icon;
                                return (
                                    <button
                                        key={item.path}
                                        type="button"
                                        role="option"
                                        onClick={() => navigate(item.path)}
                                        className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-teal-50 focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:outline-none dark:hover:bg-white/5"
                                    >
                                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-500/10 dark:text-teal-300">
                                            <Icon className="h-4 w-4" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block text-xs font-semibold text-neutral-900 dark:text-white">
                                                {item.label}
                                            </span>
                                            <span className="mt-0.5 block truncate text-[10px] text-neutral-500 dark:text-neutral-400">
                                                {item.hint}
                                            </span>
                                        </span>
                                        <span className="text-xs text-neutral-400">
                                            ↵
                                        </span>
                                    </button>
                                );
                            })
                        ) : (
                            <p className="px-3 py-5 text-center text-xs text-neutral-400">
                                No admin section matches “{query}”.
                            </p>
                        )}
                    </div>
                )}
            </div>

            <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
                <button
                    type="button"
                    onClick={() =>
                        updateAppearance(themeIsDark ? 'light' : 'dark')
                    }
                    aria-label={`Switch to ${themeIsDark ? 'light' : 'dark'} theme`}
                    title={`Switch to ${themeIsDark ? 'light' : 'dark'} theme`}
                    className="grid h-10 w-10 place-items-center rounded-full bg-white text-neutral-600 shadow-sm ring-1 ring-black/5 transition-colors outline-none hover:bg-neutral-50 focus-visible:ring-2 focus-visible:ring-teal-600 dark:bg-[#141416] dark:text-neutral-300 dark:ring-white/10 dark:hover:bg-white/5"
                >
                    {themeIsDark ? (
                        <Sun className="h-[18px] w-[18px]" />
                    ) : (
                        <Moon className="h-[18px] w-[18px]" />
                    )}
                </button>
                <div className="flex min-w-0 items-center gap-2.5">
                    <span
                        aria-hidden="true"
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-teal-100 text-xs font-bold text-teal-800 ring-1 ring-teal-700/10 dark:bg-teal-400/15 dark:text-teal-100 dark:ring-teal-300/20"
                    >
                        {initials(user?.name ?? '')}
                    </span>
                    <span className="hidden min-w-0 sm:block">
                        <span className="block max-w-36 truncate text-xs font-semibold text-neutral-800 dark:text-neutral-100">
                            {user?.name ?? 'Administrator'}
                        </span>
                        <span className="mt-0.5 block text-[10px] text-neutral-400 dark:text-neutral-500">
                            {user?.email ?? ''}
                        </span>
                    </span>
                </div>
            </div>
        </header>
    );
}
