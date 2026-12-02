// src/components/Modal.tsx

import { useEffect } from 'react';
import { usePage } from '@inertiajs/react';
import { X } from 'lucide-react';
import type { ReactNode, MouseEvent } from 'react';

interface ModalProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
    maxWidth?: string;
}

export default function Modal({
    title,
    onClose,
    children,
    maxWidth = 'max-w-lg',
}: ModalProps) {
    const { errors } = usePage().props as { errors?: Record<string, unknown> };
    const messages = Object.values(errors ?? {}).filter(
        (message) => typeof message === 'string',
    );

    // Close on Escape
    useEffect(() => {
        const onKey = (event: KeyboardEvent): void => {
            if (event.key === 'Escape') {
                onClose();
            }
        };

        document.addEventListener('keydown', onKey);

        return () => document.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <div className="modal-backdrop" onMouseDown={onClose}>
            <div
                role="dialog"
                aria-modal="true"
                aria-label={title}
                className={`modal-panel ${maxWidth}`}
                onMouseDown={(event: MouseEvent<HTMLDivElement>) =>
                    event.stopPropagation()
                }
            >
                <div className="flex items-center justify-between px-6 pt-5 pb-2">
                    <h2 className="text-lg font-semibold text-[var(--ink)]">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        className="icon-btn"
                        aria-label="Close"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <div className="px-6 pb-6">
                    {messages.length > 0 && (
                        <div
                            role="alert"
                            className="mb-4 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-700 dark:text-red-300"
                        >
                            <ul className="list-inside list-disc space-y-1">
                                {messages.map((message, index) => (
                                    <li key={`${message}-${index}`}>
                                        {message as string}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                    {children}
                </div>
            </div>
        </div>
    );
}
