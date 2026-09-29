package in.bushansirgur.cloudshareapi.service;

import in.bushansirgur.cloudshareapi.document.FileMetadataDocument;
import in.bushansirgur.cloudshareapi.dto.FileMetadataDTO;
import in.bushansirgur.cloudshareapi.repository.FileMetadataRepository;
import io.minio.GetObjectArgs;
import io.minio.MinioClient;
import io.minio.PutObjectArgs;
import io.minio.RemoveObjectArgs;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FileMetadataService {

    private final UserCreditsService userCreditsService;
    private final FileMetadataRepository fileMetadataRepository;
    private final MinioClient minioClient;

    @Value("${minio.bucket-name}")
    private String bucketName;

    /**
     * Get the Clerk ID of the currently authenticated user.
     */
    private String getCurrentClerkId() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication.getName() == null
                || authentication.getName().isBlank()) {

            throw new RuntimeException("User is not authenticated");
        }

        return authentication.getName();
    }

    /**
     * Upload files to MinIO for the currently authenticated Clerk user.
     */
    public List<FileMetadataDTO> uploadFiles(
            MultipartFile[] files
    ) throws IOException {

        String clerkId = getCurrentClerkId();

        if (files == null || files.length == 0) {
            throw new RuntimeException("No files selected");
        }

        /*
         * Each uploaded file consumes one credit.
         */
        if (!userCreditsService.hasEnoughCredits(files.length)) {
            throw new RuntimeException(
                    "Not enough credits to upload files. Please purchase more credits"
            );
        }

        List<FileMetadataDocument> savedFiles =
                new ArrayList<>();

        for (MultipartFile file : files) {

            if (file == null || file.isEmpty()) {
                continue;
            }

            /*
             * Generate a unique object name.
             *
             * Example:
             * 550e8400-e29b-41d4-a716-446655440000.pdf
             */
            String originalFilename = file.getOriginalFilename();

            String extension = "";

            if (originalFilename != null && originalFilename.contains(".")) {
                extension =
                        originalFilename.substring(
                                originalFilename.lastIndexOf(".")
                        );
            }

            String objectName =
                    UUID.randomUUID() + extension;

            /*
             * Upload file to MinIO.
             */
            try (InputStream inputStream = file.getInputStream()) {

                minioClient.putObject(
                        PutObjectArgs.builder()
                                .bucket(bucketName)
                                .object(objectName)
                                .stream(
                                        inputStream,
                                        file.getSize(),
                                        -1
                                )
                                .contentType(
                                        file.getContentType() != null
                                                ? file.getContentType()
                                                : "application/octet-stream"
                                )
                                .build()
                );
            } catch (Exception e) {

                throw new IOException(
                        "Failed to upload file to MinIO: "
                                + originalFilename,
                        e
                );
            }

            /*
             * Store MinIO object name in MongoDB.
             */
            FileMetadataDocument fileMetadata =
                    FileMetadataDocument.builder()
                            .fileLocation(objectName)
                            .name(originalFilename)
                            .size(file.getSize())
                            .type(file.getContentType())
                            .clerkId(clerkId)
                            .isPublic(false)
                            .uploadedAt(LocalDateTime.now())
                            .build();

            /*
             * Consume one credit only after successful
             * MinIO upload.
             */
            userCreditsService.consumeCredit();

            savedFiles.add(
                    fileMetadataRepository.save(fileMetadata)
            );
        }

        return savedFiles.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get all files belonging to the currently authenticated user.
     */
    public List<FileMetadataDTO> getFiles() {

        String clerkId = getCurrentClerkId();

        List<FileMetadataDocument> files =
                fileMetadataRepository.findByClerkId(clerkId);

        return files.stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    /**
     * Get a public file.
     */
    public FileMetadataDTO getPublicFile(String id) {

        Optional<FileMetadataDocument> fileOptional =
                fileMetadataRepository.findById(id);

        if (fileOptional.isEmpty()
                || !Boolean.TRUE.equals(
                fileOptional.get().getIsPublic()
        )) {

            throw new RuntimeException(
                    "Unable to get the file"
            );
        }

        return mapToDTO(fileOptional.get());
    }

    /**
     * Get file metadata for downloading.
     *
     * Public files:
     * - Anyone can download them.
     *
     * Private files:
     * - Only the owner can download them.
     */
    public FileMetadataDTO getDownloadableFile(String id) {

        FileMetadataDocument file =
                fileMetadataRepository.findById(id)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "File not found"
                                )
                        );

        /*
         * Public files can be downloaded by anyone.
         */
        if (Boolean.TRUE.equals(file.getIsPublic())) {
            return mapToDTO(file);
        }

        /*
         * Private files require authentication.
         */
        String clerkId = getCurrentClerkId();

        /*
         * Private file can only be downloaded by its owner.
         */
        if (!file.getClerkId().equals(clerkId)) {
            throw new RuntimeException(
                    "You do not have permission to download this file"
            );
        }

        return mapToDTO(file);
    }

    /**
     * Get the actual file stream from MinIO.
     *
     * Authorization must already be checked by
     * getDownloadableFile() before this method is called.
     */
    public InputStream getFileInputStream(String id) {

        FileMetadataDocument file =
                fileMetadataRepository.findById(id)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "File not found"
                                )
                        );

        try {

            return minioClient.getObject(
                    GetObjectArgs.builder()
                            .bucket(bucketName)
                            .object(file.getFileLocation())
                            .build()
            );

        } catch (Exception e) {

            throw new RuntimeException(
                    "Error retrieving file from MinIO",
                    e
            );
        }
    }

    /**
     * Delete a file belonging to the current user.
     */
    public void deleteFile(String id) {

        try {

            String clerkId = getCurrentClerkId();

            FileMetadataDocument file =
                    fileMetadataRepository.findById(id)
                            .orElseThrow(
                                    () -> new RuntimeException(
                                            "File not found"
                                    )
                            );

            /*
             * Users can delete only their own files.
             */
            if (!file.getClerkId().equals(clerkId)) {
                throw new RuntimeException(
                        "File does not belong to current user"
                );
            }

            /*
             * Delete object from MinIO.
             */
            minioClient.removeObject(
                    RemoveObjectArgs.builder()
                            .bucket(bucketName)
                            .object(file.getFileLocation())
                            .build()
            );

            /*
             * Delete metadata from MongoDB.
             */
            fileMetadataRepository.deleteById(id);

        } catch (Exception e) {

            throw new RuntimeException(
                    "Error deleting the file",
                    e
            );
        }
    }

    /**
     * Toggle public/private status.
     */
    public FileMetadataDTO togglePublic(String id) {

        String clerkId = getCurrentClerkId();

        FileMetadataDocument file =
                fileMetadataRepository.findById(id)
                        .orElseThrow(
                                () -> new RuntimeException(
                                        "File not found"
                                )
                        );

        /*
         * Make sure users can only modify their own files.
         */
        if (!file.getClerkId().equals(clerkId)) {
            throw new RuntimeException(
                    "File does not belong to current user"
            );
        }

        file.setIsPublic(!Boolean.TRUE.equals(file.getIsPublic()));

        fileMetadataRepository.save(file);

        return mapToDTO(file);
    }

    /**
     * Convert FileMetadataDocument to FileMetadataDTO.
     */
    private FileMetadataDTO mapToDTO(
            FileMetadataDocument fileMetadataDocument
    ) {

        return FileMetadataDTO.builder()
                .id(fileMetadataDocument.getId())
                .fileLocation(fileMetadataDocument.getFileLocation())
                .name(fileMetadataDocument.getName())
                .size(fileMetadataDocument.getSize())
                .type(fileMetadataDocument.getType())
                .clerkId(fileMetadataDocument.getClerkId())
                .isPublic(fileMetadataDocument.getIsPublic())
                .uploadedAt(fileMetadataDocument.getUploadedAt())
                .build();
    }

/**
     * Get the actual file stream for a public file.
     */
    public InputStream getPublicFileInputStream(String id) {

        FileMetadataDocument file =
                fileMetadataRepository.findById(id)
                        .orElseThrow(
                                () -> new RuntimeException("File not found")
                        );

        if (!Boolean.TRUE.equals(file.getIsPublic())) {
            throw new RuntimeException("File is not public");
        }

        try {
            return minioClient.getObject(
                    GetObjectArgs.builder()
                            .bucket(bucketName)
                            .object(file.getFileLocation())
                            .build()
            );
        } catch (Exception e) {
            throw new RuntimeException(
                    "Error retrieving public file from MinIO",
                    e
            );
        }
    }
}
