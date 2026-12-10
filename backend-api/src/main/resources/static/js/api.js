// Shared helpers for every ToolPool page.
// Load this before a page's own script:  <script src="js/api.js"></script>
//
// - ToolPool.get/post/put/patch/del call the REST API with fetch() and return the JSON body.
// - Errors are thrown as ApiError with a readable message taken from the API's { "error": "..." }.
// - The logged-in user (id + name) is kept in localStorage so other pages know who is acting.

// An error from the API (or from not reaching it), with the HTTP status and a readable message.
class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
    }
}

const ToolPool = {
    // Sends a request to /api{path}. Resolves with the parsed JSON (or null for 204 No Content).
    // Rejects with ApiError, e.g. status 409 and message "An account with that email already exists."
    async request(method, path, body) {
        const options = { method, headers: {} };
        if (body !== undefined) {
            if (typeof FormData !== "undefined" && body instanceof FormData) {
                // Let the browser set the multipart boundary for file uploads.
                options.body = body;
            } else {
                options.headers["Content-Type"] = "application/json";
                options.body = JSON.stringify(body);
            }
        }

        let response;
        try {
            response = await fetch("/api" + path, options);
        } catch (networkError) {
            // fetch() only throws when the server can't be reached at all.
            throw new ApiError(0, "Can't reach the ToolPool server. Make sure the app is running.");
        }

        // 204 No Content (e.g. DELETE) has no body to parse.
        const text = await response.text();
        let data = null;
        if (text) {
            try {
                data = JSON.parse(text);
            } catch (parseError) {
                data = null;
            }
        }

        if (!response.ok) {
            const message = (data && data.error) || ToolPool.defaultMessage(response.status);
            throw new ApiError(response.status, message);
        }
        return data;
    },

    get(path) { return ToolPool.request("GET", path); },
    post(path, body) { return ToolPool.request("POST", path, body); },
    put(path, body) { return ToolPool.request("PUT", path, body); },
    patch(path, body) { return ToolPool.request("PATCH", path, body); },
    del(path) { return ToolPool.request("DELETE", path); },

    // Fallback text when an error response has no { "error": "..." } body.
    defaultMessage(status) {
        switch (status) {
            case 400: return "Some of the information entered isn't valid.";
            case 401: return "Please log in to continue.";
            case 403: return "You're not allowed to do that.";
            case 404: return "We couldn't find what you were looking for.";
            case 409: return "That conflicts with existing data.";
            default: return "Something went wrong on the server. Please try again.";
        }
    },

    // ----- Logged-in user -----
    // The server keeps the real login in an HTTP session (cookie sent automatically by fetch).
    // localStorage keeps a copy of id, name, and role so pages can show the nav right away
    // and send ownerId / renterId / reviewerId. syncCurrentUser() keeps the copy honest.

    getCurrentUser() {
        try {
            return JSON.parse(localStorage.getItem("toolpoolUser"));
        } catch (storageError) {
            return null;
        }
    },

    // Saves just what other pages need: the id, a display name, and the role (USER or ADMIN).
    setCurrentUser(user) {
        localStorage.setItem("toolpoolUser",
            JSON.stringify({ id: user.id, name: user.name, role: user.role }));
    },

    clearCurrentUser() {
        localStorage.removeItem("toolpoolUser");
    },

    isAdmin() {
        const user = ToolPool.getCurrentUser();
        return user !== null && user.role === "ADMIN";
    },

    // Asks the server who is really logged in (GET /api/users/me) and updates the saved copy.
    // Returns the user, or null if the session ended (logged out, server restarted, or banned).
    async syncCurrentUser() {
        try {
            const user = await ToolPool.get("/users/me");
            ToolPool.setCurrentUser(user);
            return user;
        } catch (error) {
            if (error.status === 401 || error.status === 403) {
                ToolPool.clearCurrentUser();
                return null;
            }
            // Server unreachable: keep the saved copy rather than logging the user out.
            return ToolPool.getCurrentUser();
        }
    },

    // Ends the server session (POST /api/users/logout), then forgets the saved user.
    async logOut() {
        try {
            await ToolPool.post("/users/logout");
        } finally {
            ToolPool.clearCurrentUser();
        }
    },

    // ----- Page helpers -----

    // Shows a message in an element. type is "error", "success", or "info".
    showMessage(element, text, type = "info") {
        element.textContent = text;
        element.className = "message " + type;
        element.hidden = false;
    },

    hideMessage(element) {
        element.textContent = "";
        element.hidden = true;
    },

    // Makes API text safe to put inside innerHTML (stops "<script>" in a name from running).
    escapeHtml(value) {
        return String(value ?? "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#39;");
    },

    // Picks a picture for a tool from the images we have, based on its name or category.
    imageFor(tool) {
        const text = ((tool.name || "") + " " + (tool.category || "")).toLowerCase();
        if (text.includes("drill")) return "images/powerdrill.jpg";
        if (text.includes("wash")) return "images/powerwasher.jpg";
        if (text.includes("saw")) return "images/powersaw.jpg";
        return "images/testtool_.jpg";
    },

    // Formats a number as dollars, e.g. 25 -> "$25.00".
    formatMoney(amount) {
        return "$" + Number(amount ?? 0).toFixed(2);
    },

    // Updates the nav for whoever is logged in:
    //   - "Login / Sign Up" becomes "Log Out (Name)", which ends the server session
    //   - a "My Profile" link appears for logged-in users
    //   - the Admin link is only shown to admins
    renderNav() {
        const user = ToolPool.getCurrentUser();

        const adminLink = document.querySelector('nav a[href="admin.html"]');
        if (adminLink) {
            adminLink.hidden = !ToolPool.isAdmin();
        }

        const authLink = document.getElementById("auth-link");
        if (!authLink) {
            return;
        }

        // Added here (not in each page's HTML) so every page gets it automatically.
        let profileLink = document.getElementById("profile-link");
        if (!profileLink) {
            profileLink = document.createElement("a");
            profileLink.id = "profile-link";
            profileLink.href = "profile.html";
            profileLink.textContent = "My Profile";
            authLink.before(profileLink);
        }
        profileLink.hidden = !user;

        if (user) {
            authLink.textContent = "Log Out (" + user.name + ")";
            authLink.href = "index.html";
        } else {
            authLink.textContent = "Login / Sign Up";
            authLink.href = "login.html";
        }
    },

    // Runs on every page: draw the nav from the saved user right away (no flicker),
    // then check with the server and redraw if the session has changed.
    async initNav() {
        const authLink = document.getElementById("auth-link");
        if (authLink) {
            authLink.addEventListener("click", async (event) => {
                if (!ToolPool.getCurrentUser()) {
                    return; // logged out: it's a normal link to login.html
                }
                event.preventDefault();
                await ToolPool.logOut();
                window.location.href = "index.html";
            });
        }
        ToolPool.renderNav();
        // Only ask the server when someone is saved as logged in, so logged-out visitors
        // don't trigger a 401 on every page load.
        if (ToolPool.getCurrentUser()) {
            await ToolPool.syncCurrentUser();
            ToolPool.renderNav();
        }
    }
};

document.addEventListener("DOMContentLoaded", ToolPool.initNav);
