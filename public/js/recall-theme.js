
/* ==========================================
   RECALL - THEME MANAGER
   ========================================== */

(function () {

    const storageKey = "recall-theme";

    function getSavedTheme() {

        try {
            return localStorage.getItem(storageKey);
        } catch (error) {
            return null;
        }

    }

    function updateThemeButtons() {

        const isDark =
            document.documentElement.dataset.theme === "dark";

        const buttons = document.querySelectorAll(
            '[data-recall-theme-toggle], ' +
            '#btn-theme-toggle, ' +
            'button[onclick="toggleTheme()"]'
        );

        buttons.forEach(function (button) {

            button.classList.add("theme-toggle");

            button.textContent = isDark
                ? "☀ Light Mode"
                : "☾ Dark Mode";

            button.setAttribute(
                "aria-pressed",
                String(isDark)
            );

            button.setAttribute(
                "aria-label",
                isDark
                    ? "Switch to light mode"
                    : "Switch to dark mode"
            );

        });

    }

    function applyTheme(theme) {

        const selectedTheme =
            theme === "dark" ? "dark" : "light";

        document.documentElement.setAttribute(
            "data-theme",
            selectedTheme
        );

        if (document.body) {
            document.body.classList.remove("light-mode");
        }

        try {

            localStorage.setItem(
                storageKey,
                selectedTheme
            );

        } catch (error) {

            console.warn("Theme storage unavailable.");

        }

        updateThemeButtons();

    }

    function toggleTheme() {

        const currentTheme =
            document.documentElement.dataset.theme;

        applyTheme(
            currentTheme === "dark"
                ? "light"
                : "dark"
        );

    }

    // Restore theme before displaying the page.

    document.documentElement.setAttribute(
        "data-theme",
        getSavedTheme() === "dark" ? "dark" : "light"
    );

    window.recallToggleTheme = toggleTheme;

    document.addEventListener(
        "DOMContentLoaded",
        function () {

            // Replace the old dashboard theme function.

            window.toggleTheme = toggleTheme;

            applyTheme(
                document.documentElement.dataset.theme
            );

            document.querySelectorAll(
                "[data-recall-theme-toggle]"
            ).forEach(function (button) {

                button.addEventListener(
                    "click",
                    toggleTheme
                );

            });

            // Show or hide password.

            const passwordButton =
                document.getElementById("toggle-password");

            const passwordInput =
                document.getElementById("input-password");

            if (passwordButton && passwordInput) {

                passwordButton.addEventListener(
                    "click",
                    function () {

                        const isHidden =
                            passwordInput.type === "password";

                        passwordInput.type = isHidden
                            ? "text"
                            : "password";

                        passwordButton.textContent = isHidden
                            ? "Hide"
                            : "Show";

                        passwordButton.setAttribute(
                            "aria-pressed",
                            String(isHidden)
                        );

                    }
                );

            }

        }
    );

})();
