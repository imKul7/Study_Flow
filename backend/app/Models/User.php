<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Database\Eloquent\Factories\HasFactory;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $fillable = [
        'name',
        'email',
        'password',
        'role',
        'avatar',
        'university',
        'major',
        'semester',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    // ========================
    // RELATIONSHIPS
    // ========================

    public function subjects()
    {
        return $this->hasMany(Subject::class);
    }

    public function tasks()
    {
        return $this->hasMany(Task::class);
    }

    public function agendas()
{
    return $this->hasMany(Agenda::class);
}

    public function notes()
    {
        return $this->hasMany(Note::class);
    }

    public function studySessions()
    {
        return $this->hasMany(StudySession::class);
    }

    public function goals()
    {
        return $this->hasMany(Goal::class);
    }

    public function achievements()
    {
        return $this->hasMany(Achievement::class);
    }
}