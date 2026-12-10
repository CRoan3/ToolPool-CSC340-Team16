// ===== Tool Pool: tool-details.js =====
// Covers user story 2 (book a tool) and user story 3 (edit / unlist a tool).
//

const FIELD = {
  name: "name",
  description: "description",
  price: "dailyPrice",
  ownerId: "ownerId",
  listed: "available",
  ownerName: "name"          // field on the user object
};

// Logged-in user, saved by the login and sign-up pages (js/api.js).
function getCurrentUserId() {
  const user = ToolPool.getCurrentUser();
  return user ? user.id : null;
}

const toolId = new URLSearchParams(window.location.search).get("id");
const currentUserId = getCurrentUserId();
let currentTool = null;

const $ = (id) => document.getElementById(id);

function show(el, text, type) {
  el.textContent = text;
  el.className = "message " + type;
}

function isListed(tool) {
  return tool[FIELD.listed] === true;
}

// Turn any error response into a readable sentence.
async function readError(response) {
  let detail = "";
  try {
    const body = await response.json();
    detail = body.message || body.error || body.detail || "";
  } catch (e) { /* body was not JSON */ }

  if (response.status === 404) return detail || "Not found: that tool or user does not exist.";
  if (response.status === 409) return detail || "This tool is unlisted and cannot be booked.";
  if (response.status === 400) return detail || "Invalid request. Check the dates (end must be after start) and that you are not booking your own tool.";
  return detail || "Something went wrong (status " + response.status + ").";
}

// ---------- Load tool + owner ----------
async function loadPage() {
  if (!toolId) {
    show($("pageMessage"), "No tool selected. Open this page from the listings.", "error");
    return;
  }
  try {
    const toolRes = await fetch("/api/tools/" + encodeURIComponent(toolId));
    if (!toolRes.ok) {
      show($("pageMessage"), await readError(toolRes), "error");
      return;
    }
    currentTool = await toolRes.json();
    renderTool(currentTool);

    // Owner details: the name links to the owner's profile page (profile.html?id=...),
    // where renters can see their contact info or report them.
    const ownerRes = await fetch("/api/users/" + currentTool[FIELD.ownerId]);
    if (ownerRes.ok) {
      const ownerLink = document.createElement("a");
      ownerLink.href = "profile.html?id=" + encodeURIComponent(currentTool[FIELD.ownerId]);
      ownerLink.textContent = (await ownerRes.json())[FIELD.ownerName];
      $("ownerName").replaceChildren(ownerLink);
    } else {
      $("ownerName").textContent = "Unknown owner";
    }

    // Decide which section to show
    const isOwner = currentUserId !== null && currentUserId === currentTool[FIELD.ownerId];
    if (isOwner) {
      fillEditForm(currentTool);
      $("ownerCard").classList.remove("hidden");
    } else {
      $("bookingCard").classList.remove("hidden");
    }
  } catch (err) {
    show($("pageMessage"), "Cannot reach the server. Is the application running?", "error");
  }
}

function renderTool(tool) {
  $("toolName").textContent = tool[FIELD.name];
  $("toolDescription").textContent = tool[FIELD.description] || "";
  $("toolPrice").textContent = tool[FIELD.price];
  const listed = isListed(tool);
  $("toolStatus").textContent = listed ? "Listed" : "Unlisted";
  $("toolStatus").className = "badge " + (listed ? "listed" : "unlisted");
  $("toolCard").classList.remove("hidden");
  $("unlistBtn").disabled = !listed;
}

function fillEditForm(tool) {
  $("editName").value = tool[FIELD.name] || "";
  $("editDescription").value = tool[FIELD.description] || "";
  $("editPrice").value = tool[FIELD.price] ?? "";
}

// ---------- User story 2: book the tool ----------
$("bookingForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = $("bookingMessage");

  if (currentUserId === null) {
    show(msg, "Please log in before booking.", "error");
    return;
  }
  const startDate = $("startDate").value;
  const endDate = $("endDate").value;
  if (endDate <= startDate) {
    show(msg, "The end date must be after the start date.", "error");
    return;
  }

  try {
    const res = await fetch("/api/rentals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toolId: Number(toolId),
        renterId: currentUserId,
        startDate: startDate,
        endDate: endDate
      })
    });
    if (res.status === 201) {
      const rental = await res.json();
      show(msg, "Booking saved! Total price: $" + rental.totalPrice + ". See it under My Rentals.", "success");
    } else {
      show(msg, await readError(res), "error");
    }
  } catch (err) {
    show(msg, "Cannot reach the server. Is the application running?", "error");
  }
});

// ---------- User story 3: edit listing (PUT) ----------
$("editForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = $("ownerMessage");

  // Send the whole tool back with the edited fields changed.
  const updated = { ...currentTool };
  updated[FIELD.name] = $("editName").value.trim();
  updated[FIELD.description] = $("editDescription").value.trim();
  updated[FIELD.price] = Number($("editPrice").value);

  try {
    const res = await fetch("/api/tools/" + encodeURIComponent(toolId), {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated)
    });
    if (res.ok) {
      currentTool = await res.json();
      renderTool(currentTool);
      show(msg, "Listing updated.", "success");
    } else {
      show(msg, await readError(res), "error");
    }
  } catch (err) {
    show(msg, "Cannot reach the server. Is the application running?", "error");
  }
});

// ---------- User story 3: unlist (PATCH) ----------
$("unlistBtn").addEventListener("click", async () => {
  const msg = $("ownerMessage");
  if (!confirm("Unlist this tool? Renters will no longer see it.")) return;

  try {
    const res = await fetch("/api/tools/" + encodeURIComponent(toolId) + "/unlist", {
      method: "PATCH"
    });
    if (res.ok) {
      // Reload from the database so the page shows the saved state.
      const fresh = await fetch("/api/tools/" + encodeURIComponent(toolId));
      if (fresh.ok) {
        currentTool = await fresh.json();
        renderTool(currentTool);
      }
      show(msg, "Tool unlisted. It no longer appears in the listings.", "success");
    } else {
      show(msg, await readError(res), "error");
    }
  } catch (err) {
    show(msg, "Cannot reach the server. Is the application running?", "error");
  }
});

// ---------- Reviews for this tool ----------
async function loadReviews() {
  if (!toolId) return;
  try {
    const reviews = await ToolPool.get("/reviews/tool/" + encodeURIComponent(toolId));
    $("reviews").innerHTML = reviews.length
      ? reviews.map(review => `
          <p><strong>${"&#9733;".repeat(review.rating)}${"&#9734;".repeat(5 - review.rating)}</strong>
             ${ToolPool.escapeHtml(review.reviewerName)}, ${review.reviewDate}<br>
             ${ToolPool.escapeHtml(review.comment)}</p>`).join("")
      : "<p>No reviews yet.</p>";
  } catch (error) {
    $("reviews").textContent = "Couldn't load reviews: " + error.message;
  }
}

loadPage();
loadReviews();
