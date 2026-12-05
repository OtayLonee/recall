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
