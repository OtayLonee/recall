"use strict";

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
let disposeAdviserFormsFrame = null;

const pageNames = {
    overview: "Overview",
    requests: "Adviser Requests",
    groups: "Assigned Groups",
    meetings: "Meetings",
    voice: "Voice Sessions",
    documents: "Documents",
    ledger: "Discussion History",
    feedback: "Feedback & Revisions"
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

    inbox:
        '<path d="M4 4h16l2 10v6H2v-6z"/>' +
        '<path d="M2 14h6l2 3h4l2-3h6"/>',

    users:
        '<circle cx="9" cy="7" r="4"/>' +
        '<path d="M2 21v-2a7 7 0 0 1 14 0v2"/>' +
        '<path d="M17 4a4 4 0 0 1 0 8M18 15a5 5 0 0 1 4 5"/>',

    calendar:
        '<rect x="3" y="5" width="18" height="16" rx="2"/>' +
        '<path d="M16 3v4M8 3v4M3 10h18"/>',

    mic:
        '<rect x="9" y="2" width="6" height="12" rx="3"/>' +
        '<path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3M9 22h6"/>',

    document:
        '<path d="M6 2h8l5 5v15H6zM14 2v6h5M9 13h7M9 17h7"/>',

    book:
        '<path d="M12 6C9 3 5 3 2 4v16c4-1 7-1 10 2 3-3 6-3 10-2V4c-3-1-7-1-10 2zM12 6v16"/>',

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
    return `
        <svg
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
        </svg>
    `;
}

document.querySelectorAll("[data-icon]").forEach(element => {
    element.innerHTML = icon(element.dataset.icon);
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
    return String(name || "Faculty Adviser")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(word => word.charAt(0).toUpperCase())
        .join("");
}

function parseDate(value) {
    if (!value) return new Date(NaN);

    let raw = String(value);

    if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(raw)) {
        raw = raw.replace(" ", "T") + "Z";
    }

    return new Date(raw);
}

function date(value) {
    const parsed = parseDate(value);

    return isNaN(parsed.getTime())
        ? "Not available"
        : esc(parsed.toLocaleString("en-PH", {
            timeZone: "Asia/Manila",
            dateStyle: "medium",
            timeStyle: "short"
        }));
}

function status(value) {
    const text = String(value || "pending");

    const good = [
        "accepted",
        "confirmed",
        "approved",
        "approved_for_defense",
        "active"
    ];

    const bad = [
        "declined",
        "needs_revision"
    ];

    const labels = {
        approved_for_defense: "Adviser cleared for defense",
        in_progress: "In progress",
        needs_revision: "Needs revision",
        approved: "Verified",
        ended: "Completed",
        pending: "Pending"
    };

    const color = good.includes(text)
        ? "good"
        : bad.includes(text)
            ? "bad"
            : text === "ended"
                ? ""
                : "pending";

    return `
        <span class="status ${color}">
            ${esc(labels[text] || text.replaceAll("_", " "))}
        </span>
    `;
}

function heading(title, description) {
    return `
        <div class="page-heading">
            <h1>${esc(title)}</h1>
            <p>${esc(description)}</p>
        </div>
    `;
}

function card(title, contents) {
    return `
        <section class="card">
            <h2>${esc(title)}</h2>
            ${contents}
        </section>
    `;
}

function empty(message) {
    return `
        <div class="empty">
            ${esc(message)}
        </div>
    `;
}

function button(text, action, id = "", style = "") {
    return `
        <button
            type="button"
            class="button ${esc(style)}"
            data-action="${esc(action)}"
            data-id="${esc(id)}">
            ${esc(text)}
        </button>
    `;
}

function field(label, input) {
    return `
        <div class="field">
            <label>
                <span class="field-label">
                    ${esc(label)}
                </span>
                ${input}
            </label>
        </div>
    `;
}

function form(action, contents, text) {
    return `
        <form data-form="${esc(action)}">
            ${contents}
            <button type="submit" class="button">
                ${esc(text)}
            </button>
        </form>
    `;
}

function consent(text) {
    return `
        <label class="consent">
            <input
                type="checkbox"
                name="consent"
                value="1"
                required>
            <span>${esc(text)}</span>
        </label>
    `;
}

function person(name, description = "") {
    return `
        <div class="person">
            <div class="person-avatar">
                ${esc(initials(name))}
            </div>
            <div>
                <strong>${esc(name)}</strong>
                <small>${esc(description)}</small>
            </div>
        </div>
    `;
}

function statCard(label, value, description, symbol, color) {
    return `
        <section class="card stat-card">
            <div class="stat-icon ${color}">
                ${icon(symbol, 21)}
            </div>
            <div class="stat-label">${esc(label)}</div>
            <div class="stat-number">${esc(value)}</div>
            <small>${esc(description)}</small>
        </section>
    `;
}

function loading() {
    return `
        <div class="card loading-card">
            <div class="spinner"></div>
            <p>Loading workspace...</p>
        </div>
    `;
}

function notice(message, type = "") {
    $("notice").textContent = message;
    $("notice").className = "notice " + type;
    $("notice").hidden = false;
}

function clearNotice() {
    $("notice").hidden = true;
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
    const dark =
        document.documentElement.dataset.theme === "dark";

    const next = dark ? "light" : "dark";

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
    const multipart = body instanceof FormData;

    const headers = {
        "Accept": "application/json",
        "X-CSRF-TOKEN": document.querySelector(
            'meta[name="csrf-token"]'
        ).content
    };

    if (!multipart) {
        headers["Content-Type"] = "application/json";
    }

    const controller = new AbortController();

    const timeout = setTimeout(
        () => controller.abort(),
        240000
    );

    try {
        const response = await fetch(url, {
            method: "POST",
            credentials: "same-origin",
            headers,
            signal: controller.signal,
            body: multipart
                ? body
                : JSON.stringify(body)
        });

        const raw = await response.text();

        let result = null;

        try {
            result = raw.trim()
                ? JSON.parse(raw)
                : null;
        } catch (error) {
            if (response.ok) {
                throw new Error(
                    "Invalid server response. Check the Laravel log."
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

        if (!response.ok) {
            throw new Error(
                result?.errors
                    ? Object.values(result.errors).flat().join(" ")
                    : result?.message ||
                      "Server error (HTTP " + response.status + ")."
            );
        }

        return result;

    } catch (error) {
        if (error.name === "AbortError") {
            throw new Error(
                "The request timed out. Refresh to check whether it was saved."
            );
        }

        throw error;

    } finally {
        clearTimeout(timeout);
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
            "Select a capstone group first."
        );
    }

    if (body instanceof FormData) {
        body.set("project_id", id);
        return api(action, body);
    }

    return api(action, {
        ...body,
        project_id: id
    });
}

/* =========================================
   LOAD ASSIGNED PROJECTS
   ========================================= */

async function loadProjects(preferred = projectId) {
    projects = await api("assigned-projects");

    const selected = projects.find(
        project =>
            Number(project.id) === Number(preferred)
    );

    projectId =
        selected?.id ||
        projects[0]?.id ||
        null;

    $("project-select").innerHTML =
        '<option value="">Select a group</option>' +
        projects.map(project => `
            <option value="${Number(project.id)}">
                ${esc(project.title)}
            </option>
        `).join("");

    $("project-select").value =
        projectId || "";
}

/* =========================================
   OVERVIEW DASHBOARD
   ========================================= */

async function overview(project, id) {
    const incoming = await api("incoming");

    let meetings = [];
    let revisions = [];

    if (project) {
        [meetings, revisions] = await Promise.all([
            projectApi(id, "meetings"),
            projectApi(id, "approvals")
        ]);
    }

    const pendingMeetings = meetings.filter(
        meeting => meeting.status === "pending"
    );

    const waitingReview = revisions.filter(
        revision =>
            Number(revision.student_completed) === 1 &&
            Number(revision.adviser_verified) !== 1
    );

    const verified = revisions.filter(
        revision =>
            Number(revision.adviser_verified) === 1
    ).length;

    const progress = revisions.length
        ? Math.round(verified / revisions.length * 100)
        : 0;

    let projectContent;

    if (project) {
        projectContent = card(
            "Selected Capstone Group",
            `
                <h2 class="project-title">
                    ${esc(project.title)}
                </h2>

                <p class="muted">
                    Room Code: ${esc(project.room_code)}
                </p>

                ${status(project.approval_status)}

                <hr class="section-divider">

                <h2>Revision Progress</h2>

                <div class="progress-layout">

                    <div
                        class="progress-ring"
                        style="--percentage:${progress}%"
                        role="img"
                        aria-label="${verified} of ${revisions.length} revisions verified">

                        <div class="progress-ring-content">
                            <strong>
                                ${revisions.length ? progress + "%" : "—"}
                            </strong>

                            <small>
                                ${revisions.length ? "Verified" : "No revisions"}
                            </small>
                        </div>
                    </div>

                    <div class="progress-details">
                        <p>
                            ${verified} of ${revisions.length}
                            revisions verified.
                        </p>

                        <p class="muted">
                            ${waitingReview.length}
                            revision item(s) awaiting your review.
                        </p>

                        ${button(
                            "Review Revisions",
                            "navigate",
                            "feedback",
                            "secondary"
                        )}
                    </div>

                </div>
            `
        );

    } else {
        projectContent = card(
            "Assigned Capstone Groups",
            empty(
                "Accept a student adviser request to begin managing a capstone project."
            )
        );
    }

    const nextActions = card(
        "Action Required",
        `
            <div class="record">
                <strong>
                    ${incoming.length} pending adviser request(s)
                </strong>

                <div class="action-row">
                    ${button(
                        "Review Requests",
                        "navigate",
                        "requests"
                    )}
                </div>
            </div>

            ${project ? `
                <div class="record">
                    <strong>
                        ${pendingMeetings.length} meeting request(s)
                    </strong>

                    <p class="muted">
                        Selected capstone group
                    </p>

                    ${button(
                        "Review Meetings",
                        "navigate",
                        "meetings",
                        "secondary"
                    )}
                </div>

                <div class="record">
                    <strong>
                        ${waitingReview.length} revision(s) to verify
                    </strong>

                    <p class="muted">
                        Selected capstone group
                    </p>

                    ${button(
                        "Review Submissions",
                        "navigate",
                        "feedback",
                        "secondary"
                    )}
                </div>
            ` : ""}
        `
    );

    return `
        ${heading(
            "Welcome, " + (user.full_name || "Adviser") + "!",
            "Manage your capstone groups, consultations, and project reviews."
        )}

        <div class="stats">
            ${statCard(
                "Assigned Groups",
                projects.length,
                "Your capstone projects",
                "users",
                "lavender"
            )}

            ${statCard(
                "Pending Requests",
                incoming.length,
                "Awaiting your response",
                "inbox",
                "blue"
            )}

            ${statCard(
                "Revisions to Review",
                project ? waitingReview.length : "—",
                "Selected capstone group",
                "checklist",
                "green"
            )}
        </div>

        <div class="overview-layout">
            <div class="overview-column">
                ${projectContent}
            </div>

            <div class="overview-column">
                ${nextActions}
            </div>
        </div>
    `;
}

/* =========================================
   ADVISER REQUEST AND E-SIGNATURE
   ========================================= */

function requests() {
    return `
        <iframe
            id="adviser-forms-frame"
            title="Adviser Request Forms"
            style="
                display: block;
                width: 100%;
                height: 680px;
                min-height: 450px;
                border: none;
                background: transparent;
            ">
        </iframe>
    `;
}

function mountAdviserFormsFrame() {
    const frame = $("adviser-forms-frame");

    if (!frame) return;

    let resizeObserver = null;
    let loadedDocument = null;
    let disposed = false;

    function syncTheme() {
        if (!loadedDocument || disposed) return;

        loadedDocument.documentElement.dataset.theme =
            document.documentElement.dataset.theme ||
            "light";
    }

    const themeObserver =
        new MutationObserver(syncTheme);

    themeObserver.observe(
        document.documentElement,
        {
            attributes: true,
            attributeFilter: ["data-theme"]
        }
    );

    function onLoad() {
        if (disposed || !frame.isConnected) return;

        resizeObserver?.disconnect();

        try {
            const doc = frame.contentDocument;

            if (!doc) return;

            loadedDocument = doc;

            const main = doc.querySelector(".af-main");

            if (!main) {
                frame.style.height = "680px";
                return;
            }

            doc.documentElement.classList.add(
                "af-embedded"
            );

            const signing = Boolean(
                doc.querySelector(".af-sign-grid")
            );

            doc.documentElement.classList.toggle(
                "af-signing",
                signing
            );

            const header =
                doc.querySelector(".af-header");

            if (header) {
                header.hidden = !signing;

                if (signing) {
                    const brand =
                        header.querySelector(".af-brand");

                    if (brand) {
                        brand.hidden = true;
                    }
                }
            }

            Object.assign(doc.body.style, {
                display: "block",
                margin: "0",
                padding: "0",
                minHeight: "0",
                height: "auto",
                background: "transparent",
                overflow: "visible"
            });

            Object.assign(main.style, {
                width: "100%",
                maxWidth: "none",
                margin: "0",
                padding: "0",
                boxSizing: "border-box"
            });

            syncTheme();

            function resizeFrame() {
                if (disposed || !frame.isConnected) return;

                const header =
                    doc.querySelector(".af-header");

                const headerHeight =
                    header?.getBoundingClientRect().height || 0;

                const mainHeight =
                    main.getBoundingClientRect().height;

                frame.style.height =
                    Math.max(
                        450,
                        Math.ceil(mainHeight + headerHeight + 24)
                    ) + "px";
            }

            resizeFrame();

            if (typeof ResizeObserver !== "undefined") {
                resizeObserver =
                    new ResizeObserver(resizeFrame);

                resizeObserver.observe(main);
            }

            if (doc.querySelector(".af-success")) {
                loadProjects().catch(error => {
                    console.error(error);
                });
            }

        } catch (error) {
            console.error(
                "Unable to load the embedded adviser request page.",
                error
            );
        }
    }

    frame.addEventListener("load", onLoad);

    disposeAdviserFormsFrame = () => {
        disposed = true;

        resizeObserver?.disconnect();

        themeObserver.disconnect();

        frame.removeEventListener("load", onLoad);

        loadedDocument = null;
    };

    frame.src = "/adviser-forms";
}

/* =========================================
   ASSIGNED GROUPS AND COMMUNICATION
   ========================================= */

async function groups(project, id) {
    const projectCards = projects.map(item => `
        <section class="card group-card">

            <div class="stat-icon lavender">
                ${icon("users", 21)}
            </div>

            <h2>${esc(item.title)}</h2>

            ${status(item.approval_status)}

            <small>
                Room Code: ${esc(item.room_code)}
            </small>

            ${button(
                Number(item.id) === Number(id)
                    ? "Selected Group"
                    : "Open Group",
                "select-group",
                item.id,
                "secondary"
            )}
        </section>
    `).join("");

    let details = "";

    if (project) {
        const [members, messages] =
            await Promise.all([
                projectApi(id, "members"),
                projectApi(id, "messages")
            ]);

        details = `
            ${card(
                "Members — " + project.title,
                members.map(member => `
                    <div class="record">
                        <div class="record-header">

                            ${person(
                                member.profiles?.full_name || "Student",
                                member.profiles?.email || ""
                            )}

                            <span class="status">
                                ${Number(member.is_leader)
                                    ? "Group Leader"
                                    : "Member"}
                            </span>

                        </div>
                    </div>
                `).join("") ||
                empty("No members found.")
            )}

            ${card(
                "Group Conversation",
                `
                    <p class="muted">
                        Communicate with the selected capstone group.
                        Click Refresh to check for new messages.
                    </p>

                    <div class="chat-window" id="chat-window">

                        ${messages.map(message => `
                            <div class="chat-message
                                ${Number(message.sender_id) === Number(user.id)
                                    ? "mine"
                                    : ""}">

                                <div class="chat-name">
                                    ${esc(message.profiles?.full_name || "User")}
                                </div>

                                <div class="chat-bubble">
                                    ${esc(message.content)}
                                </div>

                                <div class="chat-time">
                                    ${date(message.created_at)}
                                </div>

                            </div>
                        `).join("") ||
                        empty("No messages yet.")}
                    </div>

                    ${form(
                        "send-message",
                        field(
                            "Your Message",
                            '<textarea name="content" required maxlength="5000" placeholder="Write a message..."></textarea>'
                        ),
                        "Send Message"
                    )}
                `
            )}
        `;
    }

    return `
        ${heading(
            "Assigned Groups",
            "View and communicate with your assigned capstone groups."
        )}

        ${projects.length
            ? `<div class="grid">${projectCards}</div>`
            : card(
                "No Assigned Groups",
                empty("Accepted capstone groups will appear here.")
            )
        }

        ${details}
    `;
}

/* =========================================
   SCHEDULED MEETINGS
   ========================================= */

function meetingCard(meeting, allowResponse = false) {
    return `
        <div class="record">

            <div class="record-header">
                <strong>${esc(meeting.title)}</strong>
                ${status(meeting.status)}
            </div>

            <p class="muted">
                ${date(meeting.scheduled_for)}
            </p>

            <div class="readable-text">
                ${esc(meeting.notes || "No agenda provided.")}
            </div>

            ${allowResponse ? `
                <div class="action-row">

                    ${button(
                        "Confirm Meeting",
                        "confirm-meeting",
                        meeting.id,
                        "approve"
                    )}

                    ${button(
                        "Decline",
                        "decline-meeting",
                        meeting.id,
                        "secondary"
                    )}

                </div>
            ` : ""}
        </div>
    `;
}

async function meetings(project, id) {
    const records = await projectApi(id, "meetings");

    const pending = records.filter(
        meeting => meeting.status === "pending"
    );

    const upcoming = records.filter(
        meeting =>
            meeting.status === "confirmed" &&
            parseDate(meeting.scheduled_for) > new Date()
    ).sort(
        (a, b) =>
            parseDate(a.scheduled_for) -
            parseDate(b.scheduled_for)
    );

    const history = records.filter(
        meeting =>
            !pending.includes(meeting) &&
            !upcoming.includes(meeting)
    );

    return `
        ${heading(
            "Meetings",
            "Review consultation requests from the selected capstone group."
        )}

        <div class="grid">

            <div>
                ${card(
                    "Pending Meeting Requests",
                    pending.map(meeting =>
                        meetingCard(
                            meeting,
                            parseDate(meeting.scheduled_for) > new Date()
                        )
                    ).join("") ||
                    empty("No pending consultation requests.")
                )}
            </div>

            <div>
                ${card(
                    "Upcoming Consultations",
                    upcoming.map(meeting =>
                        meetingCard(meeting)
                    ).join("") ||
                    empty("No confirmed upcoming consultations.")
                )}
            </div>

        </div>

        ${card(
            "Meeting History",
            history.map(meeting =>
                meetingCard(meeting)
            ).join("") ||
            empty("No previous consultations.")
        )}
    `;
}

/* =========================================
   INTERACTIVE VOICE SESSIONS
   ========================================= */

function roomUrl(name) {
    let domain = document.querySelector(
        'meta[name="jitsi-domain"]'
    ).content;

    if (!/^[a-z0-9.-]+$/i.test(domain)) {
        domain = "meet.jit.si";
    }

    return "https://" + domain + "/" +
        encodeURIComponent(name) +
        "#config.startWithVideoMuted=true";
}

async function voice(project, id) {
    const sessions = await projectApi(
        id,
        "voice-sessions"
    );

    const active = sessions.find(
        session => session.status === "active"
    );

    return `
        ${heading(
            "Voice Sessions",
            "Conduct online consultations with your selected capstone group."
        )}

        ${card(
            "Consultation Room",
            `
                <div class="stat-icon blue">
                    ${icon("mic", 23)}
                </div>

                <p>${esc(project.title)}</p>

                ${active ? `
                    ${status("active")}

                    <p class="muted">
                        Started: ${date(active.started_at)}
                    </p>

                    <div class="action-row">

                        <a
                            class="button"
                            href="${esc(roomUrl(active.room_name))}"
                            target="_blank"
                            rel="noopener noreferrer">
                            Join Voice Room
                        </a>

                        ${Number(active.started_by) === Number(user.id)
                            ? button(
                                "Mark Session Ended",
                                "end-voice",
                                active.id,
                                "danger"
                            )
                            : ""
                        }

                    </div>

                ` : button(
                    "Prepare Voice Session",
                    "start-voice"
                )}

                <hr class="section-divider">

                <p class="muted">
                    The voice room opens through Jitsi.
                    Enable your microphone and keep your camera disabled.
                    Obtain participant consent before recording.
                </p>
            `
        )}

        ${card(
            "Previous Consultations",
            sessions.filter(
                session => session.status === "ended"
            ).map(session => `
                <div class="record">

                    <div class="record-header">
                        <strong>
                            Consultation #${Number(session.id)}
                        </strong>

                        ${status("ended")}
                    </div>

                    <p>
                        Started: ${date(session.started_at)}
                    </p>

                    <p>
                        Ended: ${date(session.ended_at)}
                    </p>

                    ${button(
                        "View Discussion History",
                        "navigate",
                        "ledger",
                        "secondary"
                    )}

                </div>
            `).join("") ||
            empty("No completed voice sessions yet.")
        )}
    `;
}

/* =========================================
   INTEGRATED DOCUMENT VIEWER
   ========================================= */

function documents(project) {
    return `
        ${heading(
            "Documents",
            "Review the manuscript submitted by your selected capstone group."
        )}

        ${card(
            "Submitted Manuscript",
            `
                <h3>${esc(project.title)}</h3>

                <p class="muted">
                    Review the latest saved manuscript
                    and provide feedback to the students.
                </p>

                ${project.document_content
                    ? `
                        <iframe
                            id="document-frame"
                            class="document-viewer"
                            title="Submitted capstone manuscript"
                            sandbox>
                        </iframe>

                        <div class="action-row">
                            ${button(
                                "Provide Feedback",
                                "navigate",
                                "feedback"
                            )}
                        </div>
                    `
                    : empty(
                        "This group has not uploaded a manuscript yet."
                    )
                }
            `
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
                  content="default-src 'none'; style-src 'unsafe-inline'">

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
                    padding: 7px;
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
   AI DISCUSSION LEDGER
   ========================================= */

async function ledger(project, id) {
    const [records, sessions] =
        await Promise.all([
            projectApi(id, "ledgers"),
            projectApi(id, "voice-sessions")
        ]);

    const ended = sessions.filter(
        session => session.status === "ended"
    );

    return `
        ${heading(
            "Discussion History",
            "Review previous consultations, AI summaries, and assigned tasks."
        )}

        ${card(
            "Process Consultation Recording",
            ended.length
                ? form(
                    "transcribe",

                    field(
                        "Completed Consultation",
                        `
                            <select name="voice_session_id" required>

                                <option value="">
                                    Select consultation
                                </option>

                                ${ended.map(session => `
                                    <option value="${Number(session.id)}">
                                        Consultation #${Number(session.id)}
                                        — ${date(session.started_at)}
                                    </option>
                                `).join("")}

                            </select>
                        `
                    ) +

                    field(
                        "Authorized Audio Recording (20 MB max)",
                        '<input type="file" name="audio" accept=".mp3,.mp4,.m4a,.wav,.webm,.ogg,.flac" required>'
                    ) +

                    consent(
                        "All participants have consented to recording and AI processing."
                    ),

                    "Generate Transcript and Summary"
                )

                : empty("Complete a voice consultation first.")
        )}

        ${card(
            "Summarize Discussion Notes",
            `
                <details>

                    <summary>
                        Generate a summary from notes and group chat
                    </summary>

                    ${form(
                        "generate-ledger",

                        field(
                            "Consultation Notes",
                            '<textarea name="custom_notes" maxlength="20000" placeholder="Enter discussion notes..."></textarea>'
                        ) +

                        consent(
                            "I have permission to send these notes and recent group chat messages to the AI service."
                        ),

                        "Generate Summary"
                    )}

                </details>
            `
        )}

        ${card(
            "AI Discussion Ledger",
            `
                <p class="muted">
                    Review AI-generated records against the original
                    consultation. Summaries may contain inaccuracies.
                </p>

                ${records.map(record => `
                    <div class="record">

                        <div class="record-header">

                            <h3>
                                Discussion #${Number(record.id)}
                            </h3>

                            <span class="status">
                                AI-generated
                            </span>

                        </div>

                        <p class="muted">
                            ${date(record.created_at)}
                            · ${esc(record.detected_language)}
                        </p>

                        <p class="muted">
                            Source: ${esc(record.source)}
                        </p>

                        <div class="analysis-block">
                            <h3>Discussion Summary</h3>
                            <div class="readable-text">
                                ${esc(record.summary)}
                            </div>
                        </div>

                        <div class="analysis-block">
                            <h3>Important Decisions</h3>
                            <div class="readable-text">
                                ${esc(record.decisions)}
                            </div>
                        </div>

                        <div class="analysis-block">
                            <h3>Action Items</h3>
                            <div class="readable-text">
                                ${esc(record.action_items)}
                            </div>
                        </div>

                        ${record.transcript ? `
                            <details>
                                <summary>
                                    View Full Transcript
                                </summary>

                                <div class="readable-text">
                                    ${esc(record.transcript)}
                                </div>
                            </details>
                        ` : ""}

                    </div>
                `).join("") ||
                empty("No discussion records yet.")}
            `
        )}
    `;
}

/* =========================================
   AI ANALYSIS DISPLAY
   ========================================= */

function readableAnalysis(value) {
    if (Array.isArray(value)) {
        return value.length
            ? `
                <ul>
                    ${value.map(item => `
                        <li>${readableAnalysis(item)}</li>
                    `).join("")}
                </ul>
            `
            : "<p>No items identified.</p>";
    }

    if (value && typeof value === "object") {
        return Object.entries(value).map(([key, item]) => `
            <div class="analysis-block">

                <h3>
                    ${esc(
                        key.replaceAll("_", " ")
                            .replace(/^./, c => c.toUpperCase())
                    )}
                </h3>

                ${readableAnalysis(item)}

            </div>
        `).join("");
    }

    return `
        <div class="readable-text">
            ${esc(value)}
        </div>
    `;
}

function analysisView(value) {
    try {
        return readableAnalysis(
            typeof value === "string"
                ? JSON.parse(value)
                : value
        );

    } catch (error) {
        return `
            <div class="readable-text">
                ${esc(value)}
            </div>
        `;
    }
}

/* =========================================
   FEEDBACK AND REVISION MANAGEMENT
   ========================================= */

async function feedback(project, id) {
    const [comments, revisions, analyses] =
        await Promise.all([
            projectApi(id, "feedback"),
            projectApi(id, "approvals"),
            projectApi(id, "analyses")
        ]);

    const verified = revisions.filter(
        item => Number(item.adviser_verified) === 1
    ).length;

    const progress = revisions.length
        ? Math.round(verified / revisions.length * 100)
        : 0;

    const allVerified =
        revisions.length > 0 &&
        revisions.every(
            item =>
                Number(item.adviser_verified) === 1
        );

    return `
        ${heading(
            "Feedback & Revisions",
            "Guide students through their revisions and verify project readiness."
        )}

        ${card(
            "Capstone Approval Status",
            `
                ${status(project.approval_status)}

                <div class="progress-layout">

                    <div
                        class="progress-ring"
                        style="--percentage:${progress}%"
                        role="img"
                        aria-label="${verified} of ${revisions.length} revisions verified">

                        <div class="progress-ring-content">
                            <strong>
                                ${revisions.length ? progress + "%" : "—"}
                            </strong>

                            <small>Verified</small>
                        </div>

                    </div>

                    <div class="progress-details">

                        <p>
                            ${verified} of ${revisions.length}
                            revision items verified.
                        </p>

                        <p class="muted">
                            All revision items must be verified
                            before clearing the project for defense.
                        </p>

                        ${project.approval_status === "approved_for_defense"

                            ? button(
                                "Return to In Progress",
                                "reopen-project",
                                "",
                                "secondary"
                            )

                            : allVerified

                                ? button(
                                    "Clear for Defense",
                                    "approve-defense",
                                    "",
                                    "approve"
                                )

                                : `
                                    <button
                                        class="button"
                                        type="button"
                                        disabled>
                                        Clear for Defense
                                    </button>
                                `
                        }

                    </div>

                </div>

                <p class="muted">
                    Adviser clearance is not the same as final panel approval.
                </p>
            `
        )}

        <div class="grid">

            <div>
                ${card(
                    "Provide Project Feedback",
                    form(
                        "submit-feedback",

                        field(
                            "Comments and Recommendations",
                            '<textarea name="comment" required maxlength="10000" placeholder="Write your feedback for the capstone group..."></textarea>'
                        ),

                        "Submit Feedback"
                    )
                )}
            </div>

            <div>
                ${card(
                    "Assign Panel Member",
                    `
                        <p class="muted">
                            Enter the email of a registered
                            panel member account.
                        </p>

                        ${form(
                            "assign-panel",

                            field(
                                "Panel Member Email",
                                '<input type="email" name="email" required placeholder="panel@example.com">'
                            ),

                            "Assign Panel Member"
                        )}
                    `
                )}
            </div>

        </div>

        ${card(
            "Evaluator Comments",
            comments.map(comment => `
                <div class="record">

                    <div class="record-header">

                        ${person(
                            comment.author || "Evaluator",
                            comment.role || ""
                        )}

                        <span class="status">
                            Comment #${Number(comment.id)}
                        </span>

                    </div>

                    <p class="muted">
                        ${date(comment.created_at)}
                    </p>

                    <div class="readable-text">
                        ${esc(comment.comment)}
                    </div>

                </div>
            `).join("") ||
            empty("No evaluator feedback submitted yet.")
        )}

        ${card(
            "LLM-Assisted Feedback Analysis",
            `
                <p class="muted">
                    Identify similar recommendations and possible
                    conflicting comments from advisers and panel members.

                    AI suggestions require evaluator review.
                </p>

                ${comments.length
                    ? form(
                        "analyze-feedback",

                        consent(
                            "I have authorization to send evaluator comments to the AI service."
                        ),

                        "Analyze Combined Feedback"
                    )
                    : empty("Evaluator comments are required first.")
                }

                ${analyses.map((analysis, index) => `
                    <details ${index === 0 ? "open" : ""}>

                        <summary>
                            Analysis #${Number(analysis.id)}
                            — ${date(analysis.created_at)}
                        </summary>

                        ${analysisView(analysis.analysis)}

                    </details>
                `).join("")}
            `
        )}

        ${card(
            "Add Revision Requirement",
            form(
                "add-checklist",

                field(
                    "Revision Title",
                    '<input name="milestone_title" required maxlength="255" placeholder="Revise Chapter 1 objectives">'
                ) +

                field(
                    "Instructions / Remarks",
                    '<textarea name="remarks" maxlength="10000" placeholder="Describe the required changes..."></textarea>'
                ) +

                field(
                    "Revision Round",
                    '<input type="number" name="revision_round" min="1" value="1" required>'
                ),

                "Add Revision"
            )
        )}

        ${card(
            "Revision Checklist",
            revisions.map(item => `
                <div class="record">

                    <div class="record-header">

                        <strong>
                            ${esc(item.milestone_title)}
                        </strong>

                        ${Number(item.adviser_verified)

                            ? status("approved")

                            : Number(item.student_completed)

                                ? '<span class="status pending">Awaiting verification</span>'

                                : status(item.status)
                        }

                    </div>

                    <p class="readable-text">
                        ${esc(item.remarks)}
                    </p>

                    <p class="muted">
                        Revision Round:
                        ${Number(item.revision_round)}
                    </p>

                    <div class="revision-actions">

                        ${Number(item.adviser_verified)

                            ? `
                                <span class="status good">
                                    Verified by adviser
                                </span>
                            `

                            : Number(item.student_completed)

                                ? `
                                    ${button(
                                        "Verify Revision",
                                        "verify-revision",
                                        item.id,
                                        "approve"
                                    )}

                                    ${button(
                                        "Needs Further Revision",
                                        "return-revision",
                                        item.id,
                                        "revise"
                                    )}
                                `

                                : `
                                    <span class="muted">
                                        Waiting for student completion.
                                    </span>
                                `
                        }

                        ${button(
                            "Remove",
                            "delete-revision",
                            item.id,
                            "danger"
                        )}

                    </div>

                </div>
            `).join("") ||
            empty("No revision requirements assigned.")
        )}
    `;
}

/* =========================================
   PAGE NAVIGATION
   ========================================= */

const renderers = {
    overview,
    requests,
    groups,
    meetings,
    voice,
    documents,
    ledger,
    feedback
};

async function renderPage() {

    if (disposeAdviserFormsFrame) {
        disposeAdviserFormsFrame();
        disposeAdviserFormsFrame = null;
    }

    const version = ++renderVersion;
    const selected = projectId;
    const currentPage = page;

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
            btn.removeAttribute(
                "aria-current"
            );
        }
    });

    $("content").innerHTML = loading();

    try {
        let project = null;

        if (selected && currentPage !== "requests") {
            project = await projectApi(
                selected,
                "project-state"
            );
        }

        const independentPages = [
            "overview",
            "requests",
            "groups"
        ];

        let html;

        if (!project &&
            !independentPages.includes(currentPage)) {

            html = card(
                "Select a Capstone Group",

                empty(
                    "Accept an adviser request or select an assigned group to access this feature."
                ) +

                `
                    <div class="action-row">
                        ${button(
                            "View Adviser Requests",
                            "navigate",
                            "requests"
                        )}
                    </div>
                `
            );

        } else {

            html = await renderers[currentPage](
                project,
                selected
            );
        }

        if (version !== renderVersion) return;

        $("content").innerHTML = html;

        /* Integrated PDF request and signing module */

        if (currentPage === "requests") {
            mountAdviserFormsFrame();
        }

        /* Existing document viewer */

        if (currentPage === "documents") {
            showDocument(
                project?.document_content
            );
        }

        /* Existing group conversation */

        const chat = $("chat-window");

        if (chat) {
            chat.scrollTop = chat.scrollHeight;
        }

    } catch (error) {

        if (version !== renderVersion) return;

        console.error(error);

        $("content").innerHTML = card(
            "Unable to Load Page",

            `<p>${esc(error.message)}</p>` +

            button(
                "Try Again",
                "refresh"
            )
        );
    }
}

/* =========================================
   SIDEBAR NAVIGATION
   ========================================= */

function navigate(next) {
    if (!Object.prototype.hasOwnProperty.call(
        renderers,
        next
    )) return;

    clearNotice();

    page = next;

    closeMenu();

    if (user) {
        renderPage();
    }

    window.scrollTo(0, 0);
}

$("navigation").addEventListener(
    "click",
    event => {

        const btn = event.target.closest(
            "[data-page]"
        );

        if (btn) {
            navigate(btn.dataset.page);
        }
    }
);

$("project-select").addEventListener(
    "change",
    event => {

        projectId =
            Number(event.target.value) || null;

        clearNotice();

        if (user) {
            renderPage();
        }
    }
);

/* =========================================
   FORM SUBMISSIONS
   ========================================= */

$("content").addEventListener(
    "submit",
    async event => {

        const element = event.target.closest(
            "form[data-form]"
        );

        if (!element) return;

        event.preventDefault();

        if (saving) return;

        const action = element.dataset.form;

        const id = projectId;

        const formData = new FormData(element);

        const data = Object.fromEntries(
            formData.entries()
        );

        const submit = element.querySelector(
            'button[type="submit"]'
        );

        const original = submit.textContent;

        saving = true;

        submit.disabled = true;

        submit.textContent = "Processing...";

        clearNotice();

        try {

            switch (action) {

                /* GROUP COMMUNICATION */

                case "send-message":

                    await projectApi(id, action, {
                        content: data.content.trim()
                    });

                    break;

                /* ADVISER COMMENTS */

                case "submit-feedback":

                    await projectApi(id, action, {
                        comment: data.comment.trim()
                    });

                    break;

                /* ASSIGN PANEL MEMBER */

                case "assign-panel":

                    await projectApi(id, action, {
                        email: data.email.trim()
                    });

                    break;

                /* ADD REVISION */

                case "add-checklist":

                    await projectApi(id, action, {
                        milestone_title:
                            data.milestone_title.trim(),

                        remarks:
                            data.remarks.trim(),

                        revision_round:
                            Number(data.revision_round)
                    });

                    break;

                /* AI TRANSCRIPTION */

                case "transcribe": {

                    const audio =
                        formData.get("audio");

                    if (!audio?.size ||
                        audio.size > 20 * 1024 * 1024) {

                        throw new Error(
                            "Select an audio file up to 20 MB."
                        );
                    }

                    await projectApi(
                        id,
                        action,
                        formData
                    );

                    break;
                }

                /* AI DISCUSSION SUMMARY */

                case "generate-ledger":

                    await projectApi(id, action, {
                        custom_notes:
                            data.custom_notes || "",

                        consent:
                            data.consent === "1"
                    });

                    break;

                /* AI FEEDBACK ANALYSIS */

                case "analyze-feedback":

                    await projectApi(id, action, {
                        consent:
                            data.consent === "1"
                    });

                    break;

                default:

                    throw new Error(
                        "Unknown form action."
                    );
            }

            await renderPage();

            notice(
                "Successfully saved.",
                "success"
            );

        } catch (error) {

            console.error(error);

            notice(
                error.message,
                "error"
            );

        } finally {

            saving = false;

            submit.disabled = false;

            submit.textContent = original;
        }
    }
);

/* =========================================
   BUTTON ACTIONS
   ========================================= */

$("content").addEventListener(
    "click",
    async event => {

        const btn = event.target.closest(
            "[data-action]"
        );

        if (!btn) return;

        const action = btn.dataset.action;

        const target = btn.dataset.id;

        const id = projectId;

        /* NAVIGATION */

        if (action === "navigate") {
            navigate(target);
            return;
        }

        /* SELECT CAPSTONE GROUP */

        if (action === "select-group") {

            projectId = Number(target);

            $("project-select").value =
                projectId;

            navigate("groups");

            return;
        }

        /* REFRESH */

        if (action === "refresh") {

            if (user) {
                renderPage();
            } else {
                initialize();
            }

            return;
        }

        /* ADVISER REQUESTS */

        if (
            action === "accept-request" ||
            action === "decline-request"
        ) {
            navigate("requests");
            return;
        }

        if (saving) return;

        saving = true;

        btn.disabled = true;

        clearNotice();

        try {

            switch (action) {

                /* CONFIRM OR DECLINE MEETING */

                case "confirm-meeting":
                case "decline-meeting": {

                    const confirming =
                        action === "confirm-meeting";

                    if (!confirm(

                        confirming

                            ? "Confirm this consultation schedule?"

                            : "Decline this consultation request?"

                    )) return;

                    await projectApi(
                        id,
                        "meeting-response",
                        {
                            id: Number(target),

                            status: confirming
                                ? "confirmed"
                                : "declined"
                        }
                    );

                    break;
                }

                /* START VOICE SESSION */

                case "start-voice":

                    await projectApi(
                        id,
                        "start-voice"
                    );

                    break;

                /* END VOICE SESSION */

                case "end-voice":

                    if (!confirm(
                        "Mark this session as ended? Close the Jitsi call separately."
                    )) return;

                    await projectApi(
                        id,
                        "end-voice",
                        {
                            id: Number(target)
                        }
                    );

                    break;

                /* VERIFY REVISION */

                case "verify-revision":

                    if (!confirm(
                        "Confirm that the student's revision has been reviewed and verified?"
                    )) return;

                    await projectApi(
                        id,
                        "verify-checklist",
                        {
                            id: Number(target),

                            adviser_verified: true,

                            status: "approved"
                        }
                    );

                    break;

                /* RETURN FOR FURTHER REVISION */

                case "return-revision":

                    if (!confirm(
                        "Return this requirement to the students for further revision?"
                    )) return;

                    await projectApi(
                        id,
                        "verify-checklist",
                        {
                            id: Number(target),

                            adviser_verified: false,

                            status: "needs_revision"
                        }
                    );

                    break;

                /* REMOVE REVISION */

                case "delete-revision":

                    if (!confirm(
                        "Permanently remove this revision requirement?"
                    )) return;

                    await projectApi(
                        id,
                        "delete-checklist",
                        {
                            id: Number(target)
                        }
                    );

                    break;

                /* CLEAR PROJECT FOR DEFENSE */

                case "approve-defense":

                    if (!confirm(
                        "Confirm that this project is cleared by its adviser for defense?"
                    )) return;

                    await projectApi(
                        id,
                        "defense-status",
                        {
                            approval_status:
                                "approved_for_defense"
                        }
                    );

                    break;

                /* RETURN PROJECT TO IN PROGRESS */

                case "reopen-project":

                    if (!confirm(
                        "Return this project to In Progress status?"
                    )) return;

                    await projectApi(
                        id,
                        "defense-status",
                        {
                            approval_status:
                                "in_progress"
                        }
                    );

                    break;

                default:

                    return;
            }

            await renderPage();

            notice(
                "Successfully updated.",
                "success"
            );

        } catch (error) {

            console.error(error);

            notice(
                error.message,
                "error"
            );

        } finally {

            saving = false;

            btn.disabled = false;
        }
    }
);

/* =========================================
   REFRESH BUTTON
   ========================================= */

$("refresh-button").addEventListener(
    "click",
    async () => {

        clearNotice();

        try {

            if (!user) {
                await initialize();
                return;
            }

            await loadProjects();

            await renderPage();

        } catch (error) {

            notice(
                error.message,
                "error"
            );
        }
    }
);

/* =========================================
   LOGOUT
   ========================================= */

$("logout-button").addEventListener(
    "click",
    async () => {

        if (saving) {
            notice(
                "An operation is still in progress."
            );

            return;
        }

        if (!confirm(
            "Sign out of ReCall?"
        )) return;

        try {

            await request(
                "/recall/logout"
            );

            window.location.href = "/";

        } catch (error) {

            notice(
                error.message,
                "error"
            );
        }
    }
);

/* =========================================
   INITIALIZE ADVISER WORKSPACE
   ========================================= */

async function initialize() {

    $("content").innerHTML = loading();

    try {

        const session =
            await api("session");

        user = session?.user;

        if (!user || user.role !== "adviser") {

            user = null;

            throw new Error(
                "This workspace requires a faculty adviser account."
            );
        }

        $("user-name").textContent =
            user.full_name ||
            "Faculty Adviser";

        $("avatar").textContent =
            initials(user.full_name);

        await loadProjects();

        await renderPage();

    } catch (error) {

        console.error(error);

        $("content").innerHTML = card(

            "Unable to Open Workspace",

            `<p>${esc(error.message)}</p>

             <p class="muted">
                Refresh the page or sign in again.
             </p>` +

            button(
                "Try Again",
                "refresh"
            )
        );
    }
}

/* =========================================
   START APPLICATION
   ========================================= */

initialize();

/* =========================================
   END OF ADVISER WORKSPACE
   ========================================= */
