import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';

export interface SearchableSelectOption<Value extends string | number> {
    value: Value;
    label: string;
    searchText?: string;
}

interface SearchableSelectProps<Value extends string | number> {
    id: string;
    value: Value;
    options: SearchableSelectOption<Value>[];
    onValueChange: (value: Value) => void;
    placeholder: string;
    searchPlaceholder: string;
    ariaLabel: string;
    className?: string;
    emptyMessage?: string;
}

export default function SearchableSelect<Value extends string | number>({
    id,
    value,
    options,
    onValueChange,
    placeholder,
    searchPlaceholder,
    ariaLabel,
    className = '',
    emptyMessage = 'No results found.',
}: SearchableSelectProps<Value>) {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [activeIndex, setActiveIndex] = useState(0);
    const containerRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLInputElement>(null);
    const listId = useId();

    const filteredOptions = useMemo(() => {
        const search = query.trim().toLocaleLowerCase();
        if (!search) return options;

        return options.filter((option) =>
            `${option.label} ${option.searchText ?? ''}`
                .toLocaleLowerCase()
                .includes(search),
        );
    }, [options, query]);

    const selectedOption = options.find(
        (option) => String(option.value) === String(value),
    );

    useEffect(() => {
        if (open) searchRef.current?.focus();
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const closeOnOutsideClick = (event: MouseEvent): void => {
            if (
                event.target instanceof Node &&
                !containerRef.current?.contains(event.target)
            ) {
                setOpen(false);
                setQuery('');
            }
        };

        document.addEventListener('mousedown', closeOnOutsideClick);
        return () =>
            document.removeEventListener('mousedown', closeOnOutsideClick);
    }, [open]);

    const choose = (option: SearchableSelectOption<Value>): void => {
        onValueChange(option.value);
        setOpen(false);
        setQuery('');
    };

    return (
        <div ref={containerRef} className="relative">
            <button
                id={id}
                type="button"
                role="combobox"
                aria-label={ariaLabel}
                aria-expanded={open}
                aria-controls={listId}
                aria-haspopup="listbox"
                onClick={() => setOpen((current) => !current)}
                className={`field flex items-center justify-between gap-2 text-left ${className}`}
            >
                <span
                    className={
                        selectedOption
                            ? 'truncate'
                            : 'truncate text-[var(--ink-soft)]'
                    }
                >
                    {selectedOption?.label ?? placeholder}
                </span>
                <ChevronDown
                    aria-hidden="true"
                    className="h-4 w-4 shrink-0 text-[var(--ink-soft)]"
                />
            </button>

            {open && (
                <div className="absolute z-[70] mt-1 w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)] shadow-xl">
                    <div className="relative border-b border-[var(--line)] p-2">
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute top-1/2 left-4 h-4 w-4 -translate-y-1/2 text-[var(--ink-soft)]"
                        />
                        <input
                            ref={searchRef}
                            type="search"
                            role="searchbox"
                            aria-label={searchPlaceholder}
                            placeholder={searchPlaceholder}
                            value={query}
                            onChange={(event) => {
                                setQuery(event.target.value);
                                setActiveIndex(0);
                            }}
                            onKeyDown={(event) => {
                                if (event.key === 'Escape') {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    setOpen(false);
                                    setQuery('');
                                } else if (event.key === 'ArrowDown') {
                                    event.preventDefault();
                                    setActiveIndex((index) =>
                                        Math.min(
                                            index + 1,
                                            filteredOptions.length - 1,
                                        ),
                                    );
                                } else if (event.key === 'ArrowUp') {
                                    event.preventDefault();
                                    setActiveIndex((index) =>
                                        Math.max(index - 1, 0),
                                    );
                                } else if (event.key === 'Enter') {
                                    event.preventDefault();
                                    const option = filteredOptions[activeIndex];
                                    if (option) choose(option);
                                }
                            }}
                            className="field h-9 pl-9"
                        />
                    </div>

                    <div
                        id={listId}
                        role="listbox"
                        aria-label={ariaLabel}
                        className="max-h-56 overflow-y-auto p-1"
                    >
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option, index) => {
                                const selected =
                                    String(option.value) === String(value);

                                return (
                                    <button
                                        key={String(option.value)}
                                        type="button"
                                        role="option"
                                        aria-selected={selected}
                                        onMouseEnter={() =>
                                            setActiveIndex(index)
                                        }
                                        onClick={() => choose(option)}
                                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm ${
                                            index === activeIndex
                                                ? 'bg-[var(--hover)] text-[var(--ink)]'
                                                : 'text-[var(--ink-soft)]'
                                        }`}
                                    >
                                        <span className="truncate">
                                            {option.label}
                                        </span>
                                        {selected && (
                                            <Check
                                                aria-hidden="true"
                                                className="ml-2 h-4 w-4 shrink-0"
                                            />
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <p
                                role="status"
                                className="px-3 py-2 text-sm text-[var(--ink-soft)]"
                            >
                                {emptyMessage}
                            </p>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
