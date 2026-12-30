<?php

namespace App\Http\Controllers;

use App\Services\Seo;
use Illuminate\Http\Response;

/** The two files that search engines ask for. */
class SearchEngineController extends Controller
{
    public function sitemap(): Response
    {
        $urls = implode('', array_map(fn (string $url) => '<url><loc>'.e($url).'</loc></url>', Seo::urls()));

        return response(
            '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'.$urls.'</urlset>',
            headers: ['Content-Type' => 'application/xml'],
        );
    }

    /** Private pages carry a noindex tag, which only works while they are not blocked here. */
    public function robots(): Response
    {
        return response(
            "User-agent: *\nDisallow:\n\nSitemap: ".Seo::url('sitemap')."\n",
            headers: ['Content-Type' => 'text/plain; charset=UTF-8'],
        );
    }
}
