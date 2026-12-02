import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

export type LaravelPaginator<T> = {
    data: T[];
    current_page: number;
    last_page: number;
    total: number;
};

export function useAdminList<T>(
    path: string,
    paginator: LaravelPaginator<T>,
    initialSearch = '',
) {
    const [search, setSearch] = useState(initialSearch);

    useEffect(() => {
        setSearch(initialSearch);
    }, [initialSearch]);

    useEffect(() => {
        if (search === initialSearch) return;
        const timer = window.setTimeout(() => {
            router.get(
                path,
                { search: search || undefined, page: 1 },
                {
                    preserveState: true,
                    preserveScroll: true,
                    replace: true,
                },
            );
        }, 250);
        return () => window.clearTimeout(timer);
    }, [initialSearch, path, search]);

    const visitPage = (page: number) => {
        router.get(
            path,
            { search: search || undefined, page },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    return {
        search,
        setSearch,
        rows: paginator.data,
        total: paginator.total,
        page: paginator.current_page,
        totalPages: paginator.last_page,
        visitPage,
    };
}
