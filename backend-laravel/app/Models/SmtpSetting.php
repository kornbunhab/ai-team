<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class SmtpSetting extends Model
{
    protected $table = 'smtp_settings';

    protected $fillable = [
        'host', 'port', 'username', 'password_encrypted',
        'secure', 'from_email', 'from_name', 'is_active', 'provider_name',
    ];

    protected $hidden = ['password_encrypted'];

    protected $casts = [
        'is_active' => 'boolean',
        'port' => 'integer',
    ];
}
