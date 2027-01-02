# Deploying with Coolify

One container built from the `Dockerfile`, plus a MySQL database. Inside the
container, Supervisor runs nginx, PHP-FPM, the queue worker and the scheduler.
On every start `docker/entrypoint.sh` waits for the database, runs the migrations,
links storage and caches the configuration.

A push to the deployed branch redeploys automatically when Coolify's GitHub App
source has **Auto Deploy** on (application → Advanced).

## 1. Before you start

- Push the project to a **private** GitHub repository.
- Point the DNS `A` record of `coachhirehub.co.uk` (and `www`, `quotes`) to the VPS IP address.

## 2. Database

In Coolify: **+ New → Database → MySQL**, then Start. Note the internal host name,
database name, user and password shown on its page. Turn on scheduled backups there.

## 3. Application

**+ New → Private Repository**, choose the repo and branch, then set:

| Setting       | Value                                                          |
| ------------- | -------------------------------------------------------------- |
| Build Pack    | Dockerfile                                                     |
| Ports Exposes | `8080`                                                         |
| Domains       | `https://coachhirehub.co.uk,https://quotes.coachhirehub.co.uk` |

**Persistent Storage:** add a volume with destination path `/var/www/storage`
(uploaded logos and operator documents live there).

## 4. Environment variables

```dotenv
APP_NAME="Coach Hire Hub"
# APP_KEY is optional: one is generated on first start and kept on the volume.
APP_URL=https://coachhirehub.co.uk
# Advert page on its own address. Add the DNS record and the domain in Coolify first.
LANDING_HOST=quotes.coachhirehub.co.uk

DB_CONNECTION=mysql
DB_HOST=                      # internal host of the Coolify database
DB_PORT=3306
DB_DATABASE=
DB_USERNAME=
DB_PASSWORD=

MAIL_MAILER=smtp
MAIL_HOST=smtp.hostinger.com  # or your mail provider
MAIL_PORT=465
MAIL_SCHEME=smtps
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM_ADDRESS=            # a mailbox on your domain

MAIL_ADMIN_ADDRESS=info@coachhirehub.co.uk  # gets the new operator alerts

TWILIO_ACCOUNT_SID=           # leave the Twilio values empty to send emails only
TWILIO_AUTH_TOKEN=
TWILIO_FROM=CoachHire         # up to 11 characters, or a Twilio number

GOOGLE_MAPS_API_KEY=          # Geocoding API, restricted to the VPS IP
```

The image already sets `APP_ENV=production`, `APP_DEBUG=false`, `LOG_CHANNEL=stderr`
and turns server-side rendering off.

## 5. Deploy and create the admin

Press **Deploy**. When it is healthy, open the application's **Terminal** tab and run:

```sh
php artisan app:make-admin you@example.com
```

It asks for a name and a password (at least 12 characters with upper and lower case,
numbers and symbols). Then log in at `/login` and set the WhatsApp number under
Application settings.

## 6. Check after deploying

- `/up` answers 200.
- Send a test journey and a test operator sign-up, then approve the operator and
  confirm the email arrives.
- A postcode shows its town.
