package com.csc340.toolpool.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Map;
import java.util.UUID;

@Service
public class ToolImageStorageService {

    private static final long MAX_IMAGE_SIZE = 5L * 1024 * 1024;
    private static final Map<String, String> EXTENSIONS = Map.of(
            "image/jpeg", ".jpg",
            "image/png", ".png",
            "image/webp", ".webp",
            "image/gif", ".gif"
    );

    private final Path uploadDirectory;

    public ToolImageStorageService(@Value("${toolpool.upload-dir:uploads}") String uploadDirectory) {
        this.uploadDirectory = Paths.get(uploadDirectory).toAbsolutePath().normalize();
    }

    public String store(MultipartFile image) {
        if (image == null || image.isEmpty()) {
            throw new BadRequestException("Choose an image file to upload.");
        }
        if (image.getSize() > MAX_IMAGE_SIZE) {
            throw new BadRequestException("Image must be 5 MB or smaller.");
        }

        String contentType = image.getContentType();
        String extension = contentType == null ? null : EXTENSIONS.get(contentType);
        if (extension == null) {
            throw new BadRequestException("Choose a JPG, PNG, WEBP, or GIF image.");
        }

        String filename = UUID.randomUUID() + extension;
        try {
            Files.createDirectories(uploadDirectory);
            try (var inputStream = image.getInputStream()) {
                Files.copy(inputStream, uploadDirectory.resolve(filename));
            }
        } catch (IOException exception) {
            throw new IllegalStateException("The image could not be saved.", exception);
        }
        return "/uploads/" + filename;
    }
}
