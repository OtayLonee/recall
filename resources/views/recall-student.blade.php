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

    <title>ReCall | Student Workspace</title>

    <!-- RESTORE SAVED THEME -->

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

    <!-- STYLESHEET -->

    <link rel="stylesheet"
          href="{{ asset('css/workspace.css') }}?v=3">

    <!-- DASHBOARD FUNCTIONALITY -->

    <script defer
            src="{{ asset('js/student-workspace.js') }}?v=3">
    </script>

</head>

<body>

    <!-- MOBILE OVERLAY -->

    <div id="sidebar-overlay"
         class="sidebar-overlay"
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
            WORKSPACE
        </div>

        <nav id="navigation" aria-label="Student navigation">

            <button type="button"
                    data-page="overview"
                    class="active">

                <span class="nav-icon"
                      data-icon="dashboard"></span>

                Overview

            </button>

            <button type="button"
                    data-page="group">

                <span class="nav-icon"
                      data-icon="users"></span>

                My Group

            </button>

            <button type="button"
                    data-page="adviser">

                <span class="nav-icon"
                      data-icon="adviser"></span>

                My Adviser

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
                PROGRESS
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
                CICS · BS Information Systems
            </div>

        </div>

    </aside>

    <!-- MAIN WORKSPACE -->

    <div class="workspace">

        <!-- TOP NAVIGATION -->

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
                    Student Workspace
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
                    S
                </div>

                <div class="profile">

                    <strong id="user-name">
                        Student
                    </strong>

                    <small>Student Account</small>

                </div>

            </div>

        </header>

        <!-- MAIN CONTENT -->

        <main>

            <div class="project-toolbar">

                <div class="project-picker">

                    <label for="project-select">
                        Active Capstone Project
                    </label>

                    <select id="project-select">

                        <option value="">
                            Select a project
                        </option>

                    </select>

                </div>

                <button type="button"
                        class="button secondary"
                        id="refresh-button">

                    <span data-icon="refresh"></span>

                    Refresh

                </button>

            </div>

            <!-- SUCCESS AND ERROR MESSAGE -->

            <div id="notice"
                 class="notice"
                 role="status"
                 hidden>
            </div>

            <!-- DYNAMIC PAGE CONTENT -->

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
