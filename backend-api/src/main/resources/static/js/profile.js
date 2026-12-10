// Profile page (issue #65, Story 7): view a user's profile, and edit your own.
//   GET /api/users/{id}  - anyone can view (so renters can contact tool owners)
//   PUT /api/users/{id}  - only the logged-in user, on their own profile (the API answers 403 otherwise)
//   POST /api/users/{id}/reports - Story 6: a logged-in user reports someone else to the admins
// profile.html?id=3 shows user 3; profile.html with no id shows your own profile.

const profileMessage = document.getElementById("profile-message");
const profileDetails = document.getElementById("profile-details");
const profileForm = document.getElementById("profile-form");
const editButton = document.getElementById("edit-button");
const saveButton = document.getElementById("save-button");

const reportButton = document.getElementById("report-button");
const reportForm = document.getElementById("report-form");
const reportLogin = document.getElementById("report-login");
const reportSubmit = document.getElementById("report-submit");

// The profile currently shown, kept so the edit form can be filled from it.
let profile = null;

// ----- Loading -----

async function loadProfile() {
    const idParam = new URLSearchParams(window.location.search).get("id");
    let id;

    if (idParam === null) {
        // No id in the URL: show the logged-in user's own profile.
        const me = ToolPool.getCurrentUser();
        if (!me) {
            showProblem('Log in to see your profile. <a href="login.html">Log in</a>');
            return;
        }
        id = me.id;
    } else {
        // Only whole positive numbers are valid ids; anything else can't exist.
        if (!/^\d+$/.test(idParam)) {
            showProblem("User not found.");
            return;
        }
        id = Number(idParam);
    }

    try {
        profile = await ToolPool.get(`/users/${id}`);
        showProfile();
    } catch (error) {
        if (error.status === 404) {
            showProblem("User not found.");
        } else {
            showProblem(ToolPool.escapeHtml("Couldn't load this profile: " + error.message));
        }
    }
}

// ----- Showing the profile -----

function showProfile() {
    const isMine = isOwnProfile();
    document.title = profile.name + " | ToolPool";
    document.getElementById("profile-heading").textContent = isMine ? "My Profile" : profile.name;

    // textContent (not innerHTML), so API text is always shown as plain text.
    document.getElementById("profile-name").textContent = profile.name;
    document.getElementById("profile-email").textContent = profile.email;
    document.getElementById("profile-phone").textContent = profile.phoneNumber || "Not provided";
    document.getElementById("profile-location").textContent = profile.location || "Not provided";
    document.getElementById("profile-since").textContent =
        new Date(profile.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

    profileDetails.hidden = false;
    profileForm.hidden = true;
    editButton.hidden = !isMine;
    showReportControls();

    if (profile.accountStatus === "BANNED") {
        ToolPool.showMessage(profileMessage, "This account has been banned.", "info");
    }
}

// On someone else's profile: "Report User" if logged in, otherwise a link to log in.
// Never shown on your own profile (the API refuses self-reports anyway).
function showReportControls() {
    const loggedIn = ToolPool.getCurrentUser() !== null;
    const someoneElse = profile !== null && !isOwnProfile();

    reportButton.hidden = !(loggedIn && someoneElse);
    reportLogin.hidden = !(!loggedIn && someoneElse);
    reportForm.hidden = true;
}

function hideReportControls() {
    reportButton.hidden = true;
    reportLogin.hidden = true;
    reportForm.hidden = true;
}

function isOwnProfile() {
    const me = ToolPool.getCurrentUser();
    return me !== null && profile !== null && me.id === profile.id;
}

// Hides the profile and shows a message instead (unknown id, not logged in).
// Callers pass text that is already safe HTML.
function showProblem(html) {
    profileDetails.hidden = true;
    profileForm.hidden = true;
    editButton.hidden = true;
    hideReportControls();
    profileMessage.className = "message error";
    profileMessage.innerHTML = html;
    profileMessage.hidden = false;
}

// ----- Editing your own profile -----

editButton.addEventListener("click", () => {
    document.getElementById("name").value = profile.name;
    document.getElementById("email").value = profile.email;
    document.getElementById("phone").value = profile.phoneNumber || "";
    document.getElementById("location").value = profile.location || "";

    ToolPool.hideMessage(profileMessage);
    profileDetails.hidden = true;
    editButton.hidden = true;
    profileForm.hidden = false;
});

document.getElementById("cancel-button").addEventListener("click", () => {
    ToolPool.hideMessage(profileMessage);
    showProfile();
});

profileForm.addEventListener("submit", async (event) => {
    // Stop the browser's normal form submit (which would reload the page).
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const phoneNumber = document.getElementById("phone").value.trim();
    const location = document.getElementById("location").value.trim();

    // Quick check in the browser; the API validates again (400).
    if (!name || !email) {
        ToolPool.showMessage(profileMessage, "Please enter your name and email.", "error");
        return;
    }

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
        // Matches UserUpdateRequest. PUT replaces all four fields, so empty optional fields are cleared.
        profile = await ToolPool.put(`/users/${profile.id}`, {
            name,
            email,
            phoneNumber: phoneNumber || null,
            location: location || null
        });

        // Keep the saved user (and the "Log Out (Name)" nav link) in step with the new name.
        ToolPool.setCurrentUser(profile);
        ToolPool.renderNav();

        showProfile();
        ToolPool.showMessage(profileMessage, "Your profile has been updated.", "success");
    } catch (error) {
        // e.g. 409 "An account with that email already exists.", 400 for invalid fields,
        // 401 if the session ended, 403 if this isn't your profile.
        ToolPool.showMessage(profileMessage, error.message, "error");
    } finally {
        saveButton.disabled = false;
        saveButton.textContent = "Save Changes";
    }
});

// ----- Reporting another user (Story 6) -----

reportButton.addEventListener("click", () => {
    document.getElementById("report-reason").value = "";
    ToolPool.hideMessage(profileMessage);
    reportButton.hidden = true;
    reportForm.hidden = false;
    document.getElementById("report-reason").focus();
});

document.getElementById("report-cancel").addEventListener("click", () => {
    showReportControls();
});

reportForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const reason = document.getElementById("report-reason").value.trim();
    if (!reason) {
        ToolPool.showMessage(profileMessage, "Please describe why you're reporting this user.", "error");
        return;
    }

    const me = ToolPool.getCurrentUser();
    if (!me) {
        // Logged out in another tab since the page loaded.
        showReportControls();
        return;
    }

    reportSubmit.disabled = true;
    reportSubmit.textContent = "Sending...";

    try {
        // Matches ReportRequest. The API checks reporterId is the logged-in user (403 otherwise).
        await ToolPool.post(`/users/${profile.id}/reports`, { reporterId: me.id, reason });

        // Done: hide the form, and don't offer the button again until the page is reloaded.
        hideReportControls();
        ToolPool.showMessage(profileMessage,
            `Thanks. Your report about ${profile.name} was sent to the ToolPool admins.`, "success");
    } catch (error) {
        if (error.status === 401 || error.status === 403) {
            // Session ended or the account was banned: show the nav as logged out.
            await ToolPool.syncCurrentUser();
            ToolPool.renderNav();
        }
        // e.g. 400 "reason: size must be between 0 and 500", 401 "Please log in to continue."
        ToolPool.showMessage(profileMessage, error.message, "error");
    } finally {
        reportSubmit.disabled = false;
        reportSubmit.textContent = "Submit Report";
    }
});

loadProfile();
