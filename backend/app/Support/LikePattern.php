<?php

namespace App\Support;

final class LikePattern
{
    public static function contains(string $term): string
    {
        return '%'.addcslashes($term, '%_\\').'%';
    }
}
