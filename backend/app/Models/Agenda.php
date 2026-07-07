<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Agenda extends Model
{
    use HasFactory;

    protected $table = 'jadwal_harian';

    protected $fillable = [
        'user_id',
        'title',
        'category',
        'date',
        'start_time',
        'end_time',
        'location',
        'description',
        'priority',
        'color',
        'is_completed',
    ];

    protected $casts = [
        'date' => 'date',
        'is_completed' => 'boolean',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}