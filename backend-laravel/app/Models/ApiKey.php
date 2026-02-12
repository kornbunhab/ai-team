<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ApiKey extends Model
{
    protected $fillable = ['user_id', 'provider', 'api_key'];

    protected $hidden = ['api_key'];

    public function getMaskedKeyAttribute(): string
    {
        $key = $this->api_key;
        if (strlen($key) <= 8) return '****';
        return substr($key, 0, 4) . '****' . substr($key, -4);
    }
}
