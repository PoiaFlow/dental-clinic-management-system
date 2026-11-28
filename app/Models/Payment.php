<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Payment extends Model
{
    protected $fillable = [
        'dental_case_id',
        'amount',
        'payment_date',
        'payment_method',
        'notes',
        'status',
        'voided_at',
        'void_reason',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'decimal:2',
            'payment_date' => 'datetime',
            'voided_at' => 'datetime',
        ];
    }

    public function dentalCase(): BelongsTo
    {
        return $this->belongsTo(DentalCase::class);
    }


    public function refunds(): HasMany
    {
        return $this->hasMany(PaymentRefund::class);
    }
}
