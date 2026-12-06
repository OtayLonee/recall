let authMode = "login";
let isSubmitting = false;
let resetToken = "";

/* ==========================================
   DISPLAY STATUS OR ERROR MESSAGE
   ========================================== */

function showAuthStatus(message, isSuccess = false) {
    const box = document.getElementById("error-box");
    box.textContent = message;
    box.dataset.status = isSuccess ? "success" : "error";
    box.classList.remove("hidden");

    if (isSuccess) {
        box.classList.add("bg-green-500/10", "text-green-400");
    } else {
        box.classList.remove("bg-green-500/10", "text-green-400");
    }
}

function clearAuthStatus() {
    const box = document.getElementById("error-box");
    delete box.dataset.status;
    box.classList.add("hidden");
    box.classList.remove("bg-green-500/10", "text-green-400");
}

/* ==========================================
   SWITCH BETWEEN LOGIN, REGISTER, FORGOT, RESET
   ========================================== */

function getSubmitLabel(mode) {
    switch (mode) {
        case "register":
            return "Create Account";
        case "forgot":
            return "Send Reset Link";
        case "reset":
            return "Update Password";
        default:
            return "Sign In";
    }
}

function switchMode(mode) {
    if (isSubmitting) {
        return;
    }

    authMode = mode;

    const authTabs = document.getElementById("auth-tabs");
    const nameField = document.getElementById("field-name");
    const nameInput = document.getElementById("input-name");
    const passwordField = document.getElementById("field-password");
    const passwordLabel = document.getElementById("password-label");
    const passwordInput = document.getElementById("input-password");
    const passwordHint = document.getElementById("password-hint");
    const forgotBtn = document.getElementById("forgot-password-btn");
    const confirmField = document.getElementById("field-password-confirm");
    const confirmInput = document.getElementById("input-password-confirm");
    const roleField = document.getElementById("field-role");
    const roleSelect = document.getElementById("select-role");
    const backWrap = document.getElementById("back-to-login-wrap");
    const heading = document.getElementById("auth-heading");
    const subtitle = document.getElementById("form-subtitle");
    const submitButton = document.getElementById("submit-btn");
    const loginTab = document.getElementById("tab-login");
    const registerTab = document.getElementById("tab-register");

    const activeClass =
        "flex-1 py-2.5 rounded-lg bg-indigo-600 text-white font-medium text-center active";
    const inactiveClass =
        "flex-1 py-2.5 rounded-lg text-slate-400 font-medium text-center";

    clearAuthStatus();

    const isLogin = mode === "login";
    const isRegister = mode === "register";
    const isForgot = mode === "forgot";
    const isReset = mode === "reset";

    authTabs.classList.toggle("hidden", isForgot || isReset);
    backWrap.classList.toggle("hidden", isLogin || isRegister);

    nameField.classList.toggle("hidden", !isRegister);
    nameInput.required = isRegister;

    passwordField.classList.toggle("hidden", isForgot);
    passwordInput.required = !isForgot;
    passwordHint.hidden = !(isRegister || isReset);

    // Show "Forgot password?" ONLY on Sign In
    forgotBtn.classList.toggle("hidden", !isLogin);
    forgotBtn.hidden = !isLogin;

    confirmField.classList.toggle("hidden", !isReset);
    confirmInput.required = isReset;

    // Show "Sign in as" ONLY on Sign In (completely hidden on Create Account)
    roleField.classList.toggle("hidden", !isLogin);
    roleField.hidden = !isLogin;
    roleSelect.disabled = !isLogin;

    if (isLogin) {
        heading.textContent = "Welcome back.";
        subtitle.textContent = "Sign in to your capstone workspace.";
        passwordLabel.textContent = "Password";
        passwordInput.placeholder = "Enter your password";
        passwordInput.autocomplete = "current-password";
        passwordInput.removeAttribute("minlength");
        loginTab.className = activeClass;
        registerTab.className = inactiveClass;
    } else if (isRegister) {
        heading.textContent = "Create your account.";
        subtitle.textContent = "Create your student account to get started.";
        passwordLabel.textContent = "Password";
        passwordInput.placeholder = "Enter your password";
        passwordInput.autocomplete = "new-password";
        passwordInput.minLength = 8;
        roleSelect.value = "student";
        registerTab.className = activeClass;
        loginTab.className = inactiveClass;
    } else if (isForgot) {
        heading.textContent = "Forgot password?";
        subtitle.textContent = "Enter your email address to receive a password reset link.";
    } else if (isReset) {
        heading.textContent = "Reset your password.";
        subtitle.textContent = "Choose a new password for your account.";
        passwordLabel.textContent = "New Password";
        passwordInput.placeholder = "Enter a new password";
        passwordInput.autocomplete = "new-password";
        passwordInput.minLength = 8;
        confirmInput.minLength = 8;
    }

    submitButton.textContent = getSubmitLabel(mode);
}

/* ==========================================
   HANDLE FORM SUBMISSION
   ========================================== */

async function handleAuth(event) {
    event.preventDefault();

    if (isSubmitting) {
        return;
    }

    const email = document.getElementById("input-email").value.trim();
    const password = document.getElementById("input-password").value;
    const passwordConfirm = document.getElementById("input-password-confirm").value;
    const role = document.getElementById("select-role").value;
    const fullName = document.getElementById("input-name").value.trim();
    const submitButton = document.getElementById("submit-btn");

    clearAuthStatus();

    if (authMode === "register" && !fullName) {
        showAuthStatus("Please enter your full name.");
        return;
    }

    if ((authMode === "register" || authMode === "reset") && password.length < 8) {
        showAuthStatus("Password must contain at least 8 characters.");
        return;
    }

    if (authMode === "reset" && password !== passwordConfirm) {
        showAuthStatus("Passwords do not match.");
        return;
    }

    isSubmitting = true;
    submitButton.disabled = true;

    if (authMode === "login") {
        submitButton.textContent = "Signing in...";
    } else if (authMode === "register") {
        submitButton.textContent = "Creating account...";
    } else if (authMode === "forgot") {
        submitButton.textContent = "Sending reset link...";
    } else {
        submitButton.textContent = "Updating password...";
    }

    try {
        if (authMode === "forgot") {
            const result = await recallRequest("/recall/forgot-password", {
                email: email
            });

            if (result.error) {
                showAuthStatus(result.error.message || "Unable to send reset link.");
                return;
            }

            showAuthStatus(
                result.data?.message || "Password reset link sent! Check your email.",
                true
            );
            return;
        }

        if (authMode === "reset") {
            const result = await recallRequest("/recall/reset-password", {
                token: resetToken,
                email: email,
                password: password,
                password_confirmation: passwordConfirm
            });

            if (result.error) {
                showAuthStatus(result.error.message || "Unable to reset password.");
                return;
            }

            const message =
                result.data?.message || "Password updated! You may now sign in.";

            resetToken = "";
            document.getElementById("input-password").value = "";
            document.getElementById("input-password-confirm").value = "";

            if (window.history && window.history.replaceState) {
                window.history.replaceState({}, "", "/");
            }

            isSubmitting = false;
            switchMode("login");
            showAuthStatus(message, true);
            return;
        }

        const result = await recallRequest(
            authMode === "login" ? "/recall/login" : "/recall/register",
            authMode === "login"
                ? {
                      email: email,
                      password: password,
                      role: role
                  }
                : {
                      full_name: fullName,
                      email: email,
                      password: password,
                      role: "student"
                  }
        );

        if (result.error) {
            showAuthStatus(
                result.error.message || "Unable to process your request."
            );
            return;
        }

        if (authMode === "login") {
            const userRole = result.data?.user?.role;
            const allowedRoles = ["student", "adviser", "panel"];

            if (!userRole || !allowedRoles.includes(userRole)) {
                showAuthStatus(
                    result.data?.message || "Unexpected server response during sign in."
                );
                return;
            }

            showAuthStatus(
                result.data?.message || "Signed in successfully. Redirecting...",
                true
            );
            window.location.href = result.data?.redirect || ("/" + userRole);
        } else {
            document.getElementById("input-password").value = "";
            isSubmitting = false;
            switchMode("login");
            showAuthStatus(
                "Registration successful! You may now sign in.",
                true
            );
        }
    } catch (error) {
        showAuthStatus(
            error?.message || "Unable to connect to the server. Please try again."
        );
    } finally {
        isSubmitting = false;
        submitButton.disabled = false;
        submitButton.textContent = getSubmitLabel(authMode);
    }
}

/* ==========================================
   INITIALIZE PASSWORD TOGGLES & RESET LINK
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {
    const pairs = [
        ["toggle-password", "input-password"],
        ["toggle-password-confirm", "input-password-confirm"]
    ];

    pairs.forEach(function ([btnId, inputId]) {
        const btn = document.getElementById(btnId);
        const input = document.getElementById(inputId);

        if (!btn || !input || btn.dataset.bound === "true") {
            return;
        }

        btn.dataset.bound = "true";
        btn.addEventListener("click", function () {
            const show = input.type === "password";
            input.type = show ? "text" : "password";
            btn.textContent = show ? "Hide" : "Show";
            btn.setAttribute("aria-pressed", String(show));
        });
    });

    const form = document.getElementById("auth-form");
    const incomingToken = form?.dataset.resetToken || "";
    const incomingEmail = form?.dataset.resetEmail || "";

    if (incomingToken) {
        resetToken = incomingToken;
        if (incomingEmail) {
            document.getElementById("input-email").value = incomingEmail;
        }
        switchMode("reset");
    } else {
        switchMode("login");
    }
});
