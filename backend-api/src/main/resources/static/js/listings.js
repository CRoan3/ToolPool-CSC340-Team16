// Loads the shared tool catalog for the home page and full listings page.
function createToolCard(tool, compact = false) {
    const card = document.createElement("article");
    card.className = compact ? "tool-card" : "listing-card";

    const imageArea = document.createElement("div");
    imageArea.className = compact ? "tool-card-image" : "listing-image";
    const image = document.createElement("img");
    image.src = tool.imageUrl || ToolPool.imageFor(tool);
    image.alt = (tool.name || "Tool") + " photo";
    image.onerror = () => {
        image.onerror = null;
        image.src = ToolPool.imageFor(tool);
    };
    imageArea.append(image);
    card.append(imageArea);

    const content = document.createElement("div");
    content.className = compact ? "tool-card-info" : "listing-info";

    const name = document.createElement(compact ? "h4" : "h3");
    name.textContent = tool.name || "Untitled tool";
    content.append(name);

    const category = document.createElement("p");
    category.className = "category";
    category.textContent = tool.category || "Uncategorized";
    content.append(category);

    const description = document.createElement("p");
    description.className = compact ? "tool-description" : "listing-description";
    description.textContent = tool.description || "No description provided.";
    content.append(description);

    const price = document.createElement("p");
    price.className = "tool-daily-price";
    price.textContent = ToolPool.formatMoney(tool.dailyPrice) + " / day";
    content.append(price);

    const link = document.createElement("a");
    link.className = compact ? "listing-button" : "listing-button";
    link.href = "tool-details.html?id=" + encodeURIComponent(tool.id);
    link.textContent = compact ? "View Tool" : "View Listing";
    content.append(link);

    card.append(content);
    return card;
}

async function loadToolCards(containerId, messageId, compact = false) {
    const container = document.getElementById(containerId);
    const message = document.getElementById(messageId);
    if (!container || !message) return;

    try {
        const tools = await ToolPool.get("/tools");
        if (!Array.isArray(tools) || tools.length === 0) {
            ToolPool.showMessage(message, "No tools are listed yet. Please check back soon.", "info");
            return;
        }

        container.replaceChildren(...tools.map((tool) => createToolCard(tool, compact)));
        ToolPool.hideMessage(message);
    } catch (error) {
        ToolPool.showMessage(message, error.message || "We couldn't load the tools. Please try again later.", "error");
    }
}

document.addEventListener("DOMContentLoaded", () => {
    loadToolCards("listing-grid", "message");
    loadToolCards("home-tool-list", "home-tools-message", true);
});
