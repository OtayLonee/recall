<!doctype html>
<html lang="en">

<head>

    <meta charset="utf-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    <title>ReCall | Adviser Approval</title>

    <link rel="stylesheet"
          href="{{ asset('css/workspace.css') }}">

    <link rel="stylesheet"
          href="{{ asset('css/adviser-forms.css') }}">

    <script>
        try {
            document.documentElement.dataset.theme =
                localStorage.getItem('recall-theme') || 'light';
        } catch (e) {}

        if (window.self !== window.top) {
            document.documentElement.classList.add('af-embedded');

            try {
                document.documentElement.dataset.theme =
                    window.parent.document.documentElement.dataset.theme
                    || 'light';
            } catch (e) {}
        }
    </script>

</head>

<body class="af-body">

<header class="af-header">

    <a href="{{ url('/'.$user->role) }}"
       class="af-brand">

        <img src="{{ asset('images/recall-logo.png') }}"
             alt="ReCall">

        ReCall

    </a>

    <a class="af-button af-secondary"
       href="{{ url('/'.$user->role) }}">

        Back to Dashboard

    </a>

</header>

<main class="af-main">

    <!-- PAGE HEADING -->

    <div class="af-page-heading">

        <h1>
            {{ $user->role === 'student'
                ? 'Adviser Approval'
                : 'Adviser Requests' }}
        </h1>

        <p class="af-muted">

            {{ $user->role === 'student'
                ? 'Request a faculty adviser and track your approval status.'
                : 'Review incoming requests and manage capstone group approvals.' }}

        </p>

    </div>

    <!-- SUCCESS AND ERROR MESSAGES -->

    @if(session('success'))

        <div class="af-success" role="status">
            {{ session('success') }}
        </div>

    @endif

    @if($errors->any())

        <div class="af-error" role="alert">

            @foreach($errors->all() as $error)
                <div>{{ $error }}</div>
            @endforeach

        </div>

    @endif

    <!-- REQUEST STATISTICS -->

    @php
        $pendingCount = $records->where('status', 'pending')->count();

        $acceptedCount = $records->where('status', 'accepted')->count();

        $declinedCount = $records->where('status', 'declined')->count();
    @endphp

    <div class="af-stats">

        <div class="af-stat af-stat-pending">

            <span class="af-stat-label">Pending Requests</span>

            <span class="af-stat-value">
                {{ $pendingCount }}
            </span>

        </div>

        <div class="af-stat af-stat-accepted">

            <span class="af-stat-label">Accepted</span>

            <span class="af-stat-value">
                {{ $acceptedCount }}
            </span>

        </div>

        <div class="af-stat af-stat-declined">

            <span class="af-stat-label">Declined</span>

            <span class="af-stat-value">
                {{ $declinedCount }}
            </span>

        </div>

    </div>

    <!-- STUDENT: NEW ADVISER REQUEST -->

    @if($user->role === 'student')

        @php

            $eligible = $projects->filter(

                fn($p) =>

                    $p->leader_id == $user->id &&

                    !$p->adviser_id &&

                    !$records->contains(

                        fn($r) =>

                            $r->project_id == $p->id &&

                            $r->status === 'pending'

                    )

            );

        @endphp

        <section class="af-card">

            <div class="af-card-heading">

                <h2>New Adviser Request</h2>

                <p class="af-muted">
                    Select your adviser and attach both required documents.
                </p>

            </div>

            @if($eligible->isEmpty())

                <div class="af-info">

                    No eligible capstone group is available.

                    Only a group leader without an assigned
                    adviser or pending request can submit
                    a new request.

                </div>

            @elseif($advisers->isEmpty())

                <div class="af-info">

                    No faculty adviser accounts are currently available.

                </div>

            @else

                <form
                    method="post"
                    action="{{ route('adviser-forms.store') }}"
                    enctype="multipart/form-data"
                    class="af-fields af-upload-form">

                    @csrf

                    <!-- GROUP AND ADVISER SELECTION -->

                    <div class="af-form-grid">

                        <div class="af-field">

                            <label for="project-id">
                                Capstone Group
                                <span class="af-required">*</span>
                            </label>

                            <select id="project-id"
                                    name="project_id"
                                    required>

                                <option value="">
                                    Select capstone group
                                </option>

                                @foreach($eligible as $project)

                                    <option
                                        value="{{ $project->id }}"
                                        @selected(old('project_id') == $project->id)>

                                        {{ $project->title }}

                                    </option>

                                @endforeach

                            </select>

                        </div>

                        <div class="af-field">

                            <label for="adviser-id">

                                Faculty Adviser
                                <span class="af-required">*</span>

                            </label>

                            <select id="adviser-id"
                                    name="adviser_id"
                                    required>

                                <option value="">
                                    Select faculty adviser
                                </option>

                                @foreach($advisers as $adviser)

                                    <option
                                        value="{{ $adviser->id }}"
                                        @selected(old('adviser_id') == $adviser->id)>

                                        {{ $adviser->name }}

                                    </option>

                                @endforeach

                            </select>

                        </div>

                    </div>

                    <hr class="af-divider">

                    <!-- REQUIRED DOCUMENTS -->

                    <div class="af-card-heading">

                        <h3>Required Documents</h3>

                        <p class="af-muted">
                            Upload two separate PDF documents.
                        </p>

                    </div>

                    <div class="af-document-grid">

                        <!-- REQUEST FORM -->

                        <div class="af-upload-card">

                            <div class="af-document-icon">
                                PDF
                            </div>

                            <h3>

                                Adviser Request Form
                                <span class="af-required">*</span>

                            </h3>

                            <p class="af-muted">

                                Official school request form
                                to be signed by your adviser.

                            </p>

                            <label for="request-pdf">
                                Select request form
                            </label>

                            <input
                                id="request-pdf"
                                class="af-file-input"
                                name="pdf"
                                type="file"
                                accept="application/pdf,.pdf"
                                required>

                            <p class="af-file-name">
                                No file selected
                            </p>

                            <span class="af-upload-note">
                                PDF format · Maximum 10 MB
                            </span>

                        </div>

                        <!-- MANUSCRIPT OR OUTLINE -->

                        <div class="af-upload-card">

                            <div class="af-document-icon">
                                PDF
                            </div>

                            <h3>

                                Manuscript or Outline
                                <span class="af-required">*</span>

                            </h3>

                            <p class="af-muted">

                                Proposed capstone project
                                for your adviser's review.

                            </p>

                            <label for="manuscript-pdf">
                                Select manuscript or outline
                            </label>

                            <input
                                id="manuscript-pdf"
                                class="af-file-input"
                                name="manuscript"
                                type="file"
                                accept="application/pdf,.pdf"
                                required>

                            <p class="af-file-name">
                                No file selected
                            </p>

                            <span class="af-upload-note">
                                PDF format · Maximum 10 MB
                            </span>

                        </div>

                    </div>

                    <div class="af-info">

                        Both documents are required.
                        Your adviser will review them before
                        accepting your request.

                    </div>

                    <div class="af-actions af-actions-end">

                        <button
                            type="submit"
                            class="af-button">

                            Submit Adviser Request

                        </button>

                    </div>

                </form>

            @endif

        </section>

    @endif

    <!-- REQUEST HISTORY / INCOMING REQUESTS -->

    <section class="af-card">

        <div class="af-card-heading">

            <h2>

                {{ $user->role === 'student'
                    ? 'Request History'
                    : 'Incoming Adviser Requests' }}

            </h2>

            <p class="af-muted">

                {{ $user->role === 'student'
                    ? 'View submitted documents and adviser decisions.'
                    : 'Review the documents submitted by each capstone group.' }}

            </p>

        </div>

        <div class="af-record-list">

            @forelse($records->sortBy(fn($r) => $r->status === 'pending' ? 0 : 1) as $record)

                @php

                    $hasOriginal = !empty(
                        $record->original_file_path
                    );

                    $hasManuscript = !empty(
                        $record->manuscript_file_path
                    );

                    $complete = $hasOriginal && $hasManuscript;

                    $documentCount =
                        (int) $hasOriginal +
                        (int) $hasManuscript;

                    $documents = [

                        [
                            'title' => 'Adviser Request Form',
                            'filename' => $record->original_filename,
                            'exists' => $hasOriginal,
                            'version' => 'original'
                        ],

                        [
                            'title' => 'Manuscript or Outline',
                            'filename' => $record->manuscript_filename,
                            'exists' => $hasManuscript,
                            'version' => 'manuscript'
                        ]

                    ];

                @endphp

                <article class="af-record">

                    <!-- GROUP INFORMATION -->

                    <div class="af-request-header">

                        <div class="af-group-icon">

                            {{ mb_strtoupper(
                                mb_substr($record->title, 0, 1)
                            ) }}

                        </div>

                        <div class="af-request-title">

                            <h3>{{ $record->title }}</h3>

                            <p>

                                Request #{{ $record->id }}

                                · {{ $record->adviser_name }}

                            </p>

                        </div>

                        <span class="af-status af-{{ $record->status }}">

                            {{ ucfirst($record->status) }}

                        </span>

                    </div>

                    <hr class="af-divider">

                    <!-- SUBMITTED DOCUMENTS -->

                    <h3>Submitted Documents</h3>

                    <div class="af-document-grid">

                        @foreach($documents as $document)

                            <div class="af-document
                                {{ !$document['exists']
                                    ? 'af-missing-document'
                                    : '' }}">

                                <div class="af-document-top">

                                    <div class="af-document-icon">
                                        PDF
                                    </div>

                                    <div class="af-document-info">

                                        <h3>
                                            {{ $document['title'] }}
                                        </h3>

                                        <p>

                                            {{ $document['exists']
                                                ? $document['filename']
                                                : 'Not yet submitted' }}

                                        </p>

                                    </div>

                                </div>

                                @if($document['exists'])

                                    <div class="af-actions">

                                        <a
                                            class="af-button af-secondary af-small"
                                            href="{{ route(
                                                'adviser-forms.download',
                                                [
                                                    $record->id,
                                                    $document['version'],
                                                    'preview' => 1
                                                ]
                                            ) }}"
                                            target="_blank"
                                            rel="noopener noreferrer">

                                            View PDF

                                        </a>

                                        <a
                                            class="af-button af-secondary af-small"
                                            href="{{ route(
                                                'adviser-forms.download',
                                                [
                                                    $record->id,
                                                    $document['version']
                                                ]
                                            ) }}">

                                            Download

                                        </a>

                                    </div>

                                @else

                                    <span class="af-muted">
                                        Missing document
                                    </span>

                                @endif

                            </div>

                        @endforeach

                    </div>

                    <!-- DOCUMENT COMPLETION STATUS -->

                    <div class="af-document-check
                        {{ !$complete ? 'af-incomplete' : '' }}">

                        <span>
                            {{ $complete ? '✓' : '!' }}
                        </span>

                        {{ $documentCount }} of 2 required documents submitted

                    </div>

                    <!-- ACCEPTED REQUEST -->

                    @if($record->status === 'accepted')

                        @if($record->signed_file_path)

                            <hr class="af-divider">

                            <div class="af-signed-document">

                                <div class="af-card-heading">

                                    <h3>Signed Adviser Request Form</h3>

                                    <p class="af-muted">

                                        Approved by
                                        {{ $record->signer_name }}

                                        @if($record->signed_at)

                                            · {{ \Carbon\Carbon::parse(
                                                $record->signed_at,
                                                config('app.timezone')
                                            )->timezone('Asia/Manila')
                                             ->format('M j, Y g:i A') }} PHT

                                        @endif

                                    </p>

                                </div>

                                <div class="af-actions">

                                    <a
                                        class="af-button af-secondary"
                                        href="{{ route(
                                            'adviser-forms.download',
                                            [
                                                $record->id,
                                                'signed',
                                                'preview' => 1
                                            ]
                                        ) }}"
                                        target="_blank"
                                        rel="noopener noreferrer">

                                        View Signed PDF

                                    </a>

                                    <a
                                        class="af-button"
                                        href="{{ route(
                                            'adviser-forms.download',
                                            [
                                                $record->id,
                                                'signed'
                                            ]
                                        ) }}">

                                        Download Signed PDF

                                    </a>

                                </div>

                            </div>

                        @else

                            <div class="af-info">

                                This request was previously accepted.
                                No signed PDF is recorded.

                            </div>

                        @endif

                    @endif

                    <!-- PENDING REQUEST ACTIONS -->

                    @if($record->status === 'pending')

                        <hr class="af-divider">

                        @if($user->role === 'adviser')

                            @if(!$complete)

                                <div class="af-info">

                                    Waiting for the student to
                                    complete the required documents.

                                </div>

                            @endif

                            <div class="af-actions af-actions-end">

                                <form
                                    method="post"
                                    action="{{ route(
                                        'adviser-forms.decline',
                                        $record->id
                                    ) }}"
                                    onsubmit="return confirm('Decline this adviser request?')">

                                    @csrf

                                    <button
                                        type="submit"
                                        class="af-button af-danger">

                                        Decline

                                    </button>

                                </form>

                                @if($complete)

                                    <a
                                        class="af-button"
                                        href="{{ route(
                                            'adviser-forms.review',
                                            $record->id
                                        ) }}">

                                        Review &amp; Approve

                                    </a>

                                @endif

                            </div>

                        @elseif(
                            $record->leader_id == $user->id &&
                            !$complete
                        )

                            <!-- EXISTING REQUEST: MISSING DOCUMENTS -->

                            <form
                                method="post"
                                class="af-fields af-upload-form"
                                enctype="multipart/form-data"
                                action="{{ route(
                                    'adviser-forms.attach',
                                    $record->id
                                ) }}">

                                @csrf

                                <div class="af-card-heading">

                                    <h3>Complete Missing Documents</h3>

                                    <p class="af-muted">

                                        Submit the missing requirements
                                        to continue your adviser request.

                                    </p>

                                </div>

                                <div class="af-document-grid">

                                    @if(!$hasOriginal)

                                        <div class="af-upload-card">

                                            <div class="af-document-icon">
                                                PDF
                                            </div>

                                            <label>

                                                Adviser Request Form *

                                                <input
                                                    type="file"
                                                    class="af-file-input"
                                                    name="pdf"
                                                    accept="application/pdf,.pdf"
                                                    required>

                                            </label>

                                            <p class="af-file-name">
                                                No file selected
                                            </p>

                                            <span class="af-upload-note">
                                                Maximum 10 MB
                                            </span>

                                        </div>

                                    @endif

                                    @if(!$hasManuscript)

                                        <div class="af-upload-card">

                                            <div class="af-document-icon">
                                                PDF
                                            </div>

                                            <label>

                                                Manuscript or Outline *

                                                <input
                                                    type="file"
                                                    class="af-file-input"
                                                    name="manuscript"
                                                    accept="application/pdf,.pdf"
                                                    required>

                                            </label>

                                            <p class="af-file-name">
                                                No file selected
                                            </p>

                                            <span class="af-upload-note">
                                                Maximum 10 MB
                                            </span>

                                        </div>

                                    @endif

                                </div>

                                <div class="af-actions af-actions-end">

                                    <button
                                        type="submit"
                                        class="af-button">

                                        Submit Missing Documents

                                    </button>

                                </div>

                            </form>

                        @elseif(!$complete)

                            <div class="af-info">

                                Waiting for the group leader to
                                submit the missing documents.

                            </div>

                        @else

                            <div class="af-info">

                                Your request is under review.
                                The signed request form will be
                                available here once approved.

                            </div>

                        @endif

                    @endif

                    <!-- DECLINED REQUEST -->

                    @if($record->status === 'declined')

                        <div class="af-info">

                            This adviser request was declined.

                        </div>

                    @endif

                </article>

            @empty

                <div class="af-empty">

                    <h3>No adviser requests yet</h3>

                    <p>

                        {{ $user->role === 'student'
                            ? 'Your submitted adviser requests will appear here.'
                            : 'Incoming capstone group requests will appear here.' }}

                    </p>

                </div>

            @endforelse

        </div>

    </section>

</main>

<!-- FILE VALIDATION -->

<script>

    document.querySelectorAll('.af-upload-form')
        .forEach(function (form) {

            const inputs = form.querySelectorAll(
                'input[type="file"]'
            );

            const submitButton = form.querySelector(
                'button[type="submit"]'
            );

            function updateFile(input) {

                const card = input.closest('.af-upload-card');

                const fileName = card.querySelector(
                    '.af-file-name'
                );

                const file = input.files[0];

                input.setCustomValidity('');

                card.classList.remove('af-has-file');

                if (!file) {

                    fileName.textContent = 'No file selected';

                    return;
                }

                if (!file.name.toLowerCase().endsWith('.pdf')) {

                    input.setCustomValidity(
                        'Only PDF files are allowed.'
                    );

                    fileName.textContent =
                        'Invalid file. Please select a PDF.';

                    return;
                }

                if (file.size > 10 * 1024 * 1024) {

                    input.setCustomValidity(
                        'File must not exceed 10 MB.'
                    );

                    fileName.textContent =
                        'File exceeds the 10 MB limit.';

                    return;
                }

                if (file.size === 0) {

                    input.setCustomValidity(
                        'The selected file is empty.'
                    );

                    fileName.textContent =
                        'Please choose a non-empty PDF.';

                    return;
                }

                card.classList.add('af-has-file');

                fileName.textContent =
                    'Selected: ' + file.name;
            }

            function updateButton() {

                if (!submitButton) return;

                submitButton.disabled = !form.checkValidity();
            }

            inputs.forEach(function (input) {

                input.addEventListener('change', function () {

                    updateFile(input);

                    updateButton();
                });

                updateFile(input);
            });

            form.querySelectorAll('select')
                .forEach(function (select) {

                    select.addEventListener(
                        'change',
                        updateButton
                    );

                });

            form.addEventListener('submit', function (event) {

                inputs.forEach(updateFile);

                if (!form.checkValidity()) {

                    event.preventDefault();

                    form.reportValidity();

                    updateButton();

                    return;
                }

                if (submitButton) {

                    submitButton.disabled = true;

                    submitButton.textContent = 'Submitting...';
                }

            });

            const originalButtonText = submitButton
                ? submitButton.textContent.trim()
                : '';

            window.addEventListener('pageshow', function () {

                inputs.forEach(updateFile);

                if (submitButton) {

                    submitButton.textContent = originalButtonText;

                    updateButton();
                }

            });

            updateButton();

        });

</script>

</body>

</html>
