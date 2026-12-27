<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Http;

/** Sends one text message with Twilio. */
class SendSms implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $backoff = 30;

    public function __construct(public string $phone, public string $text) {}

    /** Turns a number as people type it into the +44 form Twilio needs. */
    public static function international(string $phone): string
    {
        $digits = (string) preg_replace('/[^0-9+]/', '', str_replace('(0)', '', $phone));

        return match (true) {
            str_starts_with($digits, '+') => $digits,
            str_starts_with($digits, '00') => '+'.substr($digits, 2),
            str_starts_with($digits, '0') => '+44'.substr($digits, 1),
            default => '+'.$digits,
        };
    }

    public function handle(): void
    {
        $sid = config('services.twilio.sid');
        $token = config('services.twilio.token');

        if (blank($sid) || blank($token)) {
            logger()->info('SMS skipped: Twilio is not set up.');

            return;
        }

        Http::asForm()->withBasicAuth($sid, $token)->timeout(10)
            ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                'To' => self::international($this->phone),
                'From' => config('services.twilio.from'),
                'Body' => $this->text,
            ])
            ->throw();
    }
}
