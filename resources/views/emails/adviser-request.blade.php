<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport"
          content="width=device-width, initial-scale=1">
    <title>ReCall Notification</title>
</head>

<body style="margin:0;padding:0;background:#f4f5f7;
             font-family:Arial,sans-serif;color:#24272f;">

    @php
        $heading = match($event) {
            'requested' => 'New Adviser Request',
            'accepted' => 'Adviser Request Approved',
            'declined' => 'Adviser Request Declined',
            default => 'Adviser Request Update'
        };

        $status = match($event) {
            'requested' => 'Pending',
            'accepted' => 'Approved',
            'declined' => 'Declined',
            default => 'Updated'
        };

        $statusBackground = match($event) {
            'requested' => '#fbf1dd',
            'accepted' => '#e7f3e9',
            'declined' => '#fbe8e8',
            default => '#f4f5f7'
        };

        $statusColor = match($event) {
            'requested' => '#80550e',
            'accepted' => '#306541',
            'declined' => '#a32938',
            default => '#24272f'
        };
    @endphp

    <table role="presentation"
           width="100%"
           cellspacing="0"
           cellpadding="0">

        <tr>
            <td align="center"
                style="padding:30px 12px;">

                <table role="presentation"
                       width="100%"
                       cellspacing="0"
                       cellpadding="0"
                       style="max-width:600px;
                              background:#ffffff;
                              border:1px solid #e2e5ea;
                              border-radius:14px;">

                    <!-- HEADER -->

                    <tr>
                        <td style="background:#24272f;
                                   color:#ffffff;
                                   padding:28px;
                                   border-radius:14px 14px 0 0;">

                            <h1 style="margin:0;font-size:30px;">
                                ReCall
                            </h1>

                            <p style="margin:7px 0 0;
                                      color:#d0d3da;
                                      font-size:12px;">
                                Capstone Collaboration System
                            </p>

                        </td>
                    </tr>

                    <!-- CONTENT -->

                    <tr>
                        <td style="padding:28px;
                                   font-size:14px;
                                   line-height:1.7;">

                            <p style="margin:0 0 12px;
                                      color:#626b79;
                                      font-size:11px;
                                      letter-spacing:1px;">
                                ADVISER APPROVAL
                            </p>

                            <h2 style="margin:0 0 20px;
                                       font-size:23px;">
                                {{ $heading }}
                            </h2>

                            <p>
                                Good day, {{ $recipientName }}!
                            </p>

                            @if($event === 'requested')

                                <p>
                                    A capstone group has submitted
                                    a new adviser request through
                                    ReCall.
                                </p>

                                <p>
                                    The students have submitted
                                    their Official Adviser Request
                                    Form and Capstone Manuscript
                                    or Outline for your review.
                                </p>

                            @elseif($event === 'accepted')

                                <p>
                                    Your adviser request has been
                                    approved by
                                    <strong>{{ $adviserName }}</strong>.
                                </p>

                                <p>
                                    Your faculty adviser has confirmed
                                    their review of the submitted
                                    documents and returned the signed
                                    Adviser Request Form.
                                </p>

                            @elseif($event === 'declined')

                                <p>
                                    Your adviser request has been
                                    declined by
                                    <strong>{{ $adviserName }}</strong>.
                                </p>

                                <p>
                                    You may log in to ReCall to review
                                    your request status and submit a
                                    request to another available
                                    faculty adviser.
                                </p>

                            @endif

                            <!-- REQUEST DETAILS -->

                            <table role="presentation"
                                   width="100%"
                                   cellspacing="0"
                                   cellpadding="0"
                                   style="background:#f7f8fa;
                                          border:1px solid #e2e5ea;
                                          border-radius:10px;
                                          margin:24px 0;">

                                <tr>
                                    <td style="padding:18px;">

                                        <p style="margin:0 0 4px;
                                                  color:#626b79;
                                                  font-size:12px;">
                                            Capstone Group
                                        </p>

                                        <p style="margin:0 0 16px;
                                                  font-weight:bold;
                                                  font-size:16px;">
                                            {{ $projectTitle }}
                                        </p>

                                        <p style="margin:0 0 4px;
                                                  color:#626b79;
                                                  font-size:12px;">
                                            Faculty Adviser
                                        </p>

                                        <p style="margin:0 0 16px;">
                                            {{ $adviserName }}
                                        </p>

                                        <p style="margin:0 0 4px;
                                                  color:#626b79;
                                                  font-size:12px;">
                                            Request ID
                                        </p>

                                        <p style="margin:0 0 16px;">
                                            #{{ $requestId }}
                                        </p>

                                        <p style="margin:0 0 8px;
                                                  color:#626b79;
                                                  font-size:12px;">
                                            Request Status
                                        </p>

                                        <span style="display:inline-block;
                                                     padding:5px 12px;
                                                     border-radius:6px;
                                                     font-size:12px;
                                                     font-weight:bold;
                                                     background:{{ $statusBackground }};
                                                     color:{{ $statusColor }};">
                                            {{ $status }}
                                        </span>

                                    </td>
                                </tr>

                            </table>

                            @if($event === 'requested')

                                <p>
                                    Please log in to your ReCall
                                    account to review the submitted
                                    documents and respond to the
                                    adviser request.
                                </p>

                            @elseif($event === 'accepted')

                                <p>
                                    You may now log in to ReCall
                                    to download your signed Adviser
                                    Request Form and begin coordinating
                                    with your assigned faculty adviser.
                                </p>

                            @endif

                            <!-- ACTION BUTTON -->

                            <table role="presentation"
                                   cellspacing="0"
                                   cellpadding="0"
                                   style="margin:24px 0;">

                                <tr>
                                    <td style="background:#24272f;
                                               border-radius:8px;">

                                        <a href="{{ $dashboardUrl }}"
                                           style="display:inline-block;
                                                  padding:13px 22px;
                                                  color:#ffffff;
                                                  font-size:13px;
                                                  font-weight:bold;
                                                  text-decoration:none;">

                                            @if($event === 'requested')
                                                Review Adviser Request
                                            @else
                                                Open ReCall
                                            @endif

                                        </a>

                                    </td>
                                </tr>

                            </table>

                            <p>Thank you!</p>

                            <p style="margin-bottom:0;">
                                <strong>ReCall</strong><br>
                                Capstone Collaboration System
                            </p>

                        </td>
                    </tr>

                    <!-- FOOTER -->

                    <tr>
                        <td style="padding:20px 28px;
                                   border-top:1px solid #e2e5ea;
                                   color:#626b79;
                                   font-size:11px;
                                   text-align:center;">

                            <p style="margin:0 0 10px;">
                                New Era University<br>
                                College of Informatics and Computing Studies
                            </p>

                            <p style="margin:0;">
                                This is an automated notification
                                from ReCall. Please do not reply
                                to this email.
                            </p>

                            <p style="margin:10px 0 0;">
                                For your privacy, submitted documents
                                are accessible only through your
                                authorized ReCall account.
                            </p>

                        </td>
                    </tr>

                </table>

            </td>
        </tr>

    </table>

</body>
</html>
