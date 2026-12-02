<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Patient extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'first_name',
        'last_name',
        'gender',
        'date_of_birth',
        'phone',
        'address',
    ];

   
    protected function casts():array
    {
        return [
            'date_of_birth' => 'date:Y-m-d',
        ];
    }

    //  public function dentalCases(): HasMany
    // {
    //     return $this->hasMany(DentalCase::class);
    // }
    public function dentalCases():HasMany
    {
        return $this->hasMany(DentalCase :: class);
    }


    public function appointments():HasMany
    {
        return $this->hasMany(Appointment::class);
    }

}
