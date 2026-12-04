<?php

namespace App\Jobs;

use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Mail;

class SendAdviserRequestEmail implements ShouldQueue
{
    use Queueable;

    public $tries = 3;

    public $timeout = 60;

    public function __construct(
        public string $recipientEmail,
        public string $recipientName,
        public string $projectTitle,
        public string $adviserName,
        public string $event,
        public int $requestId
    ) {}

    public function backoff(): array
    {
        return [30, 120];
    }

    public function handle(): void
    {
        $subject = match ($this->event) {
            'requested' => 'New Adviser Request | ReCall',
            'accepted' => 'Adviser Request Approved | ReCall',
            'declined' => 'Adviser Request Declined | ReCall',
            default => 'Adviser Request Update | ReCall'
        };

        // Direct link to the Adviser Approval page.

        $dashboardUrl = route('adviser-forms.index');

        $data = [
            'recipientName' => $this->recipientName,
            'projectTitle' => $this->projectTitle,
            'adviserName' => $this->adviserName,
            'event' => $this->event,
            'requestId' => $this->requestId,
            'dashboardUrl' => $dashboardUrl
        ];

        Mail::mailer('smtp')->send(
            'emails.adviser-request',
            $data,
            function ($message) use ($subject) {
                $message
                    ->to(
                        $this->recipientEmail,
                        $this->recipientName
                    )
                    ->subject($subject);
            }
        );
    }
}
