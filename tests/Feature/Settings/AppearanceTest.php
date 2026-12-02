<?php

use App\Models\User;
use Inertia\Testing\AssertableInertia as Assert;

test('system name can be updated and is shared with the application', function () {
    $user = User::factory()->create();

    $this->actingAs($user)
        ->get(route('appearance.edit'))
        ->assertInertia(fn (Assert $page) => $page
            ->component('settings/appearance')
            ->where('systemName', config('app.name'))
            ->where('name', config('app.name')),
        );

    $this->actingAs($user)
        ->put(route('appearance.update'), [
            'system_name' => 'Harbor Dental',
        ])
        ->assertSessionHasNoErrors()
        ->assertRedirect(route('appearance.edit'));

    $this->assertDatabaseHas('system_settings', [
        'id' => 1,
        'system_name' => 'Harbor Dental',
    ]);

    $this->actingAs($user)
        ->get(route('appearance.edit'))
        ->assertInertia(fn (Assert $page) => $page
            ->where('systemName', 'Harbor Dental')
            ->where('name', 'Harbor Dental'),
        );
});
