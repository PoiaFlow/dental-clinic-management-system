<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AppearanceController extends Controller
{
    public function edit(): Response
    {
        return Inertia::render('settings/appearance', [
            'systemName' => SystemSetting::systemName(),
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'system_name' => ['required', 'string', 'max:100'],
        ]);

        SystemSetting::query()->updateOrCreate(
            ['id' => SystemSetting::GLOBAL_ID],
            ['system_name' => $validated['system_name']],
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => __('System name updated.'),
        ]);

        return to_route('appearance.edit');
    }
}
