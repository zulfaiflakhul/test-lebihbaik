<?php

namespace Tests\Feature\Concerns;

use App\Enums\UserRole;
use App\Models\Division;
use App\Models\User;

trait CreatesUsers
{
    protected function createDivision(string $code = 'IT', string $name = 'Teknologi Informasi'): Division
    {
        return Division::create(['code' => $code, 'name' => $name]);
    }

    protected function createUser(UserRole $role = UserRole::Employee, array $attributes = []): User
    {
        if ($role !== UserRole::Admin && ! array_key_exists('division_id', $attributes)) {
            $attributes['division_id'] = ($this->defaultDivision ??= $this->createDivision('GEN', 'Umum'))->id;
        }

        return User::factory()->create(['role' => $role] + $attributes);
    }

    protected function switchUser(User $user): void
    {
        $this->app['auth']->forgetGuards();
        $this->actingAs($user, 'web');
    }

    protected function actingAsRole(UserRole $role): User
    {
        $user = $this->createUser($role);
        $this->actingAs($user, 'web');

        return $user;
    }
}
