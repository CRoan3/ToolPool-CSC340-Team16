
package com.csc340.toolpool.controller;

import com.csc340.toolpool.dto.ToolCreateRequest;
import com.csc340.toolpool.dto.ToolResponse;
import com.csc340.toolpool.service.ToolService;
import com.csc340.toolpool.service.ToolImageStorageService;
import com.csc340.toolpool.service.ForbiddenException;
import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import com.csc340.toolpool.dto.ToolUpdateRequest;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/tools")
public class ToolController {

    private final ToolService toolService;
    private final ToolImageStorageService imageStorageService;

    public ToolController(ToolService toolService, ToolImageStorageService imageStorageService) {
        this.toolService = toolService;
        this.imageStorageService = imageStorageService;
    }

    // Create a new tool listing.
    @PostMapping
    public ResponseEntity<ToolResponse> createTool(
            @Valid @RequestBody ToolCreateRequest request) {
        ToolResponse tool = toolService.createTool(request);

        return ResponseEntity
                .created(URI.create("/api/tools/" + tool.id()))
                .body(tool);
    }

    // View all available tools.
    @GetMapping
    public List<ToolResponse> getAvailableTools() {
        return toolService.getAvailableTools();
    }

    // Upload a photo for a tool listing owned by the supplied user.
    @PostMapping(value = "/{id}/image", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ToolResponse uploadImage(
            @PathVariable Long id,
            @RequestParam Long ownerId,
            @RequestPart("file") MultipartFile file) {
        ToolResponse tool = toolService.getToolById(id);
        if (!tool.ownerId().equals(ownerId)) {
            throw new ForbiddenException("Only the tool owner can upload its photo.");
        }
        String imageUrl = imageStorageService.store(file);
        return toolService.setImageUrl(id, ownerId, imageUrl);
    }

    // View one tool by ID.
    @GetMapping("/{id}")
    public ToolResponse getToolById(@PathVariable Long id) {
        return toolService.getToolById(id);
    }


    // Edit a tool listing.
    @PutMapping("/{id}")
    public ToolResponse updateTool(
            @PathVariable Long id,
            @Valid @RequestBody ToolUpdateRequest request) {
        return toolService.updateTool(id, request);
    }

    // Unlist a tool.
    @PatchMapping("/{id}/unlist")
    public ToolResponse unlistTool(@PathVariable Long id) {
        return toolService.unlistTool(id);
    }
    // view all tools owned by a specific user
    @GetMapping("/owner/{ownerId}")
public List<ToolResponse> getToolsByOwner(
        @PathVariable Long ownerId) {

    return toolService.getToolsByOwner(ownerId);
}

}
