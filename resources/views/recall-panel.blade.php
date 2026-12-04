<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <meta name="csrf-token"
          content="{{ csrf_token() }}">

    <title>ReCall | Panel Member Workspace</title>

    <link rel="icon"
          type="image/png"
          href="{{ asset('images/recall-logo.png') }}">

    <script>
        try {
            document.documentElement.dataset.theme =
                localStorage.getItem('recall-theme') === 'dark'
                    ? 'dark'
                    : 'light';
        } catch (error) {
            document.documentElement.dataset.theme = 'light';
        }
    </script>

    <!-- SHARED WORKSPACE DESIGN -->

    <link rel="stylesheet"
          href="{{ asset('css/workspace.css') }}?v=3">

    <style>

        .brand .logo {
            width: 45px;
            height: 45px;
            object-fit: contain;
            background: white;
            border-radius: 10px;
            padding: 2px;
            flex-shrink: 0;
        }

        .nav-icon svg {
            width: 18px;
            height: 18px;
        }

        .panel-project-card {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 14px;
        }

        .panel-project-card h2 {
            overflow-wrap: anywhere;
            line-height: 1.5;
        }

        .panel-feedback {
            padding: 20px 0;
            border-bottom: 1px solid var(--border);
        }

        .panel-feedback:last-child {
            border-bottom: none;
        }

        .panel-info {
            padding: 15px;
            border-radius: 10px;
            background: var(--surface-alt);
            color: var(--muted);
            font-size: 13px;
            line-height: 1.7;
            margin: 15px 0;
        }

        .panel-document {
            width: 100%;
            min-height: 650px;
            background: white;
            border: 1px solid var(--border);
            border-radius: 12px;
            margin-top: 15px;
        }

        .panel-record-text {
            white-space: pre-wrap;
            overflow-wrap: anywhere;
            line-height: 1.8;
        }

        .panel-analysis ul {
            padding-left: 22px;
            margin: 10px 0;
        }

        .panel-analysis li {
            margin-bottom: 8px;
        }

        @media (max-width: 768px) {

            .panel-document {
                min-height: 500px;
            }
        }

    </style>

    <!-- SHOW STARTUP ERRORS INSTEAD OF ENDLESS LOADING -->

    <script>

        window.showPanelError = function (message) {

            const displayError = function () {

                const content =
                    document.getElementById('content');

                if (!content) return;

                content.replaceChildren();

                const section =
                    document.createElement('section');

                section.className = 'card';

                const title =
                    document.createElement('h2');

                title.textContent =
                    'Unable to Open Workspace';

                const description =
                    document.createElement('p');

                description.textContent = message;

                const retry =
                    document.createElement('button');

                retry.type = 'button';

                retry.className = 'button';

                retry.textContent = 'Reload Page';

                retry.addEventListener(
                    'click',
                    () => window.location.reload()
                );

                section.append(
                    title,
                    description,
                    retry
                );

                content.append(section);
            };

            if (document.readyState === 'loading') {

                document.addEventListener(
                    'DOMContentLoaded',
                    displayError,
                    { once: true }
                );

            } else {

                displayError();
            }
        };

        window.addEventListener('error', function (event) {

            if (
                event.filename &&
                event.filename.includes('panel-workspace.js')
            ) {

                window.showPanelError(
                    event.message || 'JavaScript startup error.'
                );
            }
        });

    </script>

    <!-- PANEL WORKSPACE JAVASCRIPT -->

    <script defer
            src="{{ asset('js/panel-workspace.js') }}?v=1"
            onerror="window.showPanelError('Missing panel-workspace.js. Check public/js folder.')">
    </script>

</head>

<body>

    <div class="sidebar-overlay"
         id="sidebar-overlay"
         hidden>
    </div>

    <!-- SIDEBAR -->

    <aside class="sidebar" id="sidebar">

        <div class="brand">

            <img src="{{ asset('images/recall-logo.png') }}"
                 alt="ReCall Logo"
                 class="logo">

            <div>

                <h2>ReCall.</h2>

                <small>Academic Workspace</small>

            </div>

        </div>

        <div class="menu-label">
            PANEL WORKSPACE
        </div>

        <nav id="navigation"
             aria-label="Panel navigation">

            <button type="button"
                    data-page="overview"
                    class="active">

                <span class="nav-icon"
                      data-icon="dashboard"></span>

                Overview

            </button>

            <button type="button"
                    data-page="projects">

                <span class="nav-icon"
                      data-icon="folder"></span>

                Assigned Projects

            </button>

            <div class="menu-label">
                PROJECT EVALUATION
            </div>

            <button type="button"
                    data-page="documents">

                <span class="nav-icon"
                      data-icon="document"></span>

                Documents

            </button>

            <button type="button"
                    data-page="feedback">

                <span class="nav-icon"
                      data-icon="message"></span>

                Evaluation Feedback

            </button>

            <button type="button"
                    data-page="analysis">

                <span class="nav-icon"
                      data-icon="sparkles"></span>

                AI Feedback Analysis

            </button>

            <button type="button"
                    data-page="revisions">

                <span class="nav-icon"
                      data-icon="checklist"></span>

                Revision Status

            </button>

        </nav>

        <!-- SIDEBAR FOOTER -->

        <div class="sidebar-footer">

            <button type="button"
                    id="logout-button">

                <span class="nav-icon"
                      data-icon="logout"></span>

                Sign Out

            </button>

            <div class="university">

                New Era University<br>
                CICS · Panel Member

            </div>

        </div>

    </aside>

    <!-- MAIN WORKSPACE -->

    <div class="workspace">

        <header class="topbar">

            <div class="breadcrumb">

                <button type="button"
                        id="menu-button"
                        class="icon-button mobile-menu"
                        aria-label="Open navigation"
                        aria-controls="sidebar"
                        aria-expanded="false">

                    <span data-icon="menu"></span>

                </button>

                <span class="breadcrumb-home">
                    Panel Workspace
                </span>

                <span class="breadcrumb-divider">
                    /
                </span>

                <strong id="page-title">
                    Overview
                </strong>

            </div>

            <div class="header-actions">

                <button type="button"
                        id="theme-button"
                        class="button secondary theme-button">

                    Dark Mode

                </button>

                <div class="profile-divider"></div>

                <div class="avatar"
                     id="avatar">

                    PM

                </div>

                <div class="profile">

                    <strong id="user-name">
                        Panel Member
                    </strong>

                    <small>Panel Account</small>

                </div>

            </div>

        </header>

        <main>

            <!-- PROJECT SELECTOR -->

            <div class="project-toolbar">

                <div class="project-picker">

                    <label for="project-select">
                        Selected Capstone Project
                    </label>

                    <select id="project-select">

                        <option value="">
                            Select a project
                        </option>

                    </select>

                </div>

                <button type="button"
                        id="refresh-button"
                        class="button secondary">

                    <span data-icon="refresh"></span>

                    Refresh

                </button>

            </div>

            <!-- NOTIFICATIONS -->

            <div id="notice"
                 class="notice"
                 role="status"
                 hidden>
            </div>

            <!-- MAIN CONTENT -->

            <section id="content"
                     aria-live="polite">

                <div class="card loading-card">

                    <div class="spinner"></div>

                    <p>Starting panel workspace...</p>

                </div>

            </section>

            <footer class="main-footer">

                &copy; {{ date('Y') }} ReCall.
                Capstone Collaboration and Management System.

            </footer>

        </main>

    </div>

    <noscript>

        Please enable JavaScript to use ReCall.

    </noscript>

</body>

</html>
