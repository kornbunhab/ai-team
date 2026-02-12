<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Admin extends Authenticatable
{
    use HasApiTokens;

    protected $fillable = [
        'username',
        'password_hash',
        'auth_token',
        'token_expiry',
    ];

    protected $hidden = [
        'password_hash',
        'auth_token',
    ];

    public function getAuthPassword()
    {
        return $this->password_hash;
    }
}
