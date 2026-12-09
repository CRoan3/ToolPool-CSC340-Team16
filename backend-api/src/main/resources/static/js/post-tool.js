// Post a tool: POST /api/tools saves the listing for the logged-in user.

const postForm = document.getElementById("post-form");
const postMessage = document.getElementById("post-message");
const postButton = document.getElementById("post-button");

if (!ToolPool.getCurrentUser()) {
    ToolPool.showMessage(postMessage, "Please log in before posting a tool.", "info");
    postButton.disabled = true;
}

postForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("tool-name").value.trim();
    const category = document.getElementById("tool-type").value;
    const description = document.getElementById("description").value.trim();
    const dailyPrice = Number(document.getElementById("daily-price").value);
    const depositAmount = Number(document.getElementById("deposit").value);

    if (!name || !category || !description || !(dailyPrice > 0) || !(depositAmount >= 0)) {
        ToolPool.showMessage(postMessage,
            "Enter a name, type, description, a price above $0 and a deposit of $0 or more.", "error");
        return;
    }

    postButton.disabled = true;

    try {
        await ToolPool.post("/tools", {
            ownerId: ToolPool.getCurrentUser().id,
            name,
            description,
            category,
            dailyPrice,
            depositAmount
        });
        ToolPool.showMessage(postMessage, "Your tool was posted. Opening My Tools...", "success");
        setTimeout(() => { window.location.href = "my-tools.html"; }, 1000);
    } catch (error) {
        ToolPool.showMessage(postMessage, error.message, "error");
        postButton.disabled = false;
    }
});
