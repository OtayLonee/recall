"use strict";

(() => {

    /* =========================================
       APPLICATION STATE
       ========================================= */

    const $ = id => document.getElementById(id);

    let user = null;
    let projects = [];
    let projectId = null;
    let page = "overview";

    let renderVersion = 0;
    let saving = false;
    let initializing = false;

    const pageNames = {

        overview: "Overview",
        projects: "Assigned Projects",
        documents: "Documents",
        feedback: "Evaluation Feedback",
        analysis: "AI Feedback Analysis",
        revisions: "Revision Status"

    };


    /* =========================================
       SVG ICONS
       ========================================= */

    const icons = {

        dashboard:
            '<rect x="3" y="3" width="7" height="7" rx="1"/>' +
            '<rect x="14" y="3" width="7" height="7" rx="1"/>' +
            '<rect x="3" y="14" width="7" height="7" rx="1"/>' +
            '<rect x="14" y="14" width="7" height="7" rx="1"/>',

        folder:
            '<path d="M3 5h7l2 3h9v12H3z"/>',

        document:
            '<path d="M6 2h8l5 5v15H6zM14 2v6h5M9 13h7M9 17h7"/>',

        message:
            '<path d="M3 4h18v13H9l-6 4zM7 8h10M7 12h7"/>',

        sparkles:
            '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3z"/>',

        checklist:
            '<rect x="5" y="4" width="14" height="18" rx="2"/>' +
            '<rect x="9" y="2" width="6" height="4" rx="1"/>' +
            '<path d="m9 13 2 2 4-5M9 18h6"/>',

        logout:
            '<path d="M10 3H4v18h6M9 12h12m-4-4 4 4-4 4"/>',

        refresh:
            '<path d="M20 11a8 8 0 1 0-2 7M20 4v7h-7"/>',

        menu:
            '<path d="M3 6h18M3 12h18M3 18h18"/>',

        moon:
            '<path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10z"/>',

        sun:
            '<circle cx="12" cy="12" r="4"/>' +
            '<path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'

    };

    function icon(name, size = 18) {

        return `<svg

            width="${size}"
            height="${size}"

            viewBox="0 0 24 24"

            fill="none"
            stroke="currentColor"

            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"

            aria-hidden="true">

            ${icons[name] || ""}

        </svg>`;
    }

    document.querySelectorAll("[data-icon]")
        .forEach(element => {

            element.innerHTML =
                icon(element.dataset.icon);

        });


    /* =========================================
       HELPER FUNCTIONS
       ========================================= */

    function esc(value) {

        return String(value ?? "").replace(

            /[&<>"']/g,

            character => ({

                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"

            })[character]
        );
    }

    function initials(name) {

        return String(name || "Panel Member")
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word.charAt(0).toUpperCase())
            .join("");
    }

    function date(value) {

        if (!value) return "Not available";

        let raw = String(value);

        if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {

            raw = raw.replace(" ", "T") + "Z";
        }

        const parsed = new Date(raw);

        if (isNaN(parsed.getTime())) {

            return "Not available";
        }

        return esc(parsed.toLocaleString("en-PH", {

            timeZone: "Asia/Manila",
            dateStyle: "medium",
            timeStyle: "short"

        }));
    }

    function status(value) {

        const labels = {

            in_progress: "In progress",

            approved_for_defense:
                "Adviser cleared for defense",

            approved: "Verified",

            pending: "Pending",

            needs_revision: "Needs revision"

        };

        const good = [
            "approved",
            "approved_for_defense"
        ];

        const color = good.includes(value)

            ? "good"

            : value === "needs_revision"

                ? "bad"

                : "pending";

        return `<span class="status ${color}">

            ${esc(labels[value] || value || "Pending")}

        </span>`;
    }

    function heading(title, description) {

        return `<div class="page-heading">

            <h1>${esc(title)}</h1>

            <p>${esc(description)}</p>

        </div>`;
    }

    function card(title, contents) {

        return `<section class="card">

            <h2>${esc(title)}</h2>

            ${contents}

        </section>`;
    }

    function empty(message) {

        return `<div class="empty">

            ${esc(message)}

        </div>`;
    }

    function button(text, action, id = "", style = "") {

        return `<button

            type="button"

            class="button ${esc(style)}"

            data-action="${esc(action)}"

            data-id="${esc(id)}">

            ${esc(text)}

        </button>`;
    }

    function statCard(
        label,
        value,
        description,
        symbol,
        color
    ) {

        return `<section class="card stat-card">

            <div class="stat-icon ${color}">

                ${icon(symbol, 21)}

            </div>

            <div class="stat-label">
                ${esc(label)}
            </div>

            <div class="stat-number">
                ${esc(value)}
            </div>

            <small>
                ${esc(description)}
            </small>

        </section>`;
    }

    function notice(message, type = "") {

        $("notice").textContent = message;

        $("notice").className = "notice " + type;

        $("notice").hidden = false;
    }

    function clearNotice() {

        $("notice").hidden = true;
    }

    function loading(message = "Loading workspace...") {

        $("content").innerHTML = `

            <div class="card loading-card">

                <div class="spinner"></div>

                <p>${esc(message)}</p>

            </div>

        `;
    }

    function showError(title, error) {

        console.error(error);

        $("content").innerHTML = card(

            title,

            `<p>${esc(error.message)}</p>

             <p class="muted">

                Check the server connection or refresh the workspace.

             </p>` +

            button("Try Again", "retry")
        );
    }


    /* =========================================
       THEME MANAGER
       ========================================= */

    function updateTheme() {

        const dark =
            document.documentElement.dataset.theme === "dark";

        $("theme-button").innerHTML =

            icon(dark ? "sun" : "moon") +

            (dark ? "Light Mode" : "Dark Mode");

        $("theme-button").setAttribute(
            "aria-pressed",
            String(dark)
        );
    }

    $("theme-button").addEventListener("click", () => {

        const next =

            document.documentElement.dataset.theme === "dark"

                ? "light"

                : "dark";

        document.documentElement.dataset.theme = next;

        try {

            localStorage.setItem("recall-theme", next);

        } catch (error) {}

        updateTheme();

    });

    updateTheme();


    /* =========================================
       MOBILE SIDEBAR
       ========================================= */

    function closeMenu() {

        $("sidebar").classList.remove("open");

        $("sidebar-overlay").hidden = true;

        $("menu-button").setAttribute(
            "aria-expanded",
            "false"
        );
    }

    $("menu-button").addEventListener("click", () => {

        const open =
            $("sidebar").classList.toggle("open");

        $("sidebar-overlay").hidden = !open;

        $("menu-button").setAttribute(
            "aria-expanded",
            String(open)
        );
    });

    $("sidebar-overlay").addEventListener(
        "click",
        closeMenu
    );

    document.addEventListener("keydown", event => {

        if (event.key === "Escape") {

            closeMenu();
        }
    });


    /* =========================================
       LARAVEL API CONNECTION
       ========================================= */

    async function request(url, body = {}) {

        const controller = new AbortController();

        // Ordinary requests stop after 15 seconds.

        const timer = setTimeout(
            () => controller.abort(),
            15000
        );

        try {

            const response = await fetch(url, {

                method: "POST",

                credentials: "same-origin",

                headers: {

                    "Accept": "application/json",

                    "Content-Type": "application/json",

                    "X-CSRF-TOKEN": document.querySelector(
                        'meta[name="csrf-token"]'
                    ).content

                },

                signal: controller.signal,

                body: JSON.stringify(body)

            });

            const raw = await response.text();

            let result = null;

            try {

                result = raw.trim()
                    ? JSON.parse(raw)
                    : null;

            } catch (error) {

                if (response.ok && raw.trim()) {

                    throw new Error(
                        "Invalid server response."
                    );
                }
            }

            if (response.status === 401) {

                window.location.href = "/";

                throw new Error("Please sign in again.");
            }

            if (response.status === 419) {

                throw new Error(

                    "Your session has expired. Refresh the page."

                );
            }

            if (response.status === 429) {

                const retry = response.headers.get(
                    "Retry-After"
                );

                const seconds = Number(retry);

                throw new Error(

                    Number.isFinite(seconds) && seconds > 0

                        ? `Too many requests. Try again in ${seconds} seconds.`

                        : "Too many requests. Try again after a short interval."

                );
            }

            if (!response.ok) {

                throw new Error(

                    result?.errors

                        ? Object.values(result.errors)
                            .flat().join(" ")

                        : result?.message ||

                          `Server error (HTTP ${response.status}).`

                );
            }

            return result;

        } catch (error) {

            if (error.name === "AbortError") {

                throw new Error(

                    "The server did not respond in time. Refresh to check the latest records."

                );
            }

            throw error;

        } finally {

            clearTimeout(timer);
        }
    }

    function api(action, body = {}) {

        return request(

            "/recall/action/" + action,

            body

        );
    }

    function projectApi(id, action, body = {}) {

        if (!id) {

            throw new Error(
                "Select a capstone project first."
            );
        }

        return api(action, {

            ...body,

            project_id: Number(id)

        });
    }

    async function records(action, body = {}) {

        const result = await api(action, body);

        if (!Array.isArray(result)) {

            throw new Error(
                "Unexpected response from " + action + "."
            );
        }

        return result;
    }

    function projectRecords(id, action) {

        return records(action, {

            project_id: Number(id)

        });
    }


    /* =========================================
       LOAD ASSIGNED PROJECTS
       ========================================= */

    async function loadProjects() {

        projects = await records("panel-projects");

        const selected = projects.find(

            project =>
                Number(project.id) === Number(projectId)

        );

        projectId =

            selected?.id ||

            projects[0]?.id ||

            null;

        $("project-select").innerHTML =

            '<option value="">Select a project</option>' +

            projects.map(project => `

                <option value="${Number(project.id)}">

                    ${esc(project.title)}

                </option>

            `).join("");

        $("project-select").value =
            projectId || "";

        $("project-select").disabled =
            projects.length === 0;
    }


    /* =========================================
       OVERVIEW DASHBOARD
       ========================================= */

    async function overview(project, id) {

        let comments = [];
        let revisions = [];

        if (project) {

            [comments, revisions] = await Promise.all([

                projectRecords(id, "feedback"),

                projectRecords(id, "approvals")

            ]);
        }

        const myComments = comments.filter(

            comment =>
                Number(comment.author_id) === Number(user.id)

        );

        const verified = revisions.filter(

            item =>
                Number(item.adviser_verified) === 1

        ).length;

        const progress = revisions.length

            ? Math.round(
                verified / revisions.length * 100
            )

            : 0;

        const projectCard = project

            ? card(

                "Selected Capstone Project",

                `<h2 class="project-title">

                    ${esc(project.title)}

                </h2>

                ${status(project.approval_status)}

                <hr class="section-divider">

                <h2>Revision Progress</h2>

                <div class="progress-layout">

                    <div class="progress-ring"

                         style="--percentage:${progress}%"

                         role="img"

                         aria-label="${verified} of ${revisions.length} verified">

                        <div class="progress-ring-content">

                            <strong>

                                ${revisions.length
                                    ? progress + "%"
                                    : "—"}

                            </strong>

                            <small>Verified</small>

                        </div>

                    </div>

                    <div class="progress-details">

                        <p>

                            ${verified} of ${revisions.length}
                            revision requirements verified.

                        </p>

                        <p class="muted">

                            Revision verification is managed
                            by the assigned faculty adviser.

                        </p>

                        ${button(
                            "Review Revisions",
                            "navigate",
                            "revisions",
                            "secondary"
                        )}

                    </div>

                </div>`

            )

            : card(

                "No Assigned Projects",

                empty(

                    "Your assigned projects will appear here once a faculty adviser assigns you as a panel member."

                )

            );

        return `

            ${heading(

                "Welcome, " +
                (user.full_name || "Panel Member") +
                "!",

                "Review capstone manuscripts, provide feedback, and monitor revisions."

            )}

            <div class="stats">

                ${statCard(

                    "Assigned Projects",

                    projects.length,

                    "Available for evaluation",

                    "folder",

                    "lavender"

                )}

                ${statCard(

                    "My Evaluations",

                    project ? myComments.length : "—",

                    "Selected project",

                    "message",

                    "blue"

                )}

                ${statCard(

                    "Verified Revisions",

                    project ? verified : "—",

                    "Selected project",

                    "checklist",

                    "green"

                )}

            </div>

            <div class="overview-layout">

                <div class="overview-column">

                    ${projectCard}

                </div>

                <div class="overview-column">

                    ${card(

                        "Quick Actions",

                        `<div class="quick-links">

                            ${button(
                                "Assigned Projects",
                                "navigate",
                                "projects",
                                "secondary"
                            )}

                            ${button(
                                "Review Manuscript",
                                "navigate",
                                "documents",
                                "secondary"
                            )}

                            ${button(
                                "Submit Evaluation",
                                "navigate",
                                "feedback",
                                "secondary"
                            )}

                            ${button(
                                "View AI Analysis",
                                "navigate",
                                "analysis",
                                "secondary"
                            )}

                        </div>`

                    )}

                </div>

            </div>

        `;
    }


    /* =========================================
       ASSIGNED PROJECTS
       ========================================= */

    function assignedProjects() {

        const items = projects.map(project => `

            <section class="card panel-project-card">

                <div class="stat-icon lavender">

                    ${icon("folder", 22)}

                </div>

                <h2>${esc(project.title)}</h2>

                ${status(project.approval_status)}

                <p class="muted">

                    Assigned for panel evaluation.

                </p>

                ${button(

                    "Review Project",

                    "select-project",

                    project.id

                )}

            </section>

        `).join("");

        return `

            ${heading(

                "Assigned Projects",

                "Access capstone projects assigned to your panel account."

            )}

            ${projects.length

                ? `<div class="grid">${items}</div>`

                : card(

                    "No Assigned Projects",

                    empty(

                        "A faculty adviser must assign your panel account to a capstone project."

                    )

                )

            }

        `;
    }


    /* =========================================
       DOCUMENT VIEWER
       ========================================= */

    function documents(project) {

        return `

            ${heading(

                "Documents",

                "Review the latest manuscript submitted by the selected capstone group."

            )}

            ${card(

                "Capstone Manuscript",

                `<h3>${esc(project.title)}</h3>

                <div class="panel-info">

                    This document is read-only.
                    Submit your comments through Evaluation Feedback.

                </div>

                ${project.document_content

                    ? `<iframe

                           id="document-frame"

                           class="panel-document"

                           title="Capstone manuscript"

                           sandbox>

                       </iframe>

                       <div class="action-row">

                           ${button(

                               "Provide Feedback",

                               "navigate",

                               "feedback"

                           )}

                       </div>`

                    : empty(

                        "The capstone group has not uploaded a manuscript yet."

                    )

                }`

            )}

        `;
    }

    function showDocument(html) {

        const frame = $("document-frame");

        if (!frame) return;

        frame.srcdoc = `

            <!DOCTYPE html>

            <html lang="en">

            <head>

                <meta charset="UTF-8">

                <meta http-equiv="Content-Security-Policy"

                      content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'">

                <style>

                    body {

                        background: white;

                        color: #202020;

                        max-width: 850px;

                        margin: auto;

                        padding: 40px;

                        font: 16px/1.8 "Times New Roman", serif;

                        overflow-wrap: anywhere;
                    }

                    table {

                        width: 100%;

                        border-collapse: collapse;
                    }

                    td, th {

                        border: 1px solid #aaa;

                        padding: 8px;
                    }

                    @media (max-width: 600px) {

                        body {
                            padding: 18px;
                        }
                    }

                </style>

            </head>

            <body>

                ${html || ""}

            </body>

            </html>

        `;
    }


    /* =========================================
       EVALUATION FEEDBACK
       ========================================= */

    async function feedback(project, id) {

        const comments = await projectRecords(
            id,
            "feedback"
        );

        const myComments = comments.filter(

            comment =>
                Number(comment.author_id) === Number(user.id)

        );

        function commentCard(comment) {

            return `<div class="panel-feedback">

                <div class="record-header">

                    <div class="person">

                        <div class="person-avatar">

                            ${esc(initials(comment.author))}

                        </div>

                        <div>

                            <strong>

                                ${esc(comment.author || "Evaluator")}

                            </strong>

                            <small>

                                ${esc(comment.role || "")}

                            </small>

                        </div>

                    </div>

                    <span class="status">

                        Comment #${Number(comment.id)}

                    </span>

                </div>

                <p class="muted">

                    ${date(comment.created_at)}

                </p>

                <div class="panel-record-text">

                    ${esc(comment.comment)}

                </div>

            </div>`;
        }

        return `

            ${heading(

                "Evaluation Feedback",

                "Provide clear comments and recommendations for the selected capstone project."

            )}

            ${card(

                "Submit Evaluation",

                `<p class="muted">

                    Project: ${esc(project.title)}

                </p>

                <form data-form="submit-feedback">

                    <div class="field">

                        <label>

                            <span class="field-label">

                                Comments and Recommendations

                            </span>

                            <textarea

                                name="comment"

                                rows="7"

                                maxlength="10000"

                                required

                                placeholder="Describe your findings, concerns, and recommended revisions..."></textarea>

                        </label>

                    </div>

                    <div class="panel-info">

                        Be specific about the section, chapter,
                        or system feature that needs improvement.

                        Your feedback will be available to the
                        assigned capstone group and evaluators.

                    </div>

                    <button type="submit" class="button">

                        Submit Evaluation

                    </button>

                </form>`

            )}

            ${card(

                "My Submitted Evaluations (" +
                myComments.length + ")",

                myComments.map(commentCard).join("") ||

                empty("You have not submitted an evaluation yet.")

            )}

            ${card(

                "Combined Evaluator Feedback",

                comments.map(commentCard).join("") ||

                empty("No evaluator comments available.")

            )}

        `;
    }


    /* =========================================
       LLM-ASSISTED FEEDBACK ANALYSIS
       ========================================= */

    function readableAnalysis(value) {

        if (Array.isArray(value)) {

            return value.length

                ? `<ul>

                    ${value.map(item => `

                        <li>${readableAnalysis(item)}</li>

                    `).join("")}

                   </ul>`

                : "<p>No items identified.</p>";
        }

        if (value && typeof value === "object") {

            return Object.entries(value).map(

                ([key, item]) => `

                    <div class="analysis-block">

                        <h3>

                            ${esc(

                                key.replaceAll("_", " ")

                                   .replace(
                                       /^./,
                                       char => char.toUpperCase()
                                   )

                            )}

                        </h3>

                        ${readableAnalysis(item)}

                    </div>

                `

            ).join("");
        }

        return `<div class="panel-record-text">

            ${esc(value ?? "Not available")}

        </div>`;
    }

    function analysisView(value) {

        try {

            return readableAnalysis(

                typeof value === "string"

                    ? JSON.parse(value)

                    : value

            );

        } catch (error) {

            return `<div class="panel-record-text">

                ${esc(value)}

            </div>`;
        }
    }

    async function analysis(project, id) {

        const analyses = await projectRecords(
            id,
            "analyses"
        );

        return `

            ${heading(

                "AI Feedback Analysis",

                "Review AI-assisted analysis of combined adviser and panel comments."

            )}

            ${card(

                "Feedback Analysis Overview",

                `<div class="stat-icon lavender">

                    ${icon("sparkles", 23)}

                </div>

                <p>

                    Review similar recommendations,
                    potential conflicting comments,
                    suggested revisions, and clarification questions.

                </p>

                <div class="panel-info">

                    AI-generated recommendations are advisory only.

                    They must be reviewed by the actual
                    faculty adviser and panel members.

                    The AI does not approve or reject a capstone project.

                </div>`

            )}

            ${card(

                "Generated Feedback Analyses",

                `<div class="panel-analysis">

                    ${analyses.map((item, index) => `

                        <details ${index === 0 ? "open" : ""}>

                            <summary>

                                Analysis #${Number(item.id)}

                                — ${date(item.created_at)}

                            </summary>

                            ${analysisView(item.analysis)}

                        </details>

                    `).join("") ||

                    empty(

                        "No AI feedback analysis has been generated. The student or faculty adviser can generate one after evaluator feedback is submitted."

                    )}

                </div>`

            )}

        `;
    }


    /* =========================================
       REVISION STATUS
       ========================================= */

    async function revisions(project, id) {

        const items = await projectRecords(
            id,
            "approvals"
        );

        const verified = items.filter(

            item =>
                Number(item.adviser_verified) === 1

        ).length;

        const completed = items.filter(

            item =>
                Number(item.student_completed) === 1

        ).length;

        const progress = items.length

            ? Math.round(verified / items.length * 100)

            : 0;

        return `

            ${heading(

                "Revision Status",

                "Monitor the group's compliance with assigned revision requirements."

            )}

            <div class="stats">

                ${statCard(

                    "Total Revisions",

                    items.length,

                    "Assigned requirements",

                    "document",

                    "lavender"

                )}

                ${statCard(

                    "Student Completed",

                    completed,

                    "Marked complete by students",

                    "checklist",

                    "blue"

                )}

                ${statCard(

                    "Adviser Verified",

                    verified,

                    "Reviewed and verified",

                    "checklist",

                    "green"

                )}

            </div>

            ${card(

                "Project Readiness",

                `${status(project.approval_status)}

                <div class="progress-layout">

                    <div class="progress-ring"

                         style="--percentage:${progress}%"

                         role="img"

                         aria-label="${verified} of ${items.length} verified">

                        <div class="progress-ring-content">

                            <strong>

                                ${items.length
                                    ? progress + "%"
                                    : "—"}

                            </strong>

                            <small>Verified</small>

                        </div>

                    </div>

                    <div class="progress-details">

                        <p>

                            ${verified} out of ${items.length}
                            revision requirements verified.

                        </p>

                        <p class="muted">

                            Final verification is performed by the adviser.

                        </p>

                    </div>

                </div>`

            )}

            ${card(

                "Revision Checklist",

                items.map(item => `

                    <div class="record">

                        <div class="record-header">

                            <strong>

                                ${esc(item.milestone_title)}

                            </strong>

                            ${Number(item.adviser_verified) === 1

                                ? status("approved")

                                : Number(item.student_completed) === 1

                                    ? '<span class="status pending">Awaiting verification</span>'

                                    : status(item.status)

                            }

                        </div>

                        <div class="panel-record-text">

                            ${esc(item.remarks)}

                        </div>

                        <p class="muted">

                            Revision Round:

                            ${Number(item.revision_round || 1)}

                        </p>

                    </div>

                `).join("") ||

                empty("No revision requirements assigned yet.")

            )}

            ${card(

                "Additional Recommendations",

                `<p class="muted">

                    If further revisions are necessary,
                    submit your recommendations to the group
                    through Evaluation Feedback.

                </p>

                ${button(

                    "Provide Additional Feedback",

                    "navigate",

                    "feedback"

                )}`

            )}

        `;
    }


    /* =========================================
       PAGE NAVIGATION
       ========================================= */

    const renderers = {

        overview,

        projects: assignedProjects,

        documents,

        feedback,

        analysis,

        revisions

    };

    async function renderPage() {

        const version = ++renderVersion;

        const currentPage = page;

        const selected = projectId;

        $("page-title").textContent =
            pageNames[currentPage];

        document.querySelectorAll(
            "#navigation [data-page]"
        ).forEach(btn => {

            const active =
                btn.dataset.page === currentPage;

            btn.classList.toggle("active", active);

            if (active) {

                btn.setAttribute(
                    "aria-current",
                    "page"
                );

            } else {

                btn.removeAttribute("aria-current");
            }
        });

        loading("Loading " + pageNames[currentPage] + "...");

        try {

            let project = null;

            if (selected && currentPage !== "projects") {

                project = await projectApi(

                    selected,

                    "project-state"

                );
            }

            let html;

            const independentPages = [
                "overview",
                "projects"
            ];

            if (
                !project &&
                !independentPages.includes(currentPage)
            ) {

                html = card(

                    "Select a Capstone Project",

                    empty(

                        "You must be assigned to a capstone project to access this feature."

                    ) +

                    `<div class="action-row">

                        ${button(

                            "View Assigned Projects",

                            "navigate",

                            "projects"

                        )}

                    </div>`

                );

            } else {

                html = await renderers[currentPage](

                    project,

                    selected

                );
            }

            if (version !== renderVersion) return;

            $("content").innerHTML = html;

            if (currentPage === "documents") {

                showDocument(project?.document_content);
            }

        } catch (error) {

            if (version !== renderVersion) return;

            showError("Unable to Load Page", error);
        }
    }

    function navigate(next) {

        if (!user || initializing || saving) return;

        if (!Object.prototype.hasOwnProperty.call(
            renderers,
            next
        )) return;

        if (next === page) {

            closeMenu();

            return;
        }

        page = next;

        clearNotice();

        closeMenu();

        renderPage();

        window.scrollTo(0, 0);
    }

    $("navigation").addEventListener("click", event => {

        const btn = event.target.closest("[data-page]");

        if (btn) {

            navigate(btn.dataset.page);
        }
    });

    $("project-select").addEventListener("change", event => {

        if (saving || initializing) {

            event.target.value = projectId || "";

            return;
        }

        projectId = Number(event.target.value) || null;

        clearNotice();

        renderPage();
    });


    /* =========================================
       FORM SUBMISSION
       ========================================= */

    $("content").addEventListener("submit", async event => {

        const element = event.target.closest(
            "form[data-form]"
        );

        if (!element) return;

        event.preventDefault();

        if (saving || initializing) return;

        if (element.dataset.form !== "submit-feedback") {

            return;
        }

        const data = new FormData(element);

        const comment = String(
            data.get("comment") || ""
        ).trim();

        if (!comment) {

            notice(
                "Please enter your evaluation feedback.",
                "error"
            );

            return;
        }

        const id = projectId;

        const submit = element.querySelector(
            'button[type="submit"]'
        );

        saving = true;

        submit.disabled = true;

        submit.textContent = "Submitting...";

        clearNotice();

        try {

            await projectApi(id, "submit-feedback", {

                comment

            });

            await renderPage();

            notice(

                "Your evaluation was successfully submitted.",

                "success"

            );

        } catch (error) {

            notice(error.message, "error");

        } finally {

            saving = false;

            submit.disabled = false;

            submit.textContent = "Submit Evaluation";
        }
    });


    /* =========================================
       BUTTON ACTIONS
       ========================================= */

    $("content").addEventListener("click", event => {

        const btn = event.target.closest("[data-action]");

        if (!btn || saving || initializing) return;

        const action = btn.dataset.action;

        const id = btn.dataset.id;

        if (action === "navigate") {

            navigate(id);

            return;
        }

        if (action === "select-project") {

            const selected = projects.find(

                item => Number(item.id) === Number(id)

            );

            if (!selected) return;

            projectId = selected.id;

            $("project-select").value = projectId;

            navigate("documents");

            return;
        }

        if (action === "retry") {

            initialize();
        }
    });


    /* =========================================
       REFRESH
       ========================================= */

    $("refresh-button").addEventListener("click", () => {

        if (saving || initializing) return;

        clearNotice();

        initialize();
    });


    /* =========================================
       LOGOUT
       ========================================= */

    $("logout-button").addEventListener("click", async () => {

        if (saving) {

            notice("An operation is still in progress.");

            return;
        }

        if (!confirm("Sign out of ReCall?")) return;

        try {

            await request("/recall/logout");

            window.location.href = "/";

        } catch (error) {

            notice(error.message, "error");
        }
    });


    /* =========================================
       INITIALIZE PANEL WORKSPACE
       ========================================= */

    async function initialize() {

        if (initializing) return;

        initializing = true;

        $("refresh-button").disabled = true;

        let stage = "Checking panel account";

        try {

            loading(stage + "...");

            const session = await api("session");

            user = session?.user;

            if (!user || user.role !== "panel") {

                user = null;

                throw new Error(

                    "This workspace requires a panel member account."

                );
            }

            $("user-name").textContent =

                user.full_name || "Panel Member";

            $("avatar").textContent =

                initials(user.full_name);

            stage = "Loading assigned capstone projects";

            loading(stage + "...");

            await loadProjects();

            stage = "Preparing dashboard";

            await renderPage();

        } catch (error) {

            user = null;

            showError(

                stage + " failed",

                error

            );

        } finally {

            initializing = false;

            $("refresh-button").disabled = false;
        }
    }

    initialize();

})();
