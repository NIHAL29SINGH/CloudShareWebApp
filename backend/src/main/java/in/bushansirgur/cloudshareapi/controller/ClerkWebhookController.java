package in.bushansirgur.cloudshareapi.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import in.bushansirgur.cloudshareapi.dto.ProfileDTO;
import in.bushansirgur.cloudshareapi.service.ProfileService;
import in.bushansirgur.cloudshareapi.service.UserCreditsService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;

@RestController
@RequestMapping("/webhooks")
@RequiredArgsConstructor
public class ClerkWebhookController {

    @Value("${clerk.webhook.secret}")
    private String webhookSecret;

    private final ProfileService profileService;
    private final UserCreditsService userCreditsService;


    @PostMapping("/clerk")
    public ResponseEntity<?> handleClerkWebhook(
            @RequestHeader(value = "svix-id", required = false)
            String svixId,

            @RequestHeader(value = "svix-timestamp", required = false)
            String svixTimestamp,

            @RequestHeader(value = "svix-signature", required = false)
            String svixSignature,

            @RequestBody String payload) {

        try {

            // ---------------------------------------------------------
            // 1. Verify webhook signature
            // ---------------------------------------------------------
            boolean isValid =
                    verifyWebhookSignature(
                            svixId,
                            svixTimestamp,
                            svixSignature,
                            payload
                    );

            if (!isValid) {

                return ResponseEntity
                        .status(HttpStatus.UNAUTHORIZED)
                        .body("Invalid webhook signature");
            }


            // ---------------------------------------------------------
            // 2. Parse webhook payload
            // ---------------------------------------------------------
            ObjectMapper mapper =
                    new ObjectMapper();

            JsonNode rootNode =
                    mapper.readTree(payload);

            String eventType =
                    rootNode.path("type").asText();


            // ---------------------------------------------------------
            // 3. Handle Clerk event
            // ---------------------------------------------------------
            switch (eventType) {

                case "user.created":

                    handleUserCreated(
                            rootNode.path("data")
                    );

                    break;


                case "user.updated":

                    handleUserUpdated(
                            rootNode.path("data")
                    );

                    break;


                case "user.deleted":

                    handleUserDeleted(
                            rootNode.path("data")
                    );

                    break;


                default:

                    // Ignore events that CloudShare
                    // does not currently use.
                    break;
            }


            // ---------------------------------------------------------
            // 4. Tell Clerk/Svix the webhook was processed
            // ---------------------------------------------------------
            return ResponseEntity.ok().build();

        } catch (Exception e) {

            e.printStackTrace();

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Webhook processing failed"
            );
        }
    }


    /**
     * Handle Clerk user.deleted event.
     */
    private void handleUserDeleted(JsonNode data) {

        String clerkId =
                data.path("id").asText();

        if (clerkId == null || clerkId.isBlank()) {
            return;
        }

        profileService.deleteProfile(clerkId);
    }


    /**
     * Handle Clerk user.updated event.
     */
    private void handleUserUpdated(JsonNode data) {

        String clerkId =
                data.path("id").asText();

        if (clerkId == null || clerkId.isBlank()) {
            return;
        }


        // -------------------------------------------------------------
        // Extract email
        // -------------------------------------------------------------
        String email = "";

        JsonNode emailAddresses =
                data.path("email_addresses");

        if (emailAddresses.isArray()
                && emailAddresses.size() > 0) {

            email =
                    emailAddresses
                            .get(0)
                            .path("email_address")
                            .asText("");
        }


        // -------------------------------------------------------------
        // Extract user information
        // -------------------------------------------------------------
        String firstName =
                data.path("first_name").asText("");

        String lastName =
                data.path("last_name").asText("");

        String photoUrl =
                data.path("image_url").asText("");


        ProfileDTO updatedProfile =
                ProfileDTO.builder()
                        .clerkId(clerkId)
                        .firstName(firstName)
                        .lastName(lastName)
                        .email(email)
                        .photoUrl(photoUrl)
                        .build();


        // -------------------------------------------------------------
        // Update existing profile
        // -------------------------------------------------------------
        ProfileDTO result =
                profileService.updateProfile(
                        updatedProfile
                );


        // -------------------------------------------------------------
        // If profile doesn't exist, create it.
        //
        // This preserves your existing behavior.
        // -------------------------------------------------------------
        if (result == null) {

            handleUserCreated(data);
        }
    }


    /**
     * Handle Clerk user.created event.
     */
    private void handleUserCreated(JsonNode data) {

        String clerkId =
                data.path("id").asText();

        if (clerkId == null || clerkId.isBlank()) {
            return;
        }


        // -------------------------------------------------------------
        // Extract email
        // -------------------------------------------------------------
        String email = "";

        JsonNode emailAddresses =
                data.path("email_addresses");

        if (emailAddresses.isArray()
                && emailAddresses.size() > 0) {

            email =
                    emailAddresses
                            .get(0)
                            .path("email_address")
                            .asText("");
        }


        // -------------------------------------------------------------
        // Extract user information
        // -------------------------------------------------------------
        String firstName =
                data.path("first_name").asText("");

        String lastName =
                data.path("last_name").asText("");

        String photoUrl =
                data.path("image_url").asText("");


        ProfileDTO newProfile =
                ProfileDTO.builder()
                        .clerkId(clerkId)
                        .firstName(firstName)
                        .lastName(lastName)
                        .email(email)
                        .photoUrl(photoUrl)
                        .build();


        // -------------------------------------------------------------
        // Create profile
        // -------------------------------------------------------------
        profileService.createProfile(
                newProfile
        );


        // -------------------------------------------------------------
        // Create initial credits.
        //
        // UserCreditsService already prevents duplicate creation.
        // -------------------------------------------------------------
        userCreditsService.createInitialCredits(
                clerkId
        );
    }


    /**
     * Verify Clerk/Svix webhook signature.
     *
     * Svix signs:
     *
     *     svix-id + "." + svix-timestamp + "." + raw payload
     *
     * using HMAC-SHA256.
     */
    private boolean verifyWebhookSignature(
            String svixId,
            String svixTimestamp,
            String svixSignature,
            String payload) {

        try {

            // ---------------------------------------------------------
            // Validate headers
            // ---------------------------------------------------------
            if (svixId == null
                    || svixId.isBlank()
                    || svixTimestamp == null
                    || svixTimestamp.isBlank()
                    || svixSignature == null
                    || svixSignature.isBlank()
                    || payload == null) {

                return false;
            }


            // ---------------------------------------------------------
            // Validate webhook timestamp.
            //
            // Svix recommends rejecting timestamps that are
            // more than 5 minutes away to prevent replay attacks.
            // ---------------------------------------------------------
            long timestamp =
                    Long.parseLong(svixTimestamp);

            long currentTimestamp =
                    System.currentTimeMillis() / 1000;

            long difference =
                    Math.abs(
                            currentTimestamp - timestamp
                    );

            // 5 minutes
            if (difference > 300) {
                return false;
            }


            // ---------------------------------------------------------
            // Build signed content.
            //
            // IMPORTANT:
            // payload must be the original raw request body.
            // ---------------------------------------------------------
            String signedContent =
                    svixId
                            + "."
                            + svixTimestamp
                            + "."
                            + payload;


            // ---------------------------------------------------------
            // Clerk/Svix secret normally looks like:
            //
            // whsec_xxxxxxxxxxxxxxxxx
            //
            // The actual HMAC key is the Base64 portion after
            // "whsec_".
            // ---------------------------------------------------------
            String secret = webhookSecret;

            if (secret.startsWith("whsec_")) {

                secret =
                        secret.substring(6);
            }


            // ---------------------------------------------------------
            // Decode secret
            // ---------------------------------------------------------
            byte[] secretBytes =
                    Base64.getDecoder().decode(
                            secret
                    );


            // ---------------------------------------------------------
            // Generate HMAC SHA256
            // ---------------------------------------------------------
            Mac mac =
                    Mac.getInstance("HmacSHA256");

            SecretKeySpec secretKey =
                    new SecretKeySpec(
                            secretBytes,
                            "HmacSHA256"
                    );

            mac.init(secretKey);


            byte[] signedBytes =
                    mac.doFinal(
                            signedContent.getBytes(
                                    StandardCharsets.UTF_8
                            )
                    );


            String expectedSignature =
                    Base64.getEncoder()
                            .encodeToString(
                                    signedBytes
                            );


            // ---------------------------------------------------------
            // Svix signature header can contain multiple signatures.
            //
            // Example:
            //
            // v1,abc123 v1,xyz456
            // ---------------------------------------------------------
            String[] signatures =
                    svixSignature.split(" ");


            for (String signature : signatures) {

                if (!signature.startsWith("v1,")) {
                    continue;
                }

                String receivedSignature =
                        signature.substring(3);

                // Constant-time comparison.
                if (MessageDigest.isEqual(
                        expectedSignature.getBytes(
                                StandardCharsets.UTF_8
                        ),
                        receivedSignature.getBytes(
                                StandardCharsets.UTF_8
                        ))) {

                    return true;
                }
            }

            return false;

        } catch (Exception e) {

            e.printStackTrace();

            return false;
        }
    }
}