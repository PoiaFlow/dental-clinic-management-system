import { Head, useForm } from '@inertiajs/react';
import type { FormEvent } from 'react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    edit as editAppearance,
    update as updateAppearance,
} from '@/routes/appearance';

type Props = {
    systemName: string;
};

export default function Appearance({ systemName }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        system_name: systemName,
    });

    const submit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();
        put(updateAppearance.url(), { preserveScroll: true });
    };

    return (
        <>
            <Head title="Appearance settings" />

            <h1 className="sr-only">Appearance settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Appearance settings"
                    description="Update the appearance settings for your account"
                />
                <AppearanceTabs />

                <div className="space-y-6 border-t border-border pt-6">
                    <Heading
                        variant="small"
                        title="System information"
                        description="Set the name displayed throughout the application."
                    />

                    <form onSubmit={submit} className="space-y-6">
                        <div className="grid gap-2">
                            <Label htmlFor="system_name">System name</Label>
                            <Input
                                id="system_name"
                                name="system_name"
                                value={data.system_name}
                                maxLength={100}
                                required
                                onChange={(event) =>
                                    setData('system_name', event.target.value)
                                }
                            />
                            <InputError message={errors.system_name} />
                        </div>

                        <Button type="submit" disabled={processing}>
                            Save system name
                        </Button>
                    </form>
                </div>
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Appearance settings',
            href: editAppearance(),
        },
    ],
};
