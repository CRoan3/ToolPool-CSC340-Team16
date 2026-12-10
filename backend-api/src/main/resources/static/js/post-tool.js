// Post a tool: POST /api/tools saves the listing for the logged-in user.

const postForm = document.getElementById("post-form");
const postMessage = document.getElementById("post-message");
const postButton = document.getElementById("post-button");
const imageInput = document.getElementById("tool-image");
const imagePreview = document.getElementById("tool-image-preview");
let previewUrl = null;

imageInput.addEventListener("change", () => {
    const file = imageInput.files[0];
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    imagePreview.hidden = true;

    if (!file) return;
    const acceptedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!acceptedTypes.includes(file.type)) {
        imageInput.value = "";
        ToolPool.showMessage(postMessage, "Choose a JPG, PNG, WEBP, or GIF image.", "error");
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        imageInput.value = "";
        ToolPool.showMessage(postMessage, "Choose an image that is 5 MB or smaller.", "error");
        return;
    }

    previewUrl = URL.createObjectURL(file);
    imagePreview.src = previewUrl;
    imagePreview.hidden = false;
    ToolPool.hideMessage(postMessage);
});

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
        let tool;
        try {
            tool = await ToolPool.post("/tools", {
                ownerId: ToolPool.getCurrentUser().id,
                name,
                description,
                category,
                dailyPrice,
                depositAmount
            });
        } catch (error) {
            ToolPool.showMessage(postMessage, error.message || "We couldn't post the tool. Please try again.", "error");
            postButton.disabled = false;
            return;
        }

        const image = imageInput.files[0];
        if (image) {
            const formData = new FormData();
            formData.append("file", image);
            try {
                await ToolPool.post("/tools/" + encodeURIComponent(tool.id) + "/image?ownerId=" +
                    encodeURIComponent(ToolPool.getCurrentUser().id), formData);
            } catch (error) {
                ToolPool.showMessage(postMessage,
                    "Your listing was created, but the photo upload failed: " + error.message, "error");
                postButton.disabled = true;
                postButton.textContent = "Listing Created";
                return;
            }
        }

        ToolPool.showMessage(postMessage, "Your tool was posted. Opening My Tools...", "success");
        setTimeout(() => { window.location.href = "my-tools.html"; }, 1000);
    } catch (error) {
        ToolPool.showMessage(postMessage,
            error.message || "We couldn't post the tool. Please try again.", "error");
        postButton.disabled = false;
    }
});
