package com.openclassrooms.starterjwt.controller;

import com.openclassrooms.starterjwt.IntegrationTestSupport;
import com.openclassrooms.starterjwt.models.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class UserControllerIntegrationTest extends IntegrationTestSupport {

    private User john;
    private User admin;

    @BeforeEach
    void setUp() {
        john = saveUser("john@doe.com", false);
        admin = saveUser("yoga@studio.com", true);
    }

    @Test
    @DisplayName("GET /api/user/{id} renvoie l'utilisateur sans son mot de passe")
    void findById_shouldReturnUserWithoutPassword() throws Exception {
        mockMvc.perform(get("/api/user/{id}", john.getId()).header("Authorization", bearer(john)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(john.getId()))
                .andExpect(jsonPath("$.email").value("john@doe.com"))
                .andExpect(jsonPath("$.admin").value(false))
                .andExpect(jsonPath("$.password").doesNotExist());
    }

    @Test
    @DisplayName("GET /api/user/{id} renvoie 404 quand l'utilisateur n'existe pas")
    void findById_shouldReturn404_whenUserDoesNotExist() throws Exception {
        mockMvc.perform(get("/api/user/{id}", 9999).header("Authorization", bearer(john)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("User not found with id: 9999"));
    }

    @Test
    @DisplayName("GET /api/user/{id} renvoie 400 quand l'identifiant n'est pas un nombre")
    void findById_shouldReturn400_whenIdIsNotANumber() throws Exception {
        mockMvc.perform(get("/api/user/abc").header("Authorization", bearer(john)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").value("Invalid identifier format"));
    }

    @Test
    @DisplayName("DELETE /api/user/{id} supprime le compte de l'utilisateur connecté")
    void delete_shouldDeleteOwnAccount() throws Exception {
        mockMvc.perform(delete("/api/user/{id}", john.getId()).header("Authorization", bearer(john)))
                .andExpect(status().isOk());

        assertThat(userRepository.findById(john.getId())).isEmpty();
    }

    @Test
    @DisplayName("DELETE /api/user/{id} renvoie 401 quand on supprime le compte d'un autre")
    void delete_shouldReturn401_whenDeletingAnotherAccount() throws Exception {
        mockMvc.perform(delete("/api/user/{id}", admin.getId()).header("Authorization", bearer(john)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.message").value("You can only delete your own account"));

        assertThat(userRepository.findById(admin.getId())).isPresent();
    }

    @Test
    @DisplayName("Une requête avec un token invalide est refusée (401)")
    void request_shouldReturn401_withAnInvalidToken() throws Exception {
        mockMvc.perform(get("/api/user/{id}", john.getId()).header("Authorization", "Bearer invalid-token"))
                .andExpect(status().isUnauthorized());
    }
}
