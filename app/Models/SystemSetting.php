<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SystemSetting extends Model
{
    public const GLOBAL_ID = 1;

    protected $fillable = [
        'system_name',
    ];

    public static function systemName(): string
    {
        return (string) (static::query()
            ->whereKey(self::GLOBAL_ID)
            ->value('system_name') ?? config('app.name', 'Laravel'));
    }
}
