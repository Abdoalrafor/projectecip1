<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Role extends Model
{
    use HasFactory;

    protected $fillable = [
        'name'
    ];

    public function users()
    {
        return $this->hasMany(User::class);
    }

    public function getNameFrAttribute()
    {
        $names = [
            'admin' => 'Administrateur',
            'manager' => 'Manager',
            'user' => 'Utilisateur'
        ];

        return $names[$this->name] ?? $this->name;
    }
}

