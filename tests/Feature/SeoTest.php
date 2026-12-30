<?php

use App\Models\Setting;
use App\Models\User;
use App\Services\Seo;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

uses(TestCase::class, RefreshDatabase::class);

function seoForm(array $pages = [], string $code = ''): array
{
    return ['google_verification' => $code, 'pages' => [
        ...array_map(fn () => ['title' => '', 'description' => ''], Seo::PAGES),
        ...$pages,
    ]];
}

test('every public page has its own title and description in the html', function () {
    $titles = [];

    foreach (Seo::PAGES as $page) {
        $html = $this->get(route($page['route']))->assertOk()
            ->assertSee('<link rel="canonical" href="'.route($page['route']).'">', false)
            ->assertSee('<meta name="description" content="'.e($page['description']).'"', false)
            ->assertDontSee('noindex', false)
            ->getContent();

        expect($html)->toContain('<title>'.e($page['title'].' - '.config('app.name')).'</title>');
        $titles[] = $page['title'];
    }

    expect($titles)->toHaveCount(count(array_unique($titles)));
});

test('other pages stay out of search engines', function () {
    foreach (['login', 'quotes.received', 'operators.received'] as $route) {
        $this->get(route($route))->assertOk()
            ->assertSee('<meta name="robots" content="noindex">', false)
            ->assertDontSee('rel="canonical"', false);
    }
});

test('the canonical address never has www', function () {
    $this->get('https://www.example.test/get-quotes')
        ->assertSee('<link rel="canonical" href="https://example.test/get-quotes">', false);
});

test('the sitemap lists the public pages and robots.txt points to it', function () {
    $sitemap = $this->get('/sitemap.xml')->assertOk()->assertHeader('Content-Type', 'application/xml');
    $urls = array_map(strval(...), iterator_to_array(simplexml_load_string($sitemap->getContent())->url->loc ?? [], false));

    expect(substr_count($sitemap->getContent(), '<loc>'))->toBe(count(Seo::PAGES))
        ->and($urls)->toContain(route('home'));

    $this->get('/robots.txt')->assertOk()->assertSee('Sitemap: '.route('sitemap'), false);
    expect(public_path('robots.txt'))->not->toBeFile();
});

test('the home page describes the business', function () {
    Setting::put(['whatsapp_number' => '+44 7700 900000', 'app_name' => 'A </script> Name']);

    $html = $this->get(route('home'))->getContent();
    preg_match('~<script type="application/ld\+json">(.*?)</script>~s', $html, $match);
    $business = json_decode($match[1], true, flags: JSON_THROW_ON_ERROR)['@graph'][0];

    expect($business['name'])->toBe('A </script> Name')
        ->and($business['telephone'])->toBe('+447700900000');

    $this->get(route('terms'))->assertDontSee('application/ld+json', false);
});

test('admin can change the texts and go back to the standard ones', function () {
    $this->actingAs(User::factory()->admin()->create());
    $this->get(route('admin.seo.edit'))->assertOk()
        ->assertInertia(fn ($page) => $page->component('admin/settings/seo')->has('pages', count(Seo::PAGES)));

    $this->post(route('admin.seo.update'), seoForm(
        ['home' => ['title' => 'Cheap "coach" hire', 'description' => 'My own text']],
        '<meta name="google-site-verification" content="abc_123-X" />',
    ))->assertRedirect(route('admin.seo.edit'))->assertSessionHasNoErrors();

    $this->get(route('home'))
        ->assertSee('<title>'.e('Cheap "coach" hire - '.config('app.name')).'</title>', false)
        ->assertSee('<meta property="og:title" content="'.e('Cheap "coach" hire - '.config('app.name')).'">', false)
        ->assertSee('<meta name="description" content="My own text"', false)
        ->assertSee('<meta name="google-site-verification" content="abc_123-X">', false);

    $this->post(route('admin.seo.update'), seoForm())->assertSessionHasNoErrors();
    $this->get(route('home'))
        ->assertSee(e(Seo::PAGES['home']['title']), false)
        ->assertDontSee('google-site-verification', false);
});

test('a title that already has the site name is left as it is', function () {
    Setting::put(['seo_home_title' => config('app.name').' | Quotes']);

    $this->get(route('home'))->assertSee('<title>'.e(config('app.name').' | Quotes').'</title>', false);
});

test('wrong seo input is refused and other users have no access', function () {
    $this->actingAs(User::factory()->create())->get(route('admin.seo.edit'))->assertForbidden();
    $this->post(route('admin.seo.update'), seoForm())->assertForbidden();

    $this->actingAs(User::factory()->admin()->create())
        ->post(route('admin.seo.update'), seoForm(['home' => ['title' => str_repeat('a', 71), 'description' => '']], '<script>'))
        ->assertSessionHasErrors(['pages.home.title', 'google_verification']);

    $this->post(route('admin.seo.update'), ['pages' => ['other' => ['title' => 'x']]])->assertSessionHasErrors('pages');
});
