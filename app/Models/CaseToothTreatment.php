<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class CaseToothTreatment extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'dental_case_id',
        'tooth_number',
        'treatment_type_id',
        'cost',
        'discount',
        'status',
        'notes',
    ];


    protected function casts(): array
    {
        return [
            'cost' => 'decimal:2',
            'discount' => 'decimal:2',
        ];
    }

    public function dentalCase(): BelongsTo
    {
        return $this->belongsTo(DentalCase::class);
    }

    public function treatmentType(): BelongsTo
    {
        return $this->belongsTo(TreatmentType::class);
    }

}
