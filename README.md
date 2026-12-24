# Coach Hire Hub

UK minibus and coach hire quote marketplace. Laravel 13, React 19, Inertia 3,
TypeScript, Tailwind 4.

## Run locally

```sh
composer setup
composer run dev
```

Open http://localhost:8000. `php artisan db:seed` **empties the whole database**
and creates the accounts listed in `database/seeders/DatabaseSeeder.php`.

## What is built (milestone 1)

- Landing page, journey form and operator sign-up
- Admin: approve or reject operators (approval sends an email), view, edit and
  remove journeys, application settings
- WhatsApp link on every page

Set `GOOGLE_MAPS_API_KEY` to check postcodes and show the town.

## Checks

```sh
composer test
npm run check
npm run types:check
```

## Deploy

See [DEPLOY.md](DEPLOY.md).

## Credits

Login and dashboard screens follow [unslop](https://github.com/heydamir/unslop)
by Damir Sokolovsky (CC BY 4.0).
