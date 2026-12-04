<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <meta name="csrf-token"
          content="{{ csrf_token() }}">

    <meta name="jitsi-domain"
          content="{{ config('recall.jitsi_domain', 'meet.jit.si') }}">

    <title>ReCall | Faculty Adviser Workspace</title>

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
        }

        .nav-icon svg {
            width: 18px;
            height: 18px;
        }

        .adviser-request {
            padding: 20px 0;
            border-bottom: 1px solid var(--border);
        }

        .adviser-request:last-child {
            border-bottom: none;
        }

        .request-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-top: 16px;
        }

        .revision-actions {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
            margin-top: 14px;
        }

        .button.approve {
            background: var(--green);
            color: var(--green-text);
            border: 1px solid transparent;
        }

        .button.approve:hover {
            border-color: var(--green-text);
        }

        .button.revise {
            background: var(--amber);
            color: var(--amber-text);
        }

        .group-card {
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 12px;
        }

        .group-card h2 {
            line-height: 1.5;
        }

    </style>

    <script defer
            src="{{ asset('js/adviser-workspace.js') }}?v=1">
    </script>

</head>

<body>

    <!-- MOBILE OVERLAY -->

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
            ADVISER WORKSPACE
        </div>

        <nav id="navigation" aria-label="Adviser navigation">

            <button type="button"
                    data-page="overview"
                    class="active">

                <span class="nav-icon"
                      data-icon="dashboard"></span>

                Overview

            </button>

            <button type="button"
                    data-page="requests">

                <span class="nav-icon"
                      data-icon="inbox"></span>

                Adviser Requests

            </button>

            <button type="button"
                    data-page="groups">

                <span class="nav-icon"
                      data-icon="users"></span>

                Assigned Groups

            </button>

            <div class="menu-label">
                COLLABORATION
            </div>

            <button type="button"
                    data-page="meetings">

                <span class="nav-icon"
                      data-icon="calendar"></span>

                Meetings

            </button>

            <button type="button"
                    data-page="voice">

                <span class="nav-icon"
                      data-icon="mic"></span>

                Voice Sessions

            </button>

            <button type="button"
                    data-page="documents">

                <span class="nav-icon"
                      data-icon="document"></span>

                Documents

            </button>

            <div class="menu-label">
                PROJECT PROGRESS
            </div>

            <button type="button"
                    data-page="ledger">

                <span class="nav-icon"
                      data-icon="book"></span>

                Discussion History

            </button>

            <button type="button"
                    data-page="feedback">

                <span class="nav-icon"
                      data-icon="checklist"></span>

                Feedback &amp; Revisions

            </button>

        </nav>

        <div class="sidebar-footer">

            <button type="button" id="logout-button">

                <span class="nav-icon"
                      data-icon="logout"></span>

                Sign Out

            </button>

            <div class="university">

                New Era University<br>
                CICS · Faculty Adviser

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
                    Faculty Workspace
                </span>

                <span class="breadcrumb-divider">/</span>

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

                <div class="avatar" id="avatar">
                    FA
                </div>

                <div class="profile">

                    <strong id="user-name">
                        Faculty Adviser
                    </strong>

                    <small>Adviser Account</small>

                </div>

            </div>

        </header>

        <main>

            <!-- PROJECT SELECTOR -->

            <div class="project-toolbar">

                <div class="project-picker">

                    <label for="project-select">
                        Selected Capstone Group
                    </label>

                    <select id="project-select">

                        <option value="">
                            Select a group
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

            <!-- PAGE CONTENT -->

            <section id="content"
                     aria-live="polite">

                <div class="card loading-card">

                    <div class="spinner"></div>

                    <p>Loading your workspace...</p>

                </div>

            </section>

            <!-- FOOTER -->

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
