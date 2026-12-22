package com.openclassrooms.starterjwt.controller;

import com.openclassrooms.starterjwt.IntegrationTestSupport;
import com.openclassrooms.starterjwt.models.User;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.emptyString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class AuthControllerIntegrationTest extends IntegrationTestSupport {

    private String json(Map<String, Object> body) throws Exception {
        return objectMapper.writeValueAsString(body);
    }

    private Map<String, Object> signup(String email, String password) {
        return Map.of("email", email, "firstName", "John", "lastName", "Doe", "password", password);
    }

    @Test
    @DisplayName("POST /api/auth/login connecte un admin et renvoie son token")
    void login_shouldReturnToken_forAnAdmin() throws Exception {
        User admin = saveUser("yoga@studio.com", true);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", "yoga@studio.com", "password", PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value(not(emptyString())))
                .andExpect(jsonPath("$.type").value("Bearer"))
                .andExpect(jsonPath("$.id").value(admin.getId()))
                .andExpect(jsonPath("$.username").value("yoga@studio.com"))
                .andExpect(jsonPath("$.admin").value(true));
    }

    @Test
    @DisplayName("POST /api/auth/login renvoie 401 avec un mauvais mot de passe")
    void login_shouldReturn401_withAWrongPassword() throws Exception {
        saveUser("yoga@studio.com", true);

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", "yoga@studio.com", "password", "wrong-password"))))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("Bad credentials"));
    }

    @Test
    @DisplayName("POST /api/auth/login renvoie 401 avec un email inconnu")
    void login_shouldReturn401_withAnUnknownEmail() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", "unknown@test.com", "password", PASSWORD))))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST /api/auth/login renvoie 400 quand le mot de passe est manquant")
    void login_shouldReturn400_whenPasswordIsMissing() throws Exception {
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", "yoga@studio.com"))))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("POST /api/auth/register crée le compte avec un mot de passe chiffré")
    void register_shouldCreateAccount() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(signup("new@user.com", PASSWORD))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.message").value("User registered successfully!"));

        User saved = userRepository.findByEmail("new@user.com").orElseThrow();
        assertThat(saved.isAdmin()).isFalse();
        assertThat(saved.getPassword()).isNotEqualTo(PASSWORD);
        assertThat(passwordEncoder.matches(PASSWORD, saved.getPassword())).isTrue();
    }

    @Test
    @DisplayName("POST /api/auth/register renvoie 400 quand l'email est déjà utilisé")
    void register_shouldReturn400_whenEmailIsAlreadyTaken() throws Exception {
        saveUser("yoga@studio.com", true);

        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(signup("yoga@studio.com", PASSWORD))))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Error: Email is already taken!"));
    }

    @Test
    @DisplayName("POST /api/auth/register renvoie 400 quand le mot de passe est trop court")
    void register_shouldReturn400_whenPasswordIsTooShort() throws Exception {
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(signup("new@user.com", "abc"))))
                .andExpect(status().isBadRequest());

        assertThat(userRepository.existsByEmail("new@user.com")).isFalse();
    }
}
