<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class TreatmentType extends Model
{

    use SoftDeletes;

    protected $fillable = [
        'name',
        'default_cost',
        'description',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'default_cost' => 'decimal:2',
        ];
    }

    public function toothTreatments():HasMany
    {
        return $this->hasMany(CaseToothTreatment::class);
    }

}
