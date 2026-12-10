// My Rentals: the renter marks a rental as returned, then reviews it.

const messageBox = document.getElementById("message");
const rentalsBox = document.getElementById("rentals");

async function loadRentals() {
    const user = ToolPool.getCurrentUser();
    if (!user) {
        rentalsBox.innerHTML = '<p>Please <a href="login.html">log in</a> to view your rentals.</p>';
        return;
    }

    try {
        const [rentals, reviews] = await Promise.all([
            ToolPool.get("/rentals/renter/" + user.id),
            ToolPool.get("/reviews/reviewer/" + user.id)
        ]);

        if (!rentals.length) {
            rentalsBox.innerHTML = '<p>No rentals yet. <a href="listings.html">Find a tool</a>.</p>';
            return;
        }

        // A rental only carries the tool's id, so look up each tool for its name.
        const tools = await Promise.all(rentals.map(rental => ToolPool.get("/tools/" + rental.toolId)));

        rentalsBox.innerHTML = rentals.map((rental, index) => {
            const review = reviews.find(r => r.rentalId === rental.id);
            return `
                <article class="rental-card">
                    <h3><a href="tool-details.html?id=${rental.toolId}">${ToolPool.escapeHtml(tools[index].name)}</a></h3>
                    <p>${rental.startDate} to ${rental.endDate} &middot; ${ToolPool.formatMoney(rental.totalPrice)}
                        &middot; ${rental.status}</p>
                    ${actionFor(rental, review)}
                </article>
            `;
        }).reverse().join("");
    } catch (error) {
        rentalsBox.innerHTML = "";
        ToolPool.showMessage(messageBox, error.message, "error");
    }
}

// What the renter can do next with this rental.
function actionFor(rental, review) {
    if (review) {
        return `<p>Your review: ${stars(review.rating)} ${ToolPool.escapeHtml(review.comment)}</p>`;
    }
    if (rental.status === "COMPLETED") {
        return `
            <form class="review-form" data-id="${rental.id}">
                <label for="rating-${rental.id}">Rating</label>
                <select id="rating-${rental.id}" name="rating" required>
                    <option value="">Choose a rating</option>
                    <option value="5">5 - Excellent</option>
                    <option value="4">4 - Good</option>
                    <option value="3">3 - Okay</option>
                    <option value="2">2 - Poor</option>
                    <option value="1">1 - Bad</option>
                </select>
                <label for="comment-${rental.id}">Comment</label>
                <textarea id="comment-${rental.id}" name="comment" maxlength="2000"></textarea>
                <button type="submit">Submit Review</button>
            </form>
        `;
    }
    if (rental.status === "CANCELLED") {
        return "";
    }
    return `<button type="button" data-complete="${rental.id}">Mark as returned</button>`;
}

function stars(rating) {
    return "&#9733;".repeat(rating) + "&#9734;".repeat(5 - rating);
}

rentalsBox.addEventListener("click", async (event) => {
    const button = event.target.closest("button[data-complete]");
    if (!button) return;

    button.disabled = true;
    try {
        await ToolPool.patch("/rentals/" + button.dataset.complete + "/complete");
        ToolPool.showMessage(messageBox, "Marked as returned. You can review it now.", "success");
        await loadRentals();
    } catch (error) {
        ToolPool.showMessage(messageBox, error.message, "error");
        button.disabled = false;
    }
});

rentalsBox.addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.target;
    const button = form.querySelector("button");
    const rating = Number(form.elements.rating.value);

    if (!rating) {
        ToolPool.showMessage(messageBox, "Choose a rating before submitting.", "error");
        return;
    }

    button.disabled = true;
    try {
        await ToolPool.post("/reviews", {
            rentalId: Number(form.dataset.id),
            reviewerId: ToolPool.getCurrentUser().id,
            rating,
            comment: form.elements.comment.value.trim()
        });
        ToolPool.showMessage(messageBox, "Thanks! Your review was saved.", "success");
        await loadRentals();
    } catch (error) {
        ToolPool.showMessage(messageBox, error.message, "error");
        button.disabled = false;
    }
});

loadRentals();
