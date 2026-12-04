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

const pageNames = {
    overview: "Overview",
    group: "My Group",
    adviser: "My Adviser",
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

    users:
        '<circle cx="9" cy="7" r="4"/>' +
        '<path d="M2 21v-2a7 7 0 0 1 14 0v2"/>' +
        '<path d="M17 4a4 4 0 0 1 0 8M18 15a5 5 0 0 1 4 5"/>',

    adviser:
        '<path d="m2 9 10-5 10 5-10 5z"/>' +
        '<path d="M6 11v6c4 3 8 3 12 0v-6M22 9v7"/>',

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
        '<path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',

    arrow:
        '<path d="M5 12h14m-6-6 6 6-6 6"/>',

    check:
        '<path d="m5 12 4 4L19 6"/>'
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
        element.innerHTML = icon(element.dataset.icon);
    });

/* =========================================
   COMMON HELPER FUNCTIONS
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

function initials(name) {
    return String(name || "User")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(part => part.charAt(0).toUpperCase())
        .join("");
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
        accomplished_by_student: "Awaiting verification",
        needs_revision: "Needs revision",
        accepted: "Accepted",
        confirmed: "Confirmed",
        pending: "Pending",
        approved: "Verified",
        active: "Active",
        declined: "Declined",
        ended: "Completed"
    };

    const color = good.includes(text)
        ? "good"
        : bad.includes(text)
            ? "bad"
            : text === "ended"
                ? ""
                : "pending";

    return `<span class="status ${color}">
        ${esc(labels[text] || text.replaceAll("_", " "))}
    </span>`;
}

function empty(message) {
    return `<div class="empty">${esc(message)}</div>`;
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

function button(text, action, id = "", style = "") {
    return `<button type="button"
        class="button ${esc(style)}"
        data-action="${esc(action)}"
        data-id="${esc(id)}">
        ${esc(text)}
    </button>`;
}

function field(label, input) {
    return `<div class="field">
        <label>
            <span class="field-label">
                ${esc(label)}
            </span>
            ${input}
        </label>
    </div>`;
}

function form(action, contents, text) {
    return `<form data-form="${esc(action)}">
        ${contents}
        <button type="submit" class="button">
            ${esc(text)}
        </button>
    </form>`;
}

function consent(text) {
    return `<label class="consent">

        <input type="checkbox"
               name="consent"
               value="1"
               required>

        <span>${esc(text)}</span>

    </label>`;
}

function person(name, email = "") {
    return `<div class="person">

        <div class="person-avatar">
            ${esc(initials(name))}
        </div>

        <div>
            <strong>${esc(name)}</strong>
            <small>${esc(email)}</small>
        </div>

    </div>`;
}

function notice(text, type = "") {
    $("notice").textContent = text;
    $("notice").className = "notice " + type;
    $("notice").hidden = false;
}

function clearNotice() {
    $("notice").hidden = true;
}

function loading() {
    return `<div class="card loading-card">
        <div class="spinner"></div>
        <p>Loading workspace...</p>
    </div>`;
}

/* =========================================
   DARK MODE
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
   MOBILE NAVIGATION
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
                "Your session has expired. Refresh the page and try again."
            );
        }

        if (!response.ok) {

            const message = result?.errors
                ? Object.values(result.errors)
                    .flat().join(" ")

                : result?.message ||
                    "Server error (HTTP " +
                    response.status + ").";

            throw new Error(message);
        }

        return result;

    } catch (error) {

        if (error.name === "AbortError") {
            throw new Error(
                "The request took too long. Refresh to check whether it was saved."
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
            "Select a capstone project first."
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
   PROJECT MANAGEMENT
   ========================================= */

async function loadProjects(preferred = projectId) {

    const memberships = await api("memberships");

    projects = (memberships || [])
        .map(member => member.projects)
        .filter(Boolean);

    const selected = projects.find(
        item => Number(item.id) === Number(preferred)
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

    $("project-select").value = projectId || "";
}

function createProject() {

    return card(

        "Create Capstone Project",

        `<p class="muted">
            Create a workspace for your research group.
        </p>` +

        form(

            "create-project",

            field(
                "Capstone Project Title",

                `<input name="title"
                        required
                        maxlength="255"
                        placeholder="Enter your research title">`
            ),

            "Create Project"
        )
    );
}

/* =========================================
   MODULE 1 - OVERVIEW DASHBOARD
   ========================================= */

function statCard(label, number, description, symbol, color) {

    return `<section class="card stat-card">

        <div class="stat-icon ${color}">
            ${icon(symbol, 20)}
        </div>

        <div class="stat-label">
            ${esc(label)}
        </div>

        <div class="stat-number">
            ${esc(number)}
        </div>

        <small>${esc(description)}</small>

    </section>`;
}

function meetingCard(meeting) {

    const parsed = parseDate(meeting.scheduled_for);

    const valid = !isNaN(parsed.getTime());

    const day = valid
        ? parsed.toLocaleString("en-PH", {
            day: "numeric",
            timeZone: "Asia/Manila"
        })
        : "—";

    const month = valid
        ? parsed.toLocaleString("en-PH", {
            month: "short",
            timeZone: "Asia/Manila"
        })
        : "";

    return `<div class="meeting-item">

        <div class="meeting-date">
            <strong>${esc(day)}</strong>
            <small>${esc(month)}</small>
        </div>

        <div class="meeting-info">

            <strong>${esc(meeting.title)}</strong>

            <p>${date(meeting.scheduled_for)}</p>

            ${status(meeting.status)}

            ${meeting.notes
                ? `<p class="readable-text">
                    ${esc(meeting.notes)}
                   </p>`
                : ""}

        </div>

    </div>`;
}

async function overview(p, id) {

    const firstName =
        user?.full_name?.split(" ")[0] ||
        "Student";

    const welcome = `
        <div class="banner">

            <div class="eyebrow">
                Student Workspace
            </div>

            <h1>Welcome, ${esc(firstName)}!</h1>

            <p>
                Here's what's happening with your capstone project.
            </p>

        </div>
    `;

    if (!p) {

        return welcome +

            card(
                "Start Your Capstone Journey",

                `<p class="muted">
                    Create your capstone workspace,
                    add your group members, and
                    request a faculty adviser.
                </p>`
            ) +

            createProject();
    }

    const [
        members,
        meetings,
        approvals,
        pending
    ] = await Promise.all([

        projectApi(id, "members"),

        projectApi(id, "meetings"),

        projectApi(id, "approvals"),

        projectApi(id, "pending-request")
    ]);

    const upcoming = meetings
        .filter(m =>
            m.status === "confirmed" &&
            parseDate(m.scheduled_for) > new Date()
        )
        .sort((a, b) =>
            parseDate(a.scheduled_for) -
            parseDate(b.scheduled_for)
        );

    const total = approvals.length;

    const verified = approvals.filter(
        item => Number(item.adviser_verified) === 1
    ).length;

    const remaining = total - verified;

    const progress = total
        ? Math.round(verified / total * 100)
        : 0;

    /* SMART NEXT STEP */

    let next;

    if (!p.adviser_id && pending?.id) {

        next = {
            title: "Awaiting adviser confirmation",
            description: "Your request has been submitted. Check its status for updates.",
            page: "adviser",
            button: "View Request"
        };

    } else if (!p.adviser_id) {

        next = {
            title: "Find your faculty adviser",

            description:
                Number(p.leader_id) === Number(user.id)
                    ? "Select a faculty adviser and submit your request."
                    : "Coordinate with your group leader to request an adviser.",

            page: "adviser",
            button: "View Advisers"
        };

    } else if (remaining > 0) {

        next = {
            title: "Review your revisions",
            description: `${remaining} revision item(s) are awaiting completion or adviser verification.`,
            page: "feedback",
            button: "View Revisions"
        };

    } else if (
        p.approval_status === "approved_for_defense"
    ) {

        next = {
            title: "Cleared for defense",
            description: "Your adviser has cleared your project for defense.",
            page: "feedback",
            button: "View Status"
        };

    } else if (upcoming.length) {

        next = {
            title: "Prepare for your consultation",
            description: "Review your manuscript and prepare your discussion topics.",
            page: "meetings",
            button: "View Meetings"
        };

    } else if (!p.document_content) {

        next = {
            title: "Upload your manuscript",
            description: "Share your latest manuscript with your assigned adviser.",
            page: "documents",
            button: "Upload Document"
        };

    } else {

        next = {
            title: "Continue your capstone progress",
            description: "Coordinate your next consultation with your adviser.",
            page: "meetings",
            button: "Schedule Meeting"
        };
    }

    const shortcuts = [

        ["group", "users", "My Group", "Manage members"],

        ["documents", "document", "Documents", "Review manuscript"],

        ["voice", "mic", "Voice Sessions", "Join consultations"],

        ["ledger", "book", "Discussion History", "Review summaries"]

    ];

    return `

        ${welcome}

        <div class="stats">

            ${statCard(
                "Group Members",
                members.length,
                "Members in your project",
                "users",
                "lavender"
            )}

            ${statCard(
                "Upcoming Meetings",
                upcoming.length,
                "Confirmed consultations",
                "calendar",
                "blue"
            )}

            ${statCard(
                "Verified Revisions",
                verified + "/" + total,
                "Verified by your adviser",
                "checklist",
                "green"
            )}

        </div>

        <div class="overview-layout">

            <div class="overview-column">

                <section class="card">

                    <div class="section-heading">

                        <div class="eyebrow">
                            Active Capstone Project
                        </div>

                        ${status(p.approval_status)}

                    </div>

                    <h2 class="project-title">
                        ${esc(p.title)}
                    </h2>

                    <p class="muted">
                        Room Code: ${esc(p.room_code)}
                    </p>

                    <hr class="section-divider">

                    <h2>Revision Progress</h2>

                    <div class="progress-layout">

                        <div class="progress-ring"
                             style="--percentage:${progress}%"
                             role="img"
                             aria-label="${verified} of ${total} revisions verified">

                            <div class="progress-ring-content">

                                <strong>
                                    ${total ? progress + "%" : "—"}
                                </strong>

                                <small>
                                    ${total ? "Verified" : "No revisions"}
                                </small>

                            </div>

                        </div>

                        <div class="progress-details">

                            <p class="muted">
                                ${total
                                    ? "Track your revision progress."
                                    : "Your adviser has not assigned revisions yet."}
                            </p>

                            <div class="legend">

                                <span class="legend-dot verified"></span>

                                Verified

                                <strong>${verified}</strong>

                            </div>

                            <div class="legend">

                                <span class="legend-dot pending"></span>

                                Remaining

                                <strong>${remaining}</strong>

                            </div>

                            ${button(
                                "View Revisions",
                                "navigate",
                                "feedback",
                                "secondary"
                            )}

                        </div>

                    </div>

                </section>

                ${card(
                    "Upcoming Consultations",

                    upcoming.slice(0, 3)
                        .map(meetingCard)
                        .join("") ||

                    empty("No confirmed upcoming consultations.")
                )}

                <div class="action-row">

                    ${button(
                        "View All Meetings",
                        "navigate",
                        "meetings",
                        "secondary"
                    )}

                </div>

            </div>

            <div class="overview-column">

                ${card(
                    "What's Next?",

                    `<div class="next-action">

                        <h3>${esc(next.title)}</h3>

                        <p>${esc(next.description)}</p>

                        ${button(
                            next.button,
                            "navigate",
                            next.page
                        )}

                    </div>`
                )}

                ${card(
                    "Quick Access",

                    `<div class="quick-links">

                        ${shortcuts.map(item => `

                            <button type="button"
                                    class="quick-link"
                                    data-action="navigate"
                                    data-id="${esc(item[0])}">

                                ${icon(item[1], 21)}

                                <strong>
                                    ${esc(item[2])}
                                </strong>

                                <small>
                                    ${esc(item[3])}
                                </small>

                            </button>

                        `).join("")}

                    </div>`
                )}

            </div>

        </div>

        <details class="create-project-disclosure">

            <summary>
                Create another capstone project
            </summary>

            ${createProject()}

        </details>

    `;
}

/* =========================================
   MODULE 2 - MY GROUP
   ========================================= */

async function group(p, id) {

    const [members, messages] =
        await Promise.all([

            projectApi(id, "members"),

            projectApi(id, "messages")
        ]);

    const leader =
        Number(p.leader_id) === Number(user.id);

    return `

        ${heading(
            "My Group",
            "Manage your capstone team and communicate with your members."
        )}

        <div class="grid">

            <div>

                ${card(
                    "Project Members",

                    `<h3>${esc(p.title)}</h3>

                    <p class="muted">
                        Room Code: ${esc(p.room_code)}
                    </p>

                    ${members.map(member => `

                        <div class="record">

                            <div class="record-header">

                                ${person(
                                    member.profiles?.full_name,
                                    member.profiles?.email
                                )}

                                <span class="status ${Number(member.is_leader) ? "good" : ""}">

                                    ${Number(member.is_leader)
                                        ? "Group Leader"
                                        : "Member"}

                                </span>

                            </div>

                        </div>

                    `).join("")}`
                )}

            </div>

            <div>

                ${leader

                    ? card(
                        "Add Group Member",

                        `<p class="muted">
                            Enter the email address of an existing
                            registered student account.
                        </p>` +

                        form(

                            "invite",

                            field(
                                "Student Email",

                                `<input type="email"
                                        name="email"
                                        required
                                        placeholder="student@example.com">`
                            ),

                            "Add Member"
                        )
                    )

                    : card(
                        "Group Membership",

                        `<p class="muted">
                            Your group leader manages the members
                            of this capstone project.
                        </p>`
                    )
                }

            </div>

        </div>

        ${card(
            "Group Conversation",

            `<p class="muted">
                Discuss your capstone project with your group
                and assigned adviser.
                Click Refresh to check for new messages.
            </p>

            <div class="chat-window" id="chat-window">

                ${messages.map(message => `

                    <div class="chat-message
                        ${Number(message.sender_id) === Number(user.id)
                            ? "mine"
                            : ""}">

                        <div class="chat-name">

                            ${esc(message.profiles?.full_name)}

                        </div>

                        <div class="chat-bubble">

                            ${esc(message.content)}

                        </div>

                        <div class="chat-time">

                            ${date(message.created_at)}

                        </div>

                    </div>

                `).join("") || empty("Start your group conversation.")}

            </div>

            ${form(

                "send-message",

                field(
                    "Your Message",

                    `<textarea name="content"
                               required
                               maxlength="5000"
                               placeholder="Write a message..."></textarea>`
                ),

                "Send Message"
            )}`
        )}

    `;
}

/* =========================================
   MODULE 3 - ADVISER REQUEST AND APPROVAL
   ========================================= */

async function adviser(p, id) {

    const [advisers, pending] =
        await Promise.all([

            api("advisers"),

            projectApi(id, "pending-request")
        ]);

    const assigned = advisers.find(
        a => Number(a.id) === Number(p.adviser_id)
    );

    const requested = advisers.find(
        a => Number(a.id) === Number(pending?.adviser_id)
    );

    const leader =
        Number(p.leader_id) === Number(user.id);

    let current;

    if (p.adviser_id) {

        current = `

            ${person(
                assigned?.full_name || "Assigned Faculty Adviser",
                assigned?.email || ""
            )}

            <div class="action-row">

                ${status("accepted")}

                ${button(
                    "Schedule Consultation",
                    "navigate",
                    "meetings"
                )}

            </div>

        `;

    } else if (pending?.id) {

        current = `

            ${person(
                requested?.full_name || "Requested Faculty Adviser",
                requested?.email || ""
            )}

            <div class="action-row">
                ${status("pending")}
            </div>

            <p class="muted">
                Your request is awaiting the professor's response.
            </p>

        `;

    } else {

        current = empty(
            "Your group does not have an assigned adviser yet."
        );
    }

    return `

        ${heading(
            "My Adviser",
            "Request a faculty adviser and monitor your request status."
        )}

        ${card("Adviser Request Status", current)}

        ${card(
            "Faculty Directory",

            `<p class="muted">

                Browse registered faculty advisers.
                Only the group leader may submit an adviser request.

            </p>

            ${advisers.map(a => `

                <div class="record">

                    <div class="record-header">

                        ${person(a.full_name, a.email)}

                        ${Number(a.id) === Number(p.adviser_id)

                            ? status("accepted")

                            : Number(a.id) === Number(pending?.adviser_id)

                                ? status("pending")

                                : leader &&
                                  !p.adviser_id &&
                                  !pending?.id

                                    ? button(
                                        "Request Adviser",
                                        "request-adviser",
                                        a.id
                                    )

                                    : ""
                        }

                    </div>

                </div>

            `).join("") || empty("No faculty advisers are registered.")}`
        )}

    `;
}

/* =========================================
   MODULE 4 - SCHEDULED CAPSTONE MEETINGS
   ========================================= */

async function meetings(p, id) {

    const records = await projectApi(id, "meetings");

    const upcoming = records
        .filter(m =>
            parseDate(m.scheduled_for) > new Date() &&
            m.status !== "declined"
        )
        .sort((a, b) =>
            parseDate(a.scheduled_for) -
            parseDate(b.scheduled_for)
        );

    const history = records
        .filter(m => !upcoming.includes(m))
        .sort((a, b) =>
            parseDate(b.scheduled_for) -
            parseDate(a.scheduled_for)
        );

    return `

        ${heading(
            "Meetings",
            "Organize your consultations and keep track of your meeting schedules."
        )}

        <div class="grid">

            <div>

                ${card(
                    "Upcoming Consultations",

                    upcoming.map(meetingCard).join("") ||

                    empty("No upcoming consultations.")
                )}

            </div>

            <div>

                ${card(
                    "Request a Consultation",

                    p.adviser_id

                        ? form(

                            "create-meeting",

                            field(
                                "Meeting Title",

                                `<input name="title"
                                        required
                                        maxlength="255"
                                        placeholder="Manuscript consultation">`
                            ) +

                            field(
                                "Date and Time",

                                `<input type="datetime-local"
                                        name="scheduled_for"
                                        required>`
                            ) +

                            `<p class="muted">
                                Enter the schedule using your device's local time.
                            </p>` +

                            field(
                                "Meeting Agenda",

                                `<textarea name="notes"
                                           maxlength="10000"
                                           placeholder="What would you like to discuss?"></textarea>`
                            ),

                            "Request Meeting"
                        )

                        : empty(
                            "You need an assigned adviser before scheduling a consultation."
                        )
                )}

            </div>

        </div>

        ${card(
            "Meeting History",

            history.map(meetingCard).join("") ||

            empty("No previous consultations.")
        )}

    `;
}

/* =========================================
   MODULE 5 - INTERACTIVE VOICE SESSIONS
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

async function voice(p, id) {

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
            "Connect with your adviser through online voice consultations."
        )}

        ${card(
            "Consultation Room",

            `<div class="stat-icon blue">
                ${icon("mic", 23)}
            </div>

            <p class="muted">
                Start or join a shared Jitsi consultation room
                with your assigned adviser.
            </p>

            ${!p.adviser_id

                ? empty("Request and confirm an adviser first.")

                : active

                    ? `

                        ${status("active")}

                        <p class="muted">

                            Started:
                            ${date(active.started_at)}

                        </p>

                        <div class="action-row">

                            <a class="button"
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

                    `

                    : button(
                        "Prepare Voice Session",
                        "start-voice"
                    )
            }

            <hr class="section-divider">

            <h3>Before joining</h3>

            <p class="muted">
                Make sure your microphone and internet connection
                are working. Keep your camera disabled and
                obtain everyone's consent before recording.
            </p>`
        )}

        ${card(
            "Previous Consultations",

            sessions.filter(s => s.status === "ended")

                .map(s => `

                    <div class="record">

                        <div class="record-header">

                            <strong>
                                Consultation #${Number(s.id)}
                            </strong>

                            ${status(s.status)}

                        </div>

                        <p class="muted">
                            Started: ${date(s.started_at)}
                        </p>

                        <p class="muted">
                            Ended: ${date(s.ended_at)}
                        </p>

                        ${button(
                            "Process Recording",
                            "navigate",
                            "ledger",
                            "secondary"
                        )}

                    </div>

                `).join("") ||

            empty("No completed voice consultations.")
        )}

    `;
}

/* =========================================
   MODULE 6 - INTEGRATED DOCUMENT VIEWER
   ========================================= */

function documents(p) {

    return `

        ${heading(
            "Documents",
            "Upload your capstone manuscript for adviser review."
        )}

        ${card(
            "Upload Manuscript",

            `<p class="muted">

                Supported formats: DOCX and TXT.
                Maximum input file size: 10 MB.

                A new upload replaces the previously saved
                manuscript content.

            </p>` +

            form(

                "upload-document",

                field(
                    "Select Document",

                    `<input type="file"
                            name="document"
                            accept=".docx,.txt"
                            required>`
                ),

                "Upload Document"
            )
        )}

        ${card(
            "Current Manuscript",

            p.document_content

                ? `<iframe id="document-frame"
                           class="document-viewer"
                           title="Capstone manuscript preview"
                           sandbox>
                   </iframe>`

                : empty("No manuscript uploaded yet.")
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
                    padding: 40px;
                    max-width: 850px;
                    margin: auto;

                    background: white;
                    color: #202020;

                    font-family: "Times New Roman", serif;
                    font-size: 16px;
                    line-height: 1.8;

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

async function loadDocxConverter() {

    if (window.mammoth) return;

    await new Promise((resolve, reject) => {

        const script =
            document.createElement("script");

        script.src =
            "https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js";

        const timeout = setTimeout(() => {

            script.remove();

            reject(new Error(
                "The document converter took too long to load."
            ));

        }, 30000);

        script.onload = () => {

            clearTimeout(timeout);

            if (window.mammoth) {

                resolve();

            } else {

                reject(new Error(
                    "Document converter is unavailable."
                ));
            }
        };

        script.onerror = () => {

            clearTimeout(timeout);

            script.remove();

            reject(new Error(
                "Could not load the document converter. Check your internet connection."
            ));
        };

        document.head.appendChild(script);

    });
}

/* =========================================
   MODULE 7 - AI DISCUSSION LEDGER
   ========================================= */

async function ledger(p, id) {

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
            "Review consultation summaries, important decisions, and assigned tasks."
        )}

        ${card(
            "AI Discussion Ledger",

            `<p>

                Convert an authorized consultation recording
                into a transcript and an AI-generated
                discussion summary.

            </p>

            <p class="muted">

                AI-generated information may contain errors.
                Always review the original discussion before
                relying on its summary.

            </p>`
        )}

        ${card(
            "Process Meeting Recording",

            ended.length

                ? form(

                    "transcribe",

                    field(
                        "Completed Consultation",

                        `<select name="voice_session_id" required>

                            <option value="">
                                Select a consultation
                            </option>

                            ${ended.map(s => `

                                <option value="${Number(s.id)}">

                                    Consultation #${Number(s.id)}
                                    — ${date(s.started_at)}

                                </option>

                            `).join("")}

                        </select>`
                    ) +

                    field(
                        "Authorized Recording (20 MB maximum)",

                        `<input type="file"
                                name="audio"
                                accept=".mp3,.mp4,.m4a,.wav,.webm,.ogg,.flac"
                                required>`
                    ) +

                    consent(
                        "All participants have consented to recording and processing by the AI service."
                    ),

                    "Generate Transcript and Summary"
                )

                : empty(
                    "Complete a voice consultation before uploading a recording."
                )
        )}

        ${card(
            "Discussion Notes",

            `<details>

                <summary>
                    Generate a summary from notes and group chat
                </summary>

                ${form(

                    "generate-ledger",

                    field(
                        "Consultation Notes",

                        `<textarea name="custom_notes"
                                   maxlength="20000"
                                   placeholder="Enter your discussion notes..."></textarea>`
                    ) +

                    consent(
                        "I have permission to send these notes and recent group chat messages to the AI service."
                    ),

                    "Summarize Discussion"
                )}

            </details>`
        )}

        ${card(
            "Previous Discussions",

            records.map(record => `

                <div class="record">

                    <div class="record-header">

                        <h3>

                            ${record.voice_session_id

                                ? "Consultation #" +
                                  Number(record.voice_session_id)

                                : "Discussion #" +
                                  Number(record.id)
                            }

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

                        ${record.source === "authorized_audio"
                            ? "Source: Authorized voice recording"
                            : "Source: Discussion notes and chat"}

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

                            ${esc(
                                record.decisions ||
                                "No decisions recorded."
                            )}

                        </div>

                    </div>

                    <div class="analysis-block">

                        <h3>Action Items</h3>

                        <div class="readable-text">

                            ${esc(
                                record.action_items ||
                                "No action items recorded."
                            )}

                        </div>

                    </div>

                    ${record.transcript

                        ? `<details>

                            <summary>
                                View Full Transcript
                            </summary>

                            <div class="readable-text">

                                ${esc(record.transcript)}

                            </div>

                           </details>`

                        : ""
                    }

                </div>

            `).join("") ||

            empty("No AI discussion records yet.")
        )}

    `;
}

/* =========================================
   MODULE 8 - FEEDBACK AND REVISIONS
   ========================================= */

function readableAnalysis(value) {

    if (Array.isArray(value)) {

        if (!value.length) {
            return "<p>No items identified.</p>";
        }

        return `<ul>

            ${value.map(item => `

                <li>${readableAnalysis(item)}</li>

            `).join("")}

        </ul>`;
    }

    if (value && typeof value === "object") {

        return Object.entries(value)

            .map(([key, item]) => `

                <div class="analysis-block">

                    <h3>

                        ${esc(
                            key.replaceAll("_", " ")
                                .replace(
                                    /^./,
                                    c => c.toUpperCase()
                                )
                        )}

                    </h3>

                    ${readableAnalysis(item)}

                </div>

            `).join("");
    }

    return `<div class="readable-text">
        ${esc(value)}
    </div>`;
}

function analysisView(raw) {

    try {

        return readableAnalysis(
            JSON.parse(raw)
        );

    } catch (error) {

        return `<div class="readable-text">

            ${esc(raw)}

        </div>`;
    }
}

async function feedback(p, id) {

    const [comments, analyses, revisions] =
        await Promise.all([

            projectApi(id, "feedback"),

            projectApi(id, "analyses"),

            projectApi(id, "approvals")
        ]);

    const total = revisions.length;

    const verified = revisions.filter(
        r => Number(r.adviser_verified) === 1
    ).length;

    const progress = total
        ? Math.round(verified / total * 100)
        : 0;

    return `

        ${heading(
            "Feedback & Revisions",
            "Review evaluator recommendations, AI-assisted analysis, and approval status."
        )}

        ${card(
            "Capstone Approval Status",

            `${status(p.approval_status)}

            <div class="progress-layout">

                <div class="progress-ring"
                     style="--percentage:${progress}%"
                     role="img"
                     aria-label="${verified} of ${total} revisions verified">

                    <div class="progress-ring-content">

                        <strong>

                            ${total ? progress + "%" : "—"}

                        </strong>

                        <small>

                            ${total ? "Verified" : "No revisions"}

                        </small>

                    </div>

                </div>

                <div class="progress-details">

                    <h3>Revision Progress</h3>

                    <p>

                        ${verified} of ${total} revision items
                        verified by your adviser.

                    </p>

                    <div class="legend">

                        <span class="legend-dot verified"></span>

                        Verified

                        <strong>${verified}</strong>

                    </div>

                    <div class="legend">

                        <span class="legend-dot pending"></span>

                        Remaining

                        <strong>${total - verified}</strong>

                    </div>

                </div>

            </div>

            <p class="muted">

                Final academic decisions remain with
                authorized advisers and panel members.

            </p>`
        )}

        ${card(
            "Evaluator Comments",

            comments.map(comment => `

                <div class="record">

                    <div class="record-header">

                        ${person(
                            comment.author,
                            comment.role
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

            empty("No comments from your evaluators yet.")
        )}

        ${card(
            "LLM-Assisted Feedback Analysis",

            `<div class="stat-icon lavender">

                ${icon("book", 21)}

            </div>

            <p>

                Analyze combined adviser and panel comments
                to identify similar recommendations,
                possible conflicts, and suggested revisions.

            </p>

            <p class="muted">

                AI recommendations are for guidance only.
                Conflicting instructions must be clarified
                with your evaluators.

            </p>` +

            (comments.length

                ? form(

                    "analyze-feedback",

                    consent(
                        "I have authorization to send evaluator comments to the configured AI service."
                    ),

                    "Analyze Evaluator Feedback"
                )

                : empty(
                    "Evaluator comments are required before generating an analysis."
                )
            ) +

            analyses.map((analysis, index) => `

                <details ${index === 0 ? "open" : ""}>

                    <summary>

                        Analysis #${Number(analysis.id)}
                        — ${date(analysis.created_at)}

                    </summary>

                    ${analysisView(analysis.analysis)}

                </details>

            `).join("")
        )}

        ${card(
            "Revision Checklist",

            revisions.map(revision => `

                <div class="record">

                    <div class="record-header">

                        <strong>

                            ${esc(revision.milestone_title)}

                        </strong>

                        ${status(revision.status)}

                    </div>

                    <p class="readable-text">

                        ${esc(revision.remarks)}

                    </p>

                    <p class="muted">

                        Revision Round:
                        ${Number(revision.revision_round)}

                    </p>

                    <div class="action-row">

                        ${Number(revision.adviser_verified)

                            ? `<span class="status good">

                                Verified by adviser

                               </span>`

                            : Number(revision.student_completed)

                                ? button(
                                    "Undo Completion",
                                    "undo-revision",
                                    revision.id,
                                    "secondary"
                                )

                                : button(
                                    "Mark as Completed",
                                    "complete-revision",
                                    revision.id
                                )
                        }

                    </div>

                </div>

            `).join("") ||

            empty("Your adviser has not assigned revision items yet.")
        )}

    `;
}

/* =========================================
   PAGE NAVIGATION
   ========================================= */

const renderers = {

    overview,

    group,

    adviser,

    meetings,

    voice,

    documents,

    ledger,

    feedback
};
/* =========================================
   INTEGRATED ADVISER REQUEST FORMS
   ========================================= */

function showAdviserFormsInsideDashboard(activePage, title) {

    document.getElementById('page-title').textContent =
        title;

    document.querySelectorAll(
        '#navigation [data-page]'
    ).forEach(btn => {

        const active =
            btn.dataset.page === activePage;

        btn.classList.toggle('active', active);

        if (active) {

            btn.setAttribute('aria-current', 'page');

        } else {

            btn.removeAttribute('aria-current');

        }

    });

    const content = document.getElementById('content');

    const frame = document.createElement('iframe');

    frame.title = 'Adviser Request Forms';

    frame.style.cssText = `
        display: block;
        width: 100%;
        height: 650px;
        border: none;
        background: transparent;
    `;

    frame.addEventListener('load', () => {

        try {

            const doc = frame.contentDocument;

            if (!doc) return;

            const main = doc.querySelector('.af-main');

            if (!main) return;

            doc.documentElement.classList.add(
                'af-embedded'
            );

            if (doc.querySelector('.af-sign-grid')) {

                doc.documentElement.classList.add(
                    'af-signing'
                );

            }

            function syncTheme() {

                doc.documentElement.dataset.theme =
                    document.documentElement.dataset.theme
                    || 'light';

            }

            function resizeFrame() {

                if (!frame.isConnected) return;

                frame.style.height = Math.max(
                    350,
                    Math.ceil(
                        main.getBoundingClientRect().bottom
                        + frame.contentWindow.scrollY
                        + 16
                    )
                ) + 'px';

            }

            syncTheme();

            resizeFrame();

            const resizeObserver =
                new ResizeObserver(resizeFrame);

            resizeObserver.observe(main);

            const themeObserver =
                new MutationObserver(syncTheme);

            themeObserver.observe(
                document.documentElement,
                {
                    attributes: true,
                    attributeFilter: ['data-theme']
                }
            );

            frame.contentWindow.addEventListener(
                'pagehide',
                () => {

                    resizeObserver.disconnect();

                    themeObserver.disconnect();

                },
                { once: true }
            );

            if (doc.querySelector('.af-success')) {

                loadProjects().catch(error => {

                    console.error(error);

                });

            }

        } catch (error) {

            console.error(error);

        }

    });

    frame.src = '/adviser-forms';

    content.replaceChildren(frame);

}

async function renderPage() {

    if (page === 'adviser') {
    ++renderVersion;

    showAdviserFormsInsideDashboard(
        'adviser',
        'Adviser Approval'
    );

    return;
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

            btn.removeAttribute("aria-current");
        }
    });

    $("content").innerHTML = loading();

    try {

        let project = null;

        if (selected) {

            project = await projectApi(

                selected,

                "project-state"
            );
        }

        let html;

        if (!project && currentPage !== "overview") {

            html = card(

                "No Active Capstone Project",

                empty(
                    "Create or select a project to access this feature."
                ) +

                `<div class="action-row">

                    ${button(
                        "Go to Overview",
                        "navigate",
                        "overview"
                    )}

                </div>`
            );

        } else {

            html = await renderers[currentPage](

                project,

                selected
            );
        }

        // Prevent old requests from overriding
        // the newly selected page.

        if (version !== renderVersion) return;

        $("content").innerHTML = html;

        if (currentPage === "documents") {

            showDocument(
                project?.document_content
            );
        }

        const chat = $("chat-window");

        if (chat) {
            chat.scrollTop = chat.scrollHeight;
        }

    } catch (error) {

        if (version !== renderVersion) return;

        console.error(error);

        $("content").innerHTML = card(

            "Unable to Load Page",

            `<p class="readable-text">

                ${esc(error.message)}

            </p>` +

            button(
                "Try Again",
                "refresh"
            )
        );
    }
}

function navigate(next) {

    if (!Object.prototype.hasOwnProperty.call(
        renderers,
        next
    )) return;

    clearNotice();

    page = next;

    closeMenu();

    if (!user) return;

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

    projectId = Number(event.target.value) || null;

    clearNotice();

    if (user) {

        renderPage();
    }
});

/* =========================================
   FORM SUBMISSIONS
   ========================================= */

$("content").addEventListener("submit", async event => {

    const formElement =
        event.target.closest("form[data-form]");

    if (!formElement) return;

    event.preventDefault();

    if (saving) {

        notice(
            "Please finish the current operation first."
        );

        return;
    }

    const action = formElement.dataset.form;

    const id = projectId;

    const formData = new FormData(formElement);

    const data =
        Object.fromEntries(formData.entries());

    const submit = formElement.querySelector(
        'button[type="submit"]'
    );

    const originalText = submit.textContent;

    saving = true;

    submit.disabled = true;

    submit.textContent = "Processing...";

    clearNotice();

    try {

        switch (action) {

            /* CREATE CAPSTONE PROJECT */

            case "create-project": {

                if (!data.title.trim()) {

                    throw new Error(
                        "Enter your capstone project title."
                    );
                }

                const project = await api(

                    "create-project",

                    {
                        title: data.title.trim()
                    }
                );

                await loadProjects(project.id);

                page = "overview";

                break;
            }

            /* ADD GROUP MEMBER */

            case "invite": {

                const student = await api(

                    "find-student",

                    {
                        email: data.email.trim()
                    }
                );

                await projectApi(id, "invite", {

                    user_id: student.id

                });

                break;
            }

            /* GROUP CHAT */

            case "send-message": {

                if (!data.content.trim()) {

                    throw new Error(
                        "Write a message first."
                    );
                }

                await projectApi(id, "send-message", {

                    content: data.content.trim()

                });

                break;
            }

            /* MEETING SCHEDULE */

            case "create-meeting": {

                const scheduled =
                    new Date(data.scheduled_for);

                if (
                    isNaN(scheduled.getTime()) ||
                    scheduled <= new Date()
                ) {

                    throw new Error(
                        "Select a future meeting date and time."
                    );
                }

                await projectApi(id, "create-meeting", {

                    title: data.title.trim(),

                    scheduled_for:
                        scheduled.toISOString(),

                    notes: data.notes.trim()

                });

                break;
            }

            /* DOCUMENT UPLOAD */

            case "upload-document": {

                const file =
                    formData.get("document");

                if (!file?.size) {

                    throw new Error(
                        "Select a manuscript first."
                    );
                }

                if (file.size > 10 * 1024 * 1024) {

                    throw new Error(
                        "Maximum document size is 10 MB."
                    );
                }

                if (!confirm(
                    "Upload this manuscript? It will replace any previously saved manuscript content."
                )) {

                    return;
                }

                let html = "";

                if (
                    file.name.toLowerCase()
                        .endsWith(".docx")
                ) {

                    await loadDocxConverter();

                    const result =
                        await window.mammoth.convertToHtml({

                            arrayBuffer:
                                await file.arrayBuffer()

                        });

                    html = result.value;

                } else if (

                    file.name.toLowerCase()
                        .endsWith(".txt")

                ) {

                    html = esc(await file.text())

                        .replace(/\r?\n/g, "<br>");

                } else {

                    throw new Error(
                        "Please upload a DOCX or TXT file."
                    );
                }

                if (html.length > 1000000) {

                    throw new Error(
                        "Converted manuscript is too large."
                    );
                }

                await projectApi(id, "save-document", {

                    document_content: html

                });

                break;
            }

            /* TRANSCRIPTION */

            case "transcribe": {

                const audio = formData.get("audio");

                if (
                    !audio?.size ||
                    audio.size > 20 * 1024 * 1024
                ) {

                    throw new Error(
                        "Select an audio recording up to 20 MB."
                    );
                }

                await projectApi(

                    id,

                    "transcribe",

                    formData
                );

                break;
            }

            /* DISCUSSION NOTES */

            case "generate-ledger": {

                await projectApi(id, "generate-ledger", {

                    custom_notes:
                        data.custom_notes || "",

                    consent:
                        data.consent === "1"

                });

                break;
            }

            /* AI FEEDBACK ANALYSIS */

            case "analyze-feedback": {

                await projectApi(id, "analyze-feedback", {

                    consent:
                        data.consent === "1"

                });

                break;
            }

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

        submit.textContent = originalText;
    }
});

/* =========================================
   BUTTON ACTIONS
   ========================================= */

$("content").addEventListener("click", async event => {

    const btn = event.target.closest("[data-action]");

    if (!btn) return;

    const action = btn.dataset.action;

    const target = btn.dataset.id;

    const id = projectId;

    /* NAVIGATION IS INDEPENDENT OF SAVING */

    if (action === "navigate") {

        navigate(target);

        return;
    }

    if (action === "refresh") {

        if (user) {

            renderPage();

        } else {

            initialize();
        }

        return;
    }

    if (saving) {

        notice(
            "Please finish the current operation first."
        );

        return;
    }

    saving = true;

    btn.disabled = true;

    clearNotice();

    try {

        switch (action) {

            /* REQUEST ADVISER */

            case "request-adviser": {

                if (!confirm(
                    "Send a request to this faculty adviser?"
                )) {

                    return;
                }

                await projectApi(id, action, {

                    adviser_id: Number(target)

                });

                break;
            }

            /* VOICE SESSION */

            case "start-voice": {

                await projectApi(id, action);

                break;
            }

            case "end-voice": {

                if (!confirm(
                    "Mark this consultation as ended? Close the external Jitsi call separately."
                )) {

                    return;
                }

                await projectApi(id, action, {

                    id: Number(target)

                });

                break;
            }

            /* REVISION CHECKLIST */

            case "complete-revision":

            case "undo-revision": {

                await projectApi(

                    id,

                    "student-checklist",

                    {
                        id: Number(target),

                        student_completed:
                            action === "complete-revision"
                    }
                );

                break;
            }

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
});

/* =========================================
   REFRESH
   ========================================= */

$("refresh-button").addEventListener("click", async () => {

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
});

/* =========================================
   LOGOUT
   ========================================= */

$("logout-button").addEventListener("click", async () => {

    if (saving) {

        notice(
            "Finish the current operation before signing out."
        );

        return;
    }

    if (!confirm("Sign out of ReCall?")) {

        return;
    }

    try {

        await request("/recall/logout");

        window.location.href = "/";

    } catch (error) {

        notice(
            error.message,
            "error"
        );
    }
});

/* =========================================
   INITIALIZE STUDENT WORKSPACE
   ========================================= */

async function initialize() {

    $("content").innerHTML = loading();

    try {

        const session = await api("session");

        user = session?.user;

        if (!user || user.role !== "student") {

            throw new Error(
                "This workspace requires a student account."
            );
        }

        $("user-name").textContent =
            user.full_name;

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

initialize();




