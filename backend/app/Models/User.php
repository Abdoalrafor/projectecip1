<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * الحقول التي يمكن تعبئتها جماعياً
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'role_id',
    ];

    /**
     * الحقول التي يجب إخفاؤها عند التسلسل
     *
     * @var array<int, string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * الحقول التي يجب تحويل أنواعها
     *
     * @var array<string, string>
     */
    protected $casts = [
        'email_verified_at' => 'datetime',
        'password' => 'hashed',
    ];

    /**
     * العلاقة: المستخدم ينتمي إلى دور (Role)
     */
    public function role()
    {
        return $this->belongsTo(Role::class);
    }

    /**
     * العلاقة: المستخدم لديه العديد من المهام (Tasks) كمستخدم معين
     */
    public function tasks()
    {
        return $this->hasMany(Task::class, 'user_id');
    }

    /**
     * العلاقة: المستخدم لديه العديد من المهام (Tasks) كمستخدم قام بتعيينها
     */
    public function assignedTasks()
    {
        return $this->hasMany(Task::class, 'assigned_by');
    }

    /**
     * التحقق مما إذا كان المستخدم هو مدير (Admin)
     */
    public function isAdmin()
    {
        return $this->role_id === 1; // 1 = admin
    }

    /**
     * التحقق مما إذا كان المستخدم هو مدير (Manager)
     */
    public function isManager()
    {
        return $this->role_id === 2; // 2 = manager
    }

    /**
     * التحقق مما إذا كان المستخدم هو مستخدم عادي (User)
     */
    public function isUser()
    {
        return $this->role_id === 3; // 3 = user
    }

    /**
     * نطاق الاستعلام: الحصول على المستخدمين الإداريين فقط (Admin و Manager)
     */
    public function scopeAdmins($query)
    {
        return $query->whereIn('role_id', [1, 2]);
    }

    /**
     * نطاق الاستعلام: الحصول على المستخدمين العاديين فقط
     */
    public function scopeRegularUsers($query)
    {
        return $query->where('role_id', 3);
    }

    /**
     * نطاق الاستعلام: البحث عن المستخدمين بالاسم أو البريد الإلكتروني
     */
    public function scopeSearch($query, $search)
    {
        return $query->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
    }

    /**
     * الحصول على اسم الدور بالفرنسية
     */
    public function getRoleNameAttribute()
    {
        $roles = [
            1 => 'Administrateur',
            2 => 'Manager',
            3 => 'Utilisateur'
        ];

        return $roles[$this->role_id] ?? 'Inconnu';
    }

    /**
     * الحصول على عدد المهام النشطة للمستخدم
     */
    public function getActiveTasksCountAttribute()
    {
        return $this->tasks()
                    ->whereIn('status', ['todo', 'in_progress'])
                    ->count();
    }

    /**
     * الحصول على عدد المهام المكتملة للمستخدم
     */
    public function getCompletedTasksCountAttribute()
    {
        return $this->tasks()
                    ->where('status', 'done')
                    ->count();
    }

    /**
     * التحقق مما إذا كان المستخدم يمكنه إدارة مستخدم آخر
     */
    public function canManageUser($targetUser)
    {
        // المدير يمكنه إدارة الجميع
        if ($this->isAdmin()) {
            return true;
        }

        // المدير يمكنه إدارة المديرين والمستخدمين العاديين ولكن ليس المديرين
        if ($this->isManager()) {
            return !$targetUser->isAdmin();
        }

        // المستخدم العادي لا يمكنه إدارة أي أحد
        return false;
    }

    /**
     * التحقق مما إذا كان المستخدم يمكنه إدارة مهمة معينة
     */
    public function canManageTask($task)
    {
        // المدير يمكنه إدارة جميع المهام
        if ($this->isAdmin()) {
            return true;
        }

        // المدير يمكنه إدارة المهام التي عينها أو المخصصة لفريقه
        if ($this->isManager()) {
            return $task->assigned_by === $this->id || 
                   $this->assignedTasks()->where('id', $task->id)->exists();
        }

        // المستخدم العادي يمكنه فقط رؤية مهامه
        return $task->user_id === $this->id;
    }

    /**
     * تخصيص رسالة إعادة تعيين كلمة المرور
     */
    public function sendPasswordResetNotification($token)
    {
        $this->notify(new \App\Notifications\ResetPasswordNotification($token));
    }
}