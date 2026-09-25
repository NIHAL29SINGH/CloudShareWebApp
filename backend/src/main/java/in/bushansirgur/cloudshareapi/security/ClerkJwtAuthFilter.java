package in.bushansirgur.cloudshareapi.security;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.security.PublicKey;
import java.util.Base64;
import java.util.Collections;

@Slf4j
@Component
@RequiredArgsConstructor
public class ClerkJwtAuthFilter extends OncePerRequestFilter {

    @Value("${clerk.issuer}")
    private String clerkIssuer;

    private final ClerkJwksProvider jwksProvider;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String requestUri = request.getRequestURI();

        /*
         * Only these endpoints are public.
         *
         * /files/public/**  -> public file metadata
         * /webhooks/**      -> Clerk webhooks
         * /health           -> health check
         *
         * IMPORTANT:
         * /files/download/** is NOT public.
         * It requires a valid Clerk JWT.
         */
        if (requestUri.contains("/webhooks")
                || requestUri.contains("/public")
                || requestUri.contains("/health")) {

            filterChain.doFilter(request, response);
            return;
        }

        /*
         * Every other endpoint requires a Bearer JWT.
         */
        String authHeader =
                request.getHeader("Authorization");

        /*
         * Authorization header missing.
         */
        if (authHeader == null
                || !authHeader.startsWith("Bearer ")) {

            log.warn(
                    "Authorization header missing or invalid for request: {} {}",
                    request.getMethod(),
                    requestUri
            );

            response.sendError(
                    HttpServletResponse.SC_FORBIDDEN,
                    "Authorization header missing/invalid"
            );

            return;
        }

        try {

            String token =
                    authHeader.substring(7);

            /*
             * Basic JWT format validation.
             */
            String[] chunks =
                    token.split("\\.");

            if (chunks.length != 3) {

                log.warn(
                        "Invalid JWT structure for request: {}",
                        requestUri
                );

                response.sendError(
                        HttpServletResponse.SC_FORBIDDEN,
                        "Invalid JWT token format"
                );

                return;
            }

            /*
             * Read JWT header.
             */
            String headerJson =
                    new String(
                            Base64.getUrlDecoder()
                                    .decode(chunks[0])
                    );

            ObjectMapper mapper =
                    new ObjectMapper();

            JsonNode headerNode =
                    mapper.readTree(headerJson);

            /*
             * Check kid.
             */
            if (!headerNode.has("kid")) {

                log.warn(
                        "JWT header does not contain kid"
                );

                response.sendError(
                        HttpServletResponse.SC_FORBIDDEN,
                        "Token header is missing kid"
                );

                return;
            }

            String kid =
                    headerNode
                            .get("kid")
                            .asText();

            log.debug(
                    "Validating Clerk JWT with kid: {}",
                    kid
            );

            /*
             * Get matching public key from Clerk JWKS.
             */
            PublicKey publicKey =
                    jwksProvider.getPublicKey(kid);

            if (publicKey == null) {

                throw new IllegalArgumentException(
                        "No public key found for kid: " + kid
                );
            }

            /*
             * Verify JWT signature and issuer.
             */
            Claims claims =
                    Jwts.parserBuilder()
                            .setSigningKey(publicKey)
                            .setAllowedClockSkewSeconds(60)
                            .requireIssuer(clerkIssuer)
                            .build()
                            .parseClaimsJws(token)
                            .getBody();

            /*
             * Clerk user ID.
             */
            String clerkId =
                    claims.getSubject();

            if (clerkId == null
                    || clerkId.isBlank()) {

                throw new IllegalArgumentException(
                        "JWT subject (sub) is missing"
                );
            }

            log.debug(
                    "Clerk JWT validated successfully for user: {}",
                    clerkId
            );

            /*
             * Create Spring Security authentication.
             */
            UsernamePasswordAuthenticationToken authenticationToken =
                    new UsernamePasswordAuthenticationToken(
                            clerkId,
                            null,
                            Collections.singletonList(
                                    new SimpleGrantedAuthority(
                                            "ROLE_ADMIN"
                                    )
                            )
                    );

            SecurityContextHolder
                    .getContext()
                    .setAuthentication(
                            authenticationToken
                    );

            /*
             * Continue request after successful authentication.
             */
            filterChain.doFilter(
                    request,
                    response
            );

        } catch (Exception e) {

            /*
             * Log backend error.
             *
             * The JWT itself is never logged.
             */
            log.error(
                    "Clerk JWT validation failed for {} {}: {}",
                    request.getMethod(),
                    requestUri,
                    e.getMessage(),
                    e
            );

            response.sendError(
                    HttpServletResponse.SC_FORBIDDEN,
                    "Invalid JWT token"
            );
        }
    }
}