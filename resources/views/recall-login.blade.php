<!DOCTYPE html>
<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta name="viewport"
          content="width=device-width, initial-scale=1.0">

    <meta name="csrf-token"
          content="{{ csrf_token() }}">

    <title>ReCall | Academic Workspace</title>

    <!-- RECALL LOGO -->

    <link rel="icon"
          type="image/png"
          href="{{ asset('images/recall-logo.png') }}">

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

    <!-- EXISTING TAILWIND SUPPORT -->

    <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4">
    </script>

    <!-- =====================================
         RECALL AUTHENTICATION DESIGN
         ===================================== -->

    <style>

        /* LIGHT MODE */

        :root {

            color-scheme: light;

            --background: #f7f8fa;
            --surface: #ffffff;
            --surface-alt: #f4f5f7;

            --text: #24272f;
            --muted: #626b79;
            --border: #e2e5ea;

            --primary: #24272f;
            --primary-hover: #3c414b;
            --primary-text: #ffffff;

            --lavender: #eeebfa;
            --lavender-text: #59499a;

            --blue: #e8f1fc;
            --blue-text: #345f93;

            --green: #e7f3e9;
            --green-text: #306541;

            --red: #fbe8e8;
            --red-text: #a32938;

            --focus: #8b81cf;

            --shadow:
                0 12px 45px rgba(20, 30, 45, 0.045);
        }


        /* DARK MODE */

        :root[data-theme="dark"] {

            color-scheme: dark;

            --background: #15171c;
            --surface: #202229;
            --surface-alt: #282b33;

            --text: #f1f2f5;
            --muted: #adb4c1;
            --border: #383c46;

            --primary: #e7e9ef;
            --primary-hover: #cfd4de;
            --primary-text: #24272f;

            --lavender: #353149;
            --lavender-text: #d0c9ff;

            --blue: #28384b;
            --blue-text: #bad6fa;

            --green: #263b30;
            --green-text: #a7dfb8;

            --red: #462c33;
            --red-text: #ffb4be;

            --focus: #a59be7;

            --shadow: none;
        }


        /* =====================================
           GENERAL STYLING
           ===================================== */

        * {
            box-sizing: border-box;
        }

        body.recall-auth {

            margin: 0;
            min-height: 100vh;

            background: var(--background);
            color: var(--text);

            font-family:
                "Inter",
                "Segoe UI",
                Arial,
                sans-serif;

            font-size: 14px;
            line-height: 1.65;

            display: flex;
            flex-direction: column;

            -webkit-font-smoothing: antialiased;
        }

        button,
        input,
        select {

            font: inherit;
        }

        button {

            cursor: pointer;

            transition:
                background-color 0.18s ease,
                color 0.18s ease,
                border-color 0.18s ease;
        }

        button:disabled {

            cursor: not-allowed;
            opacity: 0.6;
        }

        button:focus-visible,
        input:focus-visible,
        select:focus-visible {

            outline: 3px solid var(--focus);
            outline-offset: 3px;
        }

        .hidden,
        [hidden] {

            display: none !important;
        }

        svg {

            display: block;
            flex-shrink: 0;
        }


        /* =====================================
           HEADER
           ===================================== */

        .recall-header {

            width: 100%;
            min-height: 85px;

            background: var(--surface);

            border-bottom: 1px solid var(--border);
        }

        .header-container {

            width: 100%;
            max-width: 1450px;

            margin: auto;
            padding: 17px 45px;

            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 20px;
        }

        .header-brand {

            display: flex;
            align-items: center;
            gap: 12px;
        }


        /* YOUR RECALL LOGO */

        .brand-logo {

            display: block;

            width: 52px;
            height: 52px;

            object-fit: contain;

            background: #ffffff;

            border-radius: 10px;

            padding: 3px;

            flex-shrink: 0;
        }

        .brand-name {

            font-size: 25px;

            font-weight: 700;

            line-height: 1.2;
            letter-spacing: -1px;
        }

        .brand-caption {

            color: var(--muted);

            font-size: 11px;
            margin-top: 4px;
        }


        /* DARK MODE BUTTON */

        .theme-toggle {

            display: inline-flex;
            align-items: center;
            justify-content: center;

            gap: 8px;

            min-height: 40px;

            padding: 10px 15px;

            background: var(--surface);
            color: var(--text);

            border: 1px solid var(--border);
            border-radius: 10px;

            font-size: 12px;
            font-weight: 600;
        }

        .theme-toggle:hover {

            background: var(--surface-alt);
        }


        /* =====================================
           AUTHENTICATION LAYOUT
           ===================================== */

        .recall-main {

            width: 100%;
            max-width: 1250px;

            flex: 1;

            display: grid;

            grid-template-columns:
                minmax(0, 1fr)
                minmax(0, 490px);

            align-items: center;

            gap: 85px;

            margin: auto;

            padding: 55px 45px;
        }


        /* =====================================
           LEFT SIDE - INTRODUCTION
           ===================================== */

        .recall-intro {

            min-width: 0;
        }

        .intro-label {

            display: inline-flex;
            align-items: center;

            gap: 8px;

            font-size: 11px;
            font-weight: 600;

            letter-spacing: 1.4px;

            color: var(--muted);

            margin-bottom: 22px;
        }

        .intro-dot {

            width: 8px;
            height: 8px;

            background: var(--focus);

            border-radius: 50%;
        }

        .intro-title {

            margin: 0 0 20px;

            font-size: clamp(36px, 4vw, 52px);

            font-weight: 600;

            line-height: 1.16;

            letter-spacing: -2px;
        }

        .intro-description {

            margin: 0 0 35px;

            max-width: 480px;

            color: var(--muted);

            font-size: 15px;

            line-height: 1.9;
        }


        /* =====================================
           FEATURES
           ===================================== */

        .feature-list {

            display: flex;
            flex-direction: column;

            gap: 12px;
        }

        .recall-feature {

            display: flex;
            align-items: center;

            gap: 15px;

            background: var(--surface);

            border: 1px solid var(--border);

            border-radius: 14px;

            padding: 16px;
        }

        .feature-icon {

            width: 44px;
            height: 44px;

            display: grid;
            place-items: center;

            border-radius: 11px;

            flex-shrink: 0;
        }

        .feature-icon.lavender {

            background: var(--lavender);
            color: var(--lavender-text);
        }

        .feature-icon.blue {

            background: var(--blue);
            color: var(--blue-text);
        }

        .feature-icon.green {

            background: var(--green);
            color: var(--green-text);
        }

        .feature-info {

            min-width: 0;
        }

        .feature-info h3 {

            margin: 0 0 3px;

            font-size: 14px;

            font-weight: 600;
        }

        .feature-info p {

            margin: 0;

            font-size: 12px;

            line-height: 1.6;

            color: var(--muted);
        }


        /* =====================================
           RIGHT SIDE - AUTHENTICATION CARD
           ===================================== */

        .recall-auth-card {

            width: 100%;

            background: var(--surface);

            border: 1px solid var(--border);

            border-radius: 22px;

            padding: 38px;

            box-shadow: var(--shadow);
        }

        .form-heading {

            margin-bottom: 26px;
        }

        .form-heading h2 {

            margin: 0 0 8px;

            font-size: 30px;

            font-weight: 600;

            letter-spacing: -1px;

            line-height: 1.3;
        }

        .form-heading p {

            margin: 0;

            color: var(--muted);

            font-size: 13px;
        }


        /* =====================================
           LOGIN AND REGISTER TABS
           ===================================== */

        .auth-tabs {

            display: flex;

            gap: 5px;

            padding: 5px;

            background: var(--surface-alt);

            border: 1px solid var(--border);

            border-radius: 12px;

            margin-bottom: 25px;
        }

        #tab-login,
        #tab-register {

            flex: 1;

            min-height: 41px;

            padding: 10px 8px;

            border: none;
            border-radius: 8px;

            background: transparent !important;
            color: var(--muted) !important;

            font-size: 13px;

            font-weight: 600;

            text-align: center;
        }

        #tab-login:hover,
        #tab-register:hover {

            color: var(--text) !important;
        }

        /* COMPATIBILITY WITH EXISTING LOGIN JS */

        #tab-login.bg-indigo-600,
        #tab-register.bg-indigo-600,
        #tab-login.active,
        #tab-register.active {

            background: var(--surface) !important;
            color: var(--text) !important;

            box-shadow:
                0 2px 6px rgba(0, 0, 0, 0.06);
        }


        /* =====================================
           FORM FIELDS
           ===================================== */

        .auth-field {

            margin-bottom: 19px;
        }

        .auth-field label {

            display: block;

            margin-bottom: 8px;

            color: var(--text);

            font-size: 13px;
            font-weight: 600;
        }

        .auth-field input,
        .auth-field select {

            width: 100%;

            min-height: 48px;

            padding: 12px 14px;

            background: var(--surface);
            color: var(--text);

            border: 1px solid var(--border);

            border-radius: 10px;

            font-size: 14px;
            font-weight: 400;

            transition:
                border-color 0.18s,
                box-shadow 0.18s;
        }

        .auth-field input::placeholder {

            color: var(--muted);
        }

        .auth-field input:focus,
        .auth-field select:focus {

            border-color: var(--focus);

            outline: none;

            box-shadow:
                0 0 0 3px rgba(139, 129, 207, 0.13);
        }

        .auth-field select {

            cursor: pointer;
        }

        .field-description {

            display: block;

            margin-top: 7px;

            color: var(--muted);

            font-size: 11px;
        }


        /* =====================================
           PASSWORD VISIBILITY
           ===================================== */

        .password-wrapper {

            position: relative;
        }

        .password-wrapper input {

            padding-right: 76px;
        }

        .password-button {

            position: absolute;

            top: 50%;
            right: 12px;

            transform: translateY(-50%);

            padding: 6px 8px;

            background: transparent;
            color: var(--muted);

            border: none;
            border-radius: 5px;

            font-size: 12px;
            font-weight: 600;
        }

        .password-button:hover {

            background: var(--surface-alt);
            color: var(--text);
        }


        /* =====================================
           PRIMARY BUTTON
           ===================================== */

        #submit-btn {

            display: flex;
            align-items: center;
            justify-content: center;

            width: 100%;
            min-height: 49px;

            padding: 13px 20px;

            margin-top: 8px;

            background: var(--primary) !important;
            color: var(--primary-text) !important;

            border: 1px solid transparent;
            border-radius: 10px;

            font-size: 14px;

            font-weight: 600;
        }

        #submit-btn:hover {

            background: var(--primary-hover) !important;
        }


        /* =====================================
           ERROR AND SUCCESS MESSAGES
           ===================================== */

        #error-box {

            background: var(--red);

            color: var(--red-text);

            border: 1px solid transparent;

            border-radius: 9px;

            font-size: 13px;

            padding: 12px 14px;

            margin-bottom: 20px;

            overflow-wrap: anywhere;
        }

        #error-box.bg-emerald-500\/10,
        #error-box.bg-green-500\/10,
        #error-box.text-emerald-400,
        #error-box.text-green-400 {

            background: var(--green) !important;
            color: var(--green-text) !important;
        }


        /* =====================================
           FORM FOOTER
           ===================================== */

        .auth-footer {

            margin-top: 28px;

            padding-top: 22px;

            border-top: 1px solid var(--border);

            text-align: center;
        }

        .auth-footer p {

            margin: 4px 0;

            font-size: 11px;

            color: var(--muted);
        }

        .auth-footer .university-name {

            color: var(--text);

            font-size: 12px;

            font-weight: 600;
        }


        /* =====================================
           WEBSITE FOOTER
           ===================================== */

        .recall-footer {

            width: 100%;

            padding: 22px 45px;

            border-top: 1px solid var(--border);

            color: var(--muted);

            font-size: 11px;
        }

        .footer-container {

            width: 100%;
            max-width: 1360px;

            margin: auto;

            display: flex;
            align-items: center;
            justify-content: space-between;

            flex-wrap: wrap;

            gap: 10px;
        }


        /* =====================================
           TABLET RESPONSIVE DESIGN
           ===================================== */

        @media (max-width: 1050px) {

            .recall-main {

                grid-template-columns:
                    minmax(0, 1fr)
                    minmax(0, 440px);

                gap: 35px;

                padding: 40px 30px;
            }

            .recall-auth-card {

                padding: 28px;
            }

            .header-container {

                padding: 15px 30px;
            }
        }


        /* =====================================
           MOBILE RESPONSIVE DESIGN
           ===================================== */

        @media (max-width: 768px) {

            .header-container {

                padding: 14px 20px;
            }

            .brand-logo {

                width: 44px;
                height: 44px;
            }

            .brand-name {

                font-size: 22px;
            }

            .brand-caption {

                font-size: 10px;
            }

            .recall-main {

                display: grid;

                grid-template-columns: 1fr;

                gap: 30px;

                padding: 30px 20px;
            }

            /* AUTHENTICATION FORM FIRST ON MOBILE */

            .recall-auth-card {

                order: -1;

                max-width: 500px;

                margin: auto;

                padding: 27px;

                border-radius: 17px;
            }

            .recall-intro {

                max-width: 500px;

                margin: auto;
            }

            .intro-title {

                font-size: 34px;

                letter-spacing: -1px;
            }

            .intro-description {

                font-size: 14px;
            }

            .form-heading h2 {

                font-size: 26px;
            }

            .recall-footer {

                padding: 20px;
            }

            .footer-container {

                flex-direction: column;

                text-align: center;
            }
        }


        @media (max-width: 380px) {

            .recall-auth-card {

                padding: 20px;
            }

            .brand-caption {

                display: none;
            }

            .theme-toggle {

                padding: 8px 10px;
            }
        }


        /* ACCESSIBILITY */

        @media (prefers-reduced-motion: reduce) {

            *,
            *::before,
            *::after {

                transition: none !important;
                animation: none !important;
            }
        }

    </style>


    <!-- EXISTING THEME MANAGER -->

    <script src="{{ asset('js/recall-theme.js') }}">
    </script>


    <!-- EXISTING LARAVEL API -->

    <script src="{{ asset('js/recall-api.js') }}">
    </script>

</head>


<body class="recall-auth">


    <!-- =====================================
         HEADER
         ===================================== -->

    <header class="recall-header">

        <div class="header-container">

            <div class="header-brand">

                <img src="{{ asset('images/recall-logo.png') }}"
                     alt="ReCall Logo"
                     class="brand-logo">

                <div>

                    <div class="brand-name">
                        ReCall.
                    </div>

                    <div class="brand-caption">
                        Academic Workspace
                    </div>

                </div>

            </div>


            <!-- DARK MODE BUTTON -->

            <button type="button"
                    class="theme-toggle"
                    data-recall-theme-toggle>

                Dark Mode

            </button>

        </div>

    </header>


    <!-- =====================================
         MAIN CONTENT
         ===================================== -->

    <main class="recall-main">


        <!-- =====================================
             LEFT SIDE - SYSTEM INTRODUCTION
             ===================================== -->

        <section class="recall-intro">

            <div class="intro-label">

                <span class="intro-dot"></span>

                CAPSTONE COLLABORATION

            </div>


            <h1 class="intro-title">

                Your capstone journey, simplified.

            </h1>


            <p class="intro-description">

                A centralized academic workspace that connects
                students, faculty advisers, and panel members.

                Manage your consultations, organize discussions,
                and move forward with confidence.

            </p>


            <!-- SYSTEM FEATURES -->

            <div class="feature-list">


                <!-- FEATURE 1 -->

                <div class="recall-feature">

                    <div class="feature-icon blue">

                        <svg width="22"
                             height="22"
                             viewBox="0 0 24 24"
                             fill="none"
                             stroke="currentColor"
                             stroke-width="1.7"
                             stroke-linecap="round"
                             stroke-linejoin="round"
                             aria-hidden="true">

                            <rect x="3"
                                  y="5"
                                  width="18"
                                  height="16"
                                  rx="2"/>

                            <path d="M16 3v4M8 3v4M3 10h18"/>

                        </svg>

                    </div>


                    <div class="feature-info">

                        <h3>Stay connected and organized</h3>

                        <p>

                            Request faculty advisers, schedule meetings,
                            and conduct voice consultations.

                        </p>

                    </div>

                </div>


                <!-- FEATURE 2 -->

                <div class="recall-feature">

                    <div class="feature-icon lavender">

                        <svg width="22"
                             height="22"
                             viewBox="0 0 24 24"
                             fill="none"
                             stroke="currentColor"
                             stroke-width="1.7"
                             stroke-linecap="round"
                             stroke-linejoin="round"
                             aria-hidden="true">

                            <path d="M6 2h8l5 5v15H6z"/>

                            <path d="M14 2v6h5M9 13h7M9 17h7"/>

                        </svg>

                    </div>


                    <div class="feature-info">

                        <h3>Keep every discussion in one place</h3>

                        <p>

                            Access capstone documents and review
                            AI-assisted consultation summaries.

                        </p>

                    </div>

                </div>


                <!-- FEATURE 3 -->

                <div class="recall-feature">

                    <div class="feature-icon green">

                        <svg width="22"
                             height="22"
                             viewBox="0 0 24 24"
                             fill="none"
                             stroke="currentColor"
                             stroke-width="1.7"
                             stroke-linecap="round"
                             stroke-linejoin="round"
                             aria-hidden="true">

                            <rect x="5"
                                  y="4"
                                  width="14"
                                  height="18"
                                  rx="2"/>

                            <rect x="9"
                                  y="2"
                                  width="6"
                                  height="4"
                                  rx="1"/>

                            <path d="m9 13 2 2 4-5M9 18h6"/>

                        </svg>

                    </div>


                    <div class="feature-info">

                        <h3>Move forward with clear direction</h3>

                        <p>

                            Review evaluator feedback, AI-assisted
                            revision suggestions, and project approval status.

                        </p>

                    </div>

                </div>

            </div>

        </section>


        <!-- =====================================
             RIGHT SIDE - AUTHENTICATION
             ===================================== -->

        <section class="recall-auth-card">


            <!-- FORM HEADING -->

            <div class="form-heading">

                <h2 id="auth-heading">

                    Welcome back.

                </h2>

                <p id="form-subtitle">

                    Sign in to your capstone workspace.

                </p>

            </div>


            <!-- =====================================
                 LOGIN AND REGISTER TABS
                 ===================================== -->

            <div class="auth-tabs">

                <button type="button"
                        id="tab-login"
                        onclick="switchMode('login')"
                        class="flex-1 py-2.5 rounded-lg
                               bg-indigo-600 text-white
                               font-medium text-center">

                    Sign In

                </button>


                <button type="button"
                        id="tab-register"
                        onclick="switchMode('register')"
                        class="flex-1 py-2.5 rounded-lg
                               text-slate-400
                               font-medium text-center">

                    Create Account

                </button>

            </div>


            <!-- ERROR MESSAGE -->

            <div id="error-box"
                 role="alert"
                 class="hidden mb-4 p-3
                        bg-rose-500/10
                        border border-rose-500/20
                        text-rose-400 text-sm
                        rounded-lg">

            </div>


            <!-- =====================================
                 AUTHENTICATION FORM
                 ===================================== -->

            <form id="auth-form"
                  onsubmit="handleAuth(event)">


                <!-- FULL NAME -->

                <div id="field-name"
                     class="hidden">

                    <div class="auth-field">

                        <label for="input-name">

                            Full Name

                        </label>

                        <input type="text"
                               id="input-name"
                               autocomplete="name"
                               maxlength="120"
                               placeholder="Enter your full name">

                    </div>

                </div>


                <!-- EMAIL ADDRESS -->

                <div class="auth-field">

                    <label for="input-email">

                        Email Address

                    </label>

                    <input type="email"
                           id="input-email"
                           autocomplete="email"
                           placeholder="Enter your email address"
                           required>

                </div>


                <!-- PASSWORD -->

                <div class="auth-field">

                    <label for="input-password">

                        Password

                    </label>

                    <div class="password-wrapper">

                        <input type="password"
                               id="input-password"
                               autocomplete="current-password"
                               placeholder="Enter your password"
                               required>

                        <button type="button"
                                id="toggle-password"
                                class="password-button"
                                aria-label="Show or hide password"
                                aria-pressed="false">

                            Show

                        </button>

                    </div>

                    <small id="password-hint"
                           class="field-description"
                           hidden>

                        Use at least 8 characters.

                    </small>

                </div>


                <!-- ACCOUNT ROLE -->

                <div class="auth-field">

                    <label id="role-label"
                           for="select-role">

                        Sign in as

                    </label>

                    <select id="select-role">

                        <option value="student">

                            Student

                        </option>

                        <option value="adviser">

                            Faculty Adviser

                        </option>

                        <option value="panel">

                            Panel Member

                        </option>

                    </select>

                    <small id="account-hint"
                           class="field-description"
                           hidden>

                        Self-registration is available
                        for student accounts.

                    </small>

                </div>


                <!-- SUBMIT BUTTON -->

                <button type="submit"
                        id="submit-btn"
                        class="w-full bg-indigo-600
                               hover:bg-indigo-500
                               text-white font-semibold
                               py-3 rounded-lg mt-2">

                    Sign In

                </button>

            </form>


            <!-- AUTHENTICATION FOOTER -->

            <footer class="auth-footer">

                <p class="university-name">

                    New Era University

                </p>

                <p>

                    College of Informatics and Computing Studies

                </p>

                <p>

                    Bachelor of Science in Information Systems

                </p>

            </footer>

        </section>

    </main>


    <!-- =====================================
         WEBSITE FOOTER
         ===================================== -->

    <footer class="recall-footer">

        <div class="footer-container">

            <span>

                &copy; {{ date('Y') }} ReCall.
                All rights reserved.

            </span>

            <span>

                Capstone Collaboration and Management System

            </span>

        </div>

    </footer>


    <!-- =====================================
         EXISTING AUTHENTICATION SCRIPT
         ===================================== -->

    <script src="{{ asset('js/recall-login.js') }}">
    </script>


    <!-- =====================================
         ADDITIONAL INTERFACE ENHANCEMENTS
         ===================================== -->

    <script>

        document.addEventListener(
            'DOMContentLoaded',

            function () {

                const loginTab =
                    document.getElementById('tab-login');

                const registerTab =
                    document.getElementById('tab-register');

                const heading =
                    document.getElementById('auth-heading');

                const password =
                    document.getElementById('input-password');

                const passwordHint =
                    document.getElementById('password-hint');

                const accountHint =
                    document.getElementById('account-hint');

                const nameInput =
                    document.getElementById('input-name');

                const roleSelect =
                    document.getElementById('select-role');


                function updateInterface(mode) {

                    const registering =
                        mode === 'register';

                    heading.textContent = registering

                        ? 'Create your account.'

                        : 'Welcome back.';


                    passwordHint.hidden =
                        !registering;

                    accountHint.hidden =
                        !registering;


                    password.autocomplete = registering

                        ? 'new-password'

                        : 'current-password';


                    nameInput.required =
                        registering;


                    if (registering) {

                        password.setAttribute(
                            'minlength',
                            '8'
                        );

                        roleSelect.value =
                            'student';

                    } else {

                        password.removeAttribute(
                            'minlength'
                        );
                    }


                    loginTab.classList.toggle(
                        'active',
                        !registering
                    );

                    registerTab.classList.toggle(
                        'active',
                        registering
                    );


                    loginTab.setAttribute(
                        'aria-pressed',
                        String(!registering)
                    );

                    registerTab.setAttribute(
                        'aria-pressed',
                        String(registering)
                    );

                }


                loginTab.addEventListener(

                    'click',

                    function () {

                        updateInterface('login');
                    }
                );


                registerTab.addEventListener(

                    'click',

                    function () {

                        updateInterface('register');
                    }
                );


                updateInterface(

                    document.getElementById('field-name')
                        .classList.contains('hidden')

                        ? 'login'

                        : 'register'
                );

            }
        );

    </script>

    <noscript>

        Please enable JavaScript to sign in to ReCall.

    </noscript>

</body>

</html>
