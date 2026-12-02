<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class DentalCase extends Model
{

    use SoftDeletes;

    protected $fillable = [
        'patient_id',
        'problem_description',
        'diagnosis',
        'case_date',
        'notes',
    ];

    
    protected function casts()
    {
        return [
            'case_date' => 'date:Y-m-d',
        ];
    }

    public function patient(): BelongsTo
    {
        return $this->belongsTo(Patient::class);
    }

    public function toothTreatments(): HasMany
    {
        return $this->hasMany(CaseToothTreatment::class);
    }

    public function extraCharges(): HasMany
    {
        return $this->hasMany(CaseExtraCharge::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
