<?php

namespace App\Providers;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\ServiceProvider;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\MessageConverter;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        config([
            'mail.mailers.brevo' => ['transport' => 'brevo'],
        ]);

        Mail::extend('brevo', function () {
            return new class extends AbstractTransport {
                protected function doSend(SentMessage $message): void
                {
                    $email = MessageConverter::toEmail($message->getOriginalMessage());
                    $from = $email->getFrom()[0];

                    $to = array_map(
                        fn ($address) => [
                            'email' => $address->getAddress(),
                            'name' => $address->getName() ?: $address->getAddress(),
                        ],
                        $email->getTo()
                    );

                    Http::withHeaders([
                        'api-key' => config('mail.mailers.smtp.password'),
                        'accept' => 'application/json',
                    ])->timeout(15)->post('https://api.brevo.com/v3/smtp/email', [
                        'sender' => [
                            'name' => $from->getName() ?: config('mail.from.name'),
                            'email' => $from->getAddress(),
                        ],
                        'to' => $to,
                        'subject' => $email->getSubject(),
                        'htmlContent' => $email->getHtmlBody()
                            ?? nl2br(e($email->getTextBody() ?? '')),
                    ])->throw();
                }

                public function __toString(): string
                {
                    return 'brevo';
                }
            };
        });
    }
}
