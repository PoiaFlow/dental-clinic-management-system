<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class CaseExtraCharge extends Model
{

    use SoftDeletes;

    protected $fillable = [ 
        'dental_case_id',
        'description',
        'quantity',
        'unit_cost',
        'charge_date',
        'notes',
    ];

    protected function casts(): array
    {
        return [
            'quantity' => 'integer',
            'unit_cost' => 'decimal:2',
            'charge_date' => 'date:Y-m-d',
        ];
    }

    public function dentalCase(): BelongsTo
    {
        return $this->belongsTo(DentalCase::class);
    }

}
