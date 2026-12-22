<?php

namespace App\Enums;

enum Role: string
{
    case Admin = 'admin';
    case User = 'user';

    /** Route name of the dashboard this role lands on. */
    public function dashboardRoute(): string
    {
        return $this->value.'.dashboard';
    }
}
