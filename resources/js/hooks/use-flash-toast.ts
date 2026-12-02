import { router } from '@inertiajs/react';
import { useEffect } from 'react';
import { toast } from 'sonner';
import type { FlashToast } from '@/types/ui';

export function useFlashToast(): void {
    useEffect(() => {
        const showToast = (data: FlashToast | undefined): void => {
            if (data) {
                toast[data.type](data.message);
            }
        };

        const removeFlashListener = router.on('flash', (event) => {
            const flash = (event as CustomEvent).detail?.flash;
            showToast(flash?.toast as FlashToast | undefined);
        });

        const removeSuccessListener = router.on('success', (event) => {
            const props = event.detail.page.props as {
                flash?: { toast?: FlashToast };
            };
            showToast(props.flash?.toast);
        });

        return () => {
            removeFlashListener();
            removeSuccessListener();
        };
    }, []);
}
