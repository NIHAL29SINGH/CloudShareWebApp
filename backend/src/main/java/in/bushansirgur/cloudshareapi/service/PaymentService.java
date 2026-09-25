package in.bushansirgur.cloudshareapi.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import in.bushansirgur.cloudshareapi.document.PaymentTransaction;
import in.bushansirgur.cloudshareapi.document.ProfileDocument;
import in.bushansirgur.cloudshareapi.dto.PaymentDTO;
import in.bushansirgur.cloudshareapi.dto.PaymentVerificationDTO;
import in.bushansirgur.cloudshareapi.repository.PaymentTransactionRepository;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Formatter;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final ProfileService profileService;
    private final UserCreditsService userCreditsService;
    private final PaymentTransactionRepository paymentTransactionRepository;

    @Value("${razorpay.key.id}")
    private String razorpayKeyId;

    @Value("${razorpay.key.secret}")
    private String razorpayKeySecret;


    /**
     * Get Clerk ID of currently authenticated user.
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
     * Create Razorpay order.
     */
    public PaymentDTO createOrder(PaymentDTO paymentDTO) {

        try {

            // ---------------------------------------------------------
            // 1. Get authenticated Clerk ID directly from Spring Security
            // ---------------------------------------------------------
            String clerkId = getCurrentClerkId();


            // ---------------------------------------------------------
            // 2. Validate payment request
            // ---------------------------------------------------------
            if (paymentDTO == null) {
                return PaymentDTO.builder()
                        .success(false)
                        .message("Payment request cannot be null")
                        .build();
            }

            if (paymentDTO.getPlanId() == null
                    || paymentDTO.getPlanId().isBlank()) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Plan ID is required")
                        .build();
            }

            if (paymentDTO.getAmount() == null
                    || paymentDTO.getAmount() <= 0) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Invalid payment amount")
                        .build();
            }

            if (paymentDTO.getCurrency() == null
                    || paymentDTO.getCurrency().isBlank()) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Currency is required")
                        .build();
            }


            // ---------------------------------------------------------
            // 3. Create Razorpay client
            // ---------------------------------------------------------
            RazorpayClient razorpayClient =
                    new RazorpayClient(
                            razorpayKeyId,
                            razorpayKeySecret
                    );


            // ---------------------------------------------------------
            // 4. Create Razorpay order request
            // ---------------------------------------------------------
            JSONObject orderRequest = new JSONObject();

            orderRequest.put(
                    "amount",
                    paymentDTO.getAmount()
            );

            orderRequest.put(
                    "currency",
                    paymentDTO.getCurrency()
            );

            orderRequest.put(
                    "receipt",
                    "order_" + System.currentTimeMillis()
            );


            // ---------------------------------------------------------
            // 5. Create order on Razorpay
            // ---------------------------------------------------------
            Order order =
                    razorpayClient.orders.create(orderRequest);

            String orderId = order.get("id");


            // ---------------------------------------------------------
            // 6. Get profile information if available
            //
            // Profile is OPTIONAL here.
            // Missing profile must NOT stop payment.
            // ---------------------------------------------------------
            ProfileDocument currentProfile =
                    profileService.getCurrentProfile();

            String userEmail = null;
            String userName = null;

            if (currentProfile != null) {

                userEmail = currentProfile.getEmail();

                String firstName =
                        currentProfile.getFirstName();

                String lastName =
                        currentProfile.getLastName();

                userName =
                        ((firstName != null)
                                ? firstName
                                : "")
                                + " "
                                + ((lastName != null)
                                ? lastName
                                : "");

                userName = userName.trim();

                if (userName.isBlank()) {
                    userName = null;
                }
            }


            // ---------------------------------------------------------
            // 7. Save PENDING transaction
            // ---------------------------------------------------------
            PaymentTransaction transaction =
                    PaymentTransaction.builder()
                            .clerkId(clerkId)
                            .orderId(orderId)
                            .planId(paymentDTO.getPlanId())
                            .amount(paymentDTO.getAmount())
                            .currency(paymentDTO.getCurrency())
                            .status("PENDING")
                            .transactionDate(LocalDateTime.now())
                            .userEmail(userEmail)
                            .userName(userName)
                            .build();

            paymentTransactionRepository.save(transaction);


            // ---------------------------------------------------------
            // 8. Return order details to frontend
            // ---------------------------------------------------------
            return PaymentDTO.builder()
                    .planId(paymentDTO.getPlanId())
                    .amount(paymentDTO.getAmount())
                    .currency(paymentDTO.getCurrency())
                    .orderId(orderId)
                    .success(true)
                    .message("Order created successfully")
                    .build();

        } catch (Exception e) {

            e.printStackTrace();

            return PaymentDTO.builder()
                    .success(false)
                    .message(
                            "Error creating order: "
                                    + e.getMessage()
                    )
                    .build();
        }
    }


    /**
     * Verify Razorpay payment.
     */
    public PaymentDTO verifyPayment(
            PaymentVerificationDTO request) {

        try {

            // ---------------------------------------------------------
            // 1. Get authenticated Clerk ID
            // ---------------------------------------------------------
            String clerkId = getCurrentClerkId();


            // ---------------------------------------------------------
            // 2. Validate request
            // ---------------------------------------------------------
            if (request == null) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Payment verification request is null")
                        .build();
            }

            if (request.getRazorpay_order_id() == null
                    || request.getRazorpay_order_id().isBlank()) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Razorpay order ID is required")
                        .build();
            }

            if (request.getRazorpay_payment_id() == null
                    || request.getRazorpay_payment_id().isBlank()) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Razorpay payment ID is required")
                        .build();
            }

            if (request.getRazorpay_signature() == null
                    || request.getRazorpay_signature().isBlank()) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Razorpay signature is required")
                        .build();
            }

            if (request.getPlanId() == null
                    || request.getPlanId().isBlank()) {

                return PaymentDTO.builder()
                        .success(false)
                        .message("Plan ID is required")
                        .build();
            }


            // ---------------------------------------------------------
            // 3. Generate Razorpay signature
            // ---------------------------------------------------------
            String data =
                    request.getRazorpay_order_id()
                            + "|"
                            + request.getRazorpay_payment_id();

            String generatedSignature =
                    generateHmacSha256Signature(
                            data,
                            razorpayKeySecret
                    );


            // ---------------------------------------------------------
            // 4. Verify signature
            // ---------------------------------------------------------
            if (!generatedSignature.equals(
                    request.getRazorpay_signature())) {

                updateTransactionStatus(
                        clerkId,
                        request.getRazorpay_order_id(),
                        "FAILED",
                        request.getRazorpay_payment_id(),
                        null
                );

                return PaymentDTO.builder()
                        .success(false)
                        .message(
                                "Payment signature verification failed"
                        )
                        .build();
            }


            // ---------------------------------------------------------
            // 5. Determine credits based on plan
            // ---------------------------------------------------------
            int creditsToAdd = 0;
            String plan = "BASIC";

            switch (request.getPlanId()) {

                case "premium":

                    creditsToAdd = 500;
                    plan = "PREMIUM";

                    break;

                case "ultimate":

                    creditsToAdd = 5000;
                    plan = "ULTIMATE";

                    break;

                default:

                    creditsToAdd = 0;
                    plan = "BASIC";

                    break;
            }


            // ---------------------------------------------------------
            // 6. Invalid plan
            // ---------------------------------------------------------
            if (creditsToAdd <= 0) {

                updateTransactionStatus(
                        clerkId,
                        request.getRazorpay_order_id(),
                        "FAILED",
                        request.getRazorpay_payment_id(),
                        null
                );

                return PaymentDTO.builder()
                        .success(false)
                        .message("Invalid plan selected")
                        .build();
            }


            // ---------------------------------------------------------
            // 7. Add credits
            // ---------------------------------------------------------
            userCreditsService.addCredits(
                    clerkId,
                    creditsToAdd,
                    plan
            );


            // ---------------------------------------------------------
            // 8. Mark transaction SUCCESS
            // ---------------------------------------------------------
            updateTransactionStatus(
                    clerkId,
                    request.getRazorpay_order_id(),
                    "SUCCESS",
                    request.getRazorpay_payment_id(),
                    creditsToAdd
            );


            // ---------------------------------------------------------
            // 9. Get updated credit balance
            // ---------------------------------------------------------
            int currentCredits =
                    userCreditsService
                            .getUserCredits(clerkId)
                            .getCredits();


            // ---------------------------------------------------------
            // 10. Return successful response
            // ---------------------------------------------------------
            return PaymentDTO.builder()
                    .planId(request.getPlanId())
                    .credits(currentCredits)
                    .success(true)
                    .message(
                            "Payment verified and credits added successfully"
                    )
                    .build();

        } catch (Exception e) {

            e.printStackTrace();

            try {

                if (request != null
                        && request.getRazorpay_order_id() != null) {

                    updateTransactionStatus(
                            getCurrentClerkId(),
                            request.getRazorpay_order_id(),
                            "ERROR",
                            request.getRazorpay_payment_id(),
                            null
                    );
                }

            } catch (Exception ignored) {
                // Do not hide the original exception.
            }

            return PaymentDTO.builder()
                    .success(false)
                    .message(
                            "Error verifying payment: "
                                    + e.getMessage()
                    )
                    .build();
        }
    }


    /**
     * Update transaction status.
     *
     * The transaction must belong to the currently authenticated
     * Clerk user.
     */
    private void updateTransactionStatus(
            String clerkId,
            String razorpayOrderId,
            String status,
            String razorpayPaymentId,
            Integer creditsToAdd) {

        paymentTransactionRepository
                .findAll()
                .stream()
                .filter(transaction ->
                        transaction.getClerkId() != null
                                && transaction.getClerkId()
                                .equals(clerkId)
                                && transaction.getOrderId() != null
                                && transaction.getOrderId()
                                .equals(razorpayOrderId)
                )
                .findFirst()
                .map(transaction -> {

                    transaction.setStatus(status);

                    transaction.setPaymentId(
                            razorpayPaymentId
                    );

                    if (creditsToAdd != null) {

                        transaction.setCreditsAdded(
                                creditsToAdd
                        );
                    }

                    return paymentTransactionRepository.save(
                            transaction
                    );
                })
                .orElse(null);
    }


    /**
     * Generate HMAC SHA256 signature
     * for Razorpay payment verification.
     */
    private String generateHmacSha256Signature(
            String data,
            String secret)
            throws NoSuchAlgorithmException,
            InvalidKeyException {

        SecretKeySpec secretKey =
                new SecretKeySpec(
                        secret.getBytes(StandardCharsets.UTF_8),
                        "HmacSHA256"
                );

        Mac mac =
                Mac.getInstance("HmacSHA256");

        mac.init(secretKey);

        byte[] hmacData =
                mac.doFinal(
                        data.getBytes(StandardCharsets.UTF_8)
                );

        return toHexString(hmacData);
    }


    /**
     * Convert bytes to hexadecimal string.
     */
    private String toHexString(byte[] bytes) {

        Formatter formatter =
                new Formatter();

        for (byte b : bytes) {
            formatter.format(
                    "%02x",
                    b
            );
        }

        String result =
                formatter.toString();

        formatter.close();

        return result;
    }
}