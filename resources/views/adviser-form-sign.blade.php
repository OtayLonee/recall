<!doctype html>
<html lang="en">

<head>

    <meta charset="utf-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1">

    <title>ReCall | Review Adviser Request</title>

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

            document.documentElement.classList.add(
                'af-embedded',
                'af-signing'
            );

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

    <a
        class="af-brand"
        href="{{ route('adviser-forms.index') }}">

        <img
            src="{{ asset('images/recall-logo.png') }}"
            alt="ReCall">

        ReCall

    </a>

    <a
        class="af-button af-secondary"
        href="{{ route('adviser-forms.index') }}">

        &larr; Back to Requests

    </a>

</header>

<main class="af-main af-wide">

    <!-- PAGE HEADER -->

    <div class="af-page-heading">

        <h1>Review Adviser Request</h1>

        <p class="af-muted">

            Review the documents and return the
            signed request form to accept the group.

        </p>

    </div>

    <!-- ERROR MESSAGES -->

    @if($errors->any())

        <div class="af-error" role="alert">

            @foreach($errors->all() as $error)

                <div>{{ $error }}</div>

            @endforeach

        </div>

    @endif

    <!-- DOCUMENT INFORMATION -->

    @php

        $hasOriginal = !empty(
            $form->original_file_path
        );

        $hasManuscript = !empty(
            $form->manuscript_file_path
        );

        $complete = $hasOriginal && $hasManuscript;

        $documentCount =
            (int) $hasOriginal +
            (int) $hasManuscript;

        $documents = [

            [
                'title' => 'Official Adviser Request Form',

                'description' =>
                    'Download and sign this document.',

                'filename' => $form->original_filename,

                'exists' => $hasOriginal,

                'version' => 'original'
            ],

            [
                'title' => 'Capstone Manuscript or Outline',

                'description' =>
                    'For review purposes only.',

                'filename' => $form->manuscript_filename,

                'exists' => $hasManuscript,

                'version' => 'manuscript'
            ]

        ];

    @endphp

    <!-- GROUP INFORMATION -->

    <section class="af-card">

        <div class="af-request-header">

            <div class="af-group-icon">

                {{ mb_strtoupper(
                    mb_substr($project->title, 0, 1)
                ) }}

            </div>

            <div class="af-request-title">

                <h3>{{ $project->title }}</h3>

                <p>

                    Adviser Request #{{ $row->id }}

                </p>

            </div>

            <span class="af-status af-pending">

                Pending

            </span>

        </div>

    </section>

    <!-- WORKFLOW STEPS -->

    <div class="af-review-steps">

        <div class="af-step">

            <span class="af-step-number">1</span>

            <span>Review Documents</span>

        </div>

        <div class="af-step">

            <span class="af-step-number">2</span>

            <span>Sign Request Form</span>

        </div>

        <div class="af-step">

            <span class="af-step-number">3</span>

            <span>Upload &amp; Approve</span>

        </div>

    </div>

    <!-- SUBMITTED DOCUMENTS -->

    <section class="af-card">

        <div class="af-card-heading">

            <h2>Submitted Documents</h2>

            <p class="af-muted">

                Review both documents before making
                your adviser approval decision.

            </p>

        </div>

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

                    <p class="af-muted">

                        {{ $document['description'] }}

                    </p>

                    @if($document['exists'])

                        <div class="af-actions">

                            <a
                                class="af-button af-secondary"
                                href="{{ route(
                                    'adviser-forms.download',
                                    [
                                        $row->id,
                                        $document['version'],
                                        'preview' => 1
                                    ]
                                ) }}"
                                target="_blank"
                                rel="noopener noreferrer">

                                View PDF

                            </a>

                            <a
                                class="af-button af-secondary"
                                href="{{ route(
                                    'adviser-forms.download',
                                    [
                                        $row->id,
                                        $document['version']
                                    ]
                                ) }}">

                                Download PDF

                            </a>

                        </div>

                    @else

                        <span class="af-status af-pending">

                            Missing Document

                        </span>

                    @endif

                </div>

            @endforeach

        </div>

        <div class="af-document-check
            {{ !$complete ? 'af-incomplete' : '' }}">

            <span>{{ $complete ? '✓' : '!' }}</span>

            {{ $documentCount }} of 2 required documents submitted

        </div>

        <div class="af-info">

            Only the Official Adviser Request Form
            needs to be signed.

            The manuscript or outline is for
            review purposes only.

        </div>

    </section>

    <!-- SIGNED PDF UPLOAD -->

    <section class="af-card">

        <div class="af-card-heading">

            <h2>Return Signed Request Form</h2>

            <p class="af-muted">

                Upload the signed PDF to confirm
                your acceptance of this capstone group.

            </p>

        </div>

        @if($complete)

            <form
                id="signed-pdf-form"
                method="post"
                enctype="multipart/form-data"
                class="af-fields"
                action="{{ route(
                    'adviser-forms.sign',
                    $row->id
                ) }}">

                @csrf

                <input
                    type="hidden"
                    name="original_hash"
                    value="{{ $form->original_sha256 }}">

                <!-- SIGNED DOCUMENT INPUT -->

                <div class="af-upload-card"
                     id="signed-upload-card">

                    <div class="af-document-icon">
                        PDF
                    </div>

                    <h3>

                        Signed Adviser Request Form

                        <span class="af-required">*</span>

                    </h3>

                    <p class="af-muted">

                        Select the signed copy of the
                        original request form.

                    </p>

                    <label for="signed-pdf">

                        Upload signed document

                    </label>

                    <input
                        id="signed-pdf"
                        type="file"
                        class="af-file-input"
                        name="signed_pdf"
                        accept="application/pdf,.pdf"
                        required>

                    <p
                        class="af-file-name"
                        id="signed-file-name"
                        aria-live="polite">

                        No file selected

                    </p>

                    <span class="af-upload-note">

                        PDF format · Maximum 10 MB

                    </span>

                </div>

                <!-- CONFIRMATION -->

                <label class="af-consent">

                    <input
                        id="adviser-consent"
                        type="checkbox"
                        name="consent"
                        value="1"
                        required>

                    <span>

                        I confirm that I have reviewed
                        both submitted documents, signed
                        the official Adviser Request Form,
                        and agree to become the faculty
                        adviser of this capstone group.

                    </span>

                </label>

                <hr class="af-divider">

                <div class="af-actions af-actions-end">

                    <a
                        class="af-button af-secondary"
                        href="{{ route('adviser-forms.index') }}">

                        Cancel

                    </a>

                    <button
                        id="approve-request"
                        type="submit"
                        class="af-button">

                        Submit &amp; Approve Request

                    </button>

                </div>

                <p class="af-muted">

                    The signed request form will be
                    available to the student after approval.

                    Your submission and approval date
                    will be recorded.

                </p>

            </form>

        @else

            <div class="af-info">

                Approval is unavailable until
                the student submits both required documents.

            </div>

            <div class="af-actions af-actions-end">

                <button
                    type="button"
                    class="af-button"
                    disabled>

                    Submit &amp; Approve Request

                </button>

            </div>

        @endif

    </section>

    <!-- DECLINE OPTION -->

    <section class="af-card">

        <div class="af-row">

            <div class="af-card-heading">

                <h3>Unable to accept this group?</h3>

                <p class="af-muted">

                    You may decline the adviser request.

                </p>

            </div>

            <form
                method="post"
                action="{{ route(
                    'adviser-forms.decline',
                    $row->id
                ) }}"
                onsubmit="return confirm('Are you sure you want to decline this adviser request?')">

                @csrf

                <button
                    type="submit"
                    class="af-button af-danger">

                    Decline Request

                </button>

            </form>

        </div>

    </section>

</main>

<!-- SIGNED PDF VALIDATION -->

<script>

    const signedForm = document.getElementById(
        'signed-pdf-form'
    );

    if (signedForm) {

        const fileInput = document.getElementById(
            'signed-pdf'
        );

        const consent = document.getElementById(
            'adviser-consent'
        );

        const submitButton = document.getElementById(
            'approve-request'
        );

        const uploadCard = document.getElementById(
            'signed-upload-card'
        );

        const fileName = document.getElementById(
            'signed-file-name'
        );

        function validateFile() {

            const file = fileInput.files[0];

            fileInput.setCustomValidity('');

            uploadCard.classList.remove(
                'af-has-file'
            );

            if (!file) {

                fileName.textContent =
                    'No file selected';

                return false;
            }

            if (!file.name.toLowerCase().endsWith('.pdf')) {

                fileInput.setCustomValidity(
                    'Only PDF files are allowed.'
                );

                fileName.textContent =
                    'Invalid file. Please select a PDF.';

                return false;
            }

            if (file.size > 10 * 1024 * 1024) {

                fileInput.setCustomValidity(
                    'The signed PDF must not exceed 10 MB.'
                );

                fileName.textContent =
                    'File exceeds the 10 MB limit.';

                return false;
            }

            if (file.size === 0) {

                fileInput.setCustomValidity(
                    'The selected file is empty.'
                );

                fileName.textContent =
                    'Please select a non-empty PDF.';

                return false;
            }

            uploadCard.classList.add(
                'af-has-file'
            );

            fileName.textContent =
                'Selected: ' + file.name;

            return true;
        }

        function updateButton() {

            const valid = validateFile();

            submitButton.disabled =
                !(valid && consent.checked);
        }

        fileInput.addEventListener(
            'change',
            updateButton
        );

        consent.addEventListener(
            'change',
            updateButton
        );

        signedForm.addEventListener(
            'submit',
            function (event) {

                if (
                    !validateFile() ||
                    !consent.checked
                ) {

                    event.preventDefault();

                    signedForm.reportValidity();

                    updateButton();

                    return;
                }

                if (
                    !confirm(
                        'Submit the signed PDF and approve this adviser request?'
                    )
                ) {

                    event.preventDefault();

                    return;
                }

                submitButton.disabled = true;

                submitButton.textContent =
                    'Submitting...';

            }
        );

        window.addEventListener(
            'pageshow',
            function () {

                submitButton.textContent =
                    'Submit & Approve Request';

                updateButton();

            }
        );

        updateButton();

    }

</script>

</body>

</html>
