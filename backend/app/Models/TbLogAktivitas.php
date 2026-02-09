<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TbLogAktivitas extends Model
{
    protected $table = 'tb_log_aktivitas';
    protected $primaryKey = 'id_log';
    public $timestamps = false;
    protected $guarded = [];

    public function user()
    {
        return $this->belongsTo(TbUser::class, 'id_user', 'id_user');
    }
}
