package com.openclassrooms.starterjwt.security.jwt;

import com.openclassrooms.starterjwt.security.services.UserDetailsImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;

class JwtUtilsTest {

    private static final String SECRET = "cf83e1357eefb8bdf1542850d66d8007d620e4050b5715dc83f4a921d36ce9ce47d0d13c5d85f2b0ff8318d2877eec2f63b931bd47417a81a538327af927da3e";

    private JwtUtils jwtUtils;

    @BeforeEach
    void setUp() {
        jwtUtils = new JwtUtils();
        ReflectionTestUtils.setField(jwtUtils, "jwtSecret", SECRET);
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", 3_600_000);
    }

    private Authentication authenticationFor(String email) {
        UserDetailsImpl userDetails = UserDetailsImpl.builder().id(1L).username(email).build();
        return new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
    }

    @Test
    @DisplayName("Un token généré contient l'email de l'utilisateur")
    void generatedToken_shouldContainTheUsername() {
        String token = jwtUtils.generateJwtToken(authenticationFor("yoga@studio.com"));

        assertThat(token).isNotBlank();
        assertThat(jwtUtils.getUserNameFromJwtToken(token)).isEqualTo("yoga@studio.com");
    }

    @Test
    @DisplayName("validateJwtToken() accepte un token valide")
    void validateJwtToken_shouldReturnTrue_forAValidToken() {
        String token = jwtUtils.generateJwtToken(authenticationFor("yoga@studio.com"));

        assertThat(jwtUtils.validateJwtToken(token)).isTrue();
    }

    @Test
    @DisplayName("validateJwtToken() refuse un token mal formé")
    void validateJwtToken_shouldReturnFalse_forAMalformedToken() {
        assertThat(jwtUtils.validateJwtToken("not-a-jwt")).isFalse();
    }

    @Test
    @DisplayName("validateJwtToken() refuse un token expiré")
    void validateJwtToken_shouldReturnFalse_forAnExpiredToken() {
        ReflectionTestUtils.setField(jwtUtils, "jwtExpirationMs", -1_000);
        String expiredToken = jwtUtils.generateJwtToken(authenticationFor("yoga@studio.com"));

        assertThat(jwtUtils.validateJwtToken(expiredToken)).isFalse();
    }
}
