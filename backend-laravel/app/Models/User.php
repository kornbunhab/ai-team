<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'email',
        'password_hash',
        'email_verified_at',
        'full_name',
        'phone',
        'avatar_url',
    ];

    protected $hidden = [
        'password_hash',
    ];

    protected $casts = [
        'email_verified_at' => 'datetime',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function getAuthPassword()
    {
        return $this->password_hash;
    }

    public function role()
    {
        return $this->hasOne(UserRole::class, 'user_id', 'id');
    }

    public function status()
    {
        return $this->hasOne(UserStatus::class, 'user_id', 'id');
    }

    public function subscriptions()
    {
        return $this->hasMany(Order::class, 'user_id', 'id')
            ->where('status', 'paid');
    }

    public function apiKey()
    {
        return $this->hasOne(ApiKey::class, 'user_id', 'id');
    }

    public function toolRuns()
    {
        return $this->hasMany(ToolRun::class, 'user_id', 'id');
    }

    public function isAdmin(): bool
    {
        return $this->role?->role === 'admin';
    }

    public function isBanned(): bool
    {
        return $this->status?->status === 'banned';
    }

    public function hasActiveSubscription(): bool
    {
        // Check access_override via user_status or direct flag
        if ($this->status?->status === 'active') {
            // Check if there's an active paid order with valid expiry
            return $this->subscriptions()
                ->where('expires_at', '>', now())
                ->exists();
        }
        return false;
    }

    public function hasAccess(): bool
    {
        // Admin always has access
        if ($this->isAdmin()) return true;

        // Check for active subscription
        return $this->hasActiveSubscription();
    }
}
