<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Fillable(['code', 'name'])]
class Division extends Model
{
    use HasUuids;

    public function users(): HasMany
    {
        return $this->hasMany(User::class);
    }

    public function loans(): HasMany
    {
        return $this->hasMany(Loan::class);
    }
}
