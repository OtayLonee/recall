let isLoginMode = true;
let isSubmitting = false;

/* ==========================================
   SWITCH BETWEEN LOGIN AND REGISTRATION
   ========================================== */

function switchMode(mode) {

    if (isSubmitting) {
        return;
    }

    isLoginMode = mode === "login";

    const nameField =
        document.getElementById("field-name");

    const nameInput =
        document.getElementById("input-name");

    const roleLabel =
        document.getElementById("role-label");

    const roleSelect =
        document.getElementById("select-role");

    const subtitle =
        document.getElementById("form-subtitle");

    const submitButton =
        document.getElementById("submit-btn");

    const loginTab =
        document.getElementById("tab-login");

    const registerTab =
        document.getElementById("tab-register");

    const passwordInput =
        document.getElementById("input-password");

    const errorBox =
        document.getElementById("error-box");

    const activeClass =
        "flex-1 py-2.5 rounded-lg bg-indigo-600 " +
        "text-white font-medium text-center";

    const inactiveClass =
        "flex-1 py-2.5 rounded-lg text-slate-400 " +
        "font-medium text-center";

    errorBox.classList.add("hidden");

    if (isLoginMode) {

        nameField.classList.add("hidden");

        nameInput.required = false;

        roleLabel.textContent = "Logging in as:";

        roleSelect.disabled = false;

        subtitle.textContent =
            "Sign in to your capstone workspace.";

        submitButton.textContent = "Sign In";

        loginTab.className = activeClass;

        registerTab.className = inactiveClass;

        passwordInput.autocomplete = "current-password";

        passwordInput.removeAttribute("minlength");

    } else {

        nameField.classList.remove("hidden");

        nameInput.required = true;

        roleLabel.textContent = "Registering as:";

        roleSelect.value = "student";

        roleSelect.disabled = true;

        subtitle.textContent =
            "Create your student account to get started.";

        submitButton.textContent = "Create Account";

        registerTab.className = activeClass;

        loginTab.className = inactiveClass;

        passwordInput.autocomplete = "new-password";

        passwordInput.minLength = 8;

    }

}

/* ==========================================
   DISPLAY AUTHENTICATION ERROR
   ========================================== */

function showAuthError(message) {

    const box =
        document.getElementById("error-box");

    box.textContent = message;

    box.classList.remove("hidden");

}

/* ==========================================
   HANDLE LOGIN AND REGISTRATION
   ========================================== */

async function handleAuth(event) {

    event.preventDefault();

    if (isSubmitting) {
        return;
    }

    const email = document
        .getElementById("input-email")
        .value.trim();

    const password = document
        .getElementById("input-password")
        .value;

    const role = document
        .getElementById("select-role")
        .value;

    const fullName = document
        .getElementById("input-name")
        .value.trim();

    const submitButton =
        document.getElementById("submit-btn");

    const errorBox =
        document.getElementById("error-box");

    errorBox.classList.add("hidden");

    if (!isLoginMode && !fullName) {

        showAuthError(
            "Please enter your full name."
        );

        return;

    }

    if (!isLoginMode && password.length < 8) {

        showAuthError(
            "Password must contain at least 8 characters."
        );

        return;

    }

    isSubmitting = true;

    submitButton.disabled = true;

    submitButton.textContent = isLoginMode
        ? "Signing in..."
        : "Creating account...";

    let registered = false;

    try {

        const result = await recallRequest(

            isLoginMode
                ? "/recall/login"
                : "/recall/register",

            {
                email: email,
                password: password,
                role: role,
                full_name: fullName
            }

        );

        if (result.error) {

            showAuthError(
                result.error.message ||
                "Unable to process your request."
            );

            return;

        }

        if (isLoginMode) {

            const userRole = result.data?.user?.role;

            if (!userRole) {

                showAuthError(
                    result.data?.message ||
                    "Unexpected server response during sign in."
                );

                return;

            }

            const allowedRoles = [
                "student",
                "adviser",
                "panel"
            ];

            if (!allowedRoles.includes(userRole)) {

                showAuthError("Invalid account role.");

                return;

            }

            window.location.href = "/" + userRole;

        } else {

            registered = true;

        }

    } catch (error) {

        showAuthError(
            error?.message ||
            "Unable to connect to the server. Please try again."
        );

    } finally {

        isSubmitting = false;

        submitButton.disabled = false;

        submitButton.textContent = isLoginMode
            ? "Sign In"
            : "Create Account";

    }

    if (registered) {

        alert(
            "Registration successful! You may now sign in."
        );

        window.location.reload();

    }

}
