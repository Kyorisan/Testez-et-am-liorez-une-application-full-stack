package com.openclassrooms.starterjwt.controller;

import com.openclassrooms.starterjwt.IntegrationTestSupport;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.models.Teacher;
import com.openclassrooms.starterjwt.models.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.contains;
import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.notNullValue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SessionControllerIntegrationTest extends IntegrationTestSupport {

    private User admin;
    private User john;
    private Teacher teacher;
    private Teacher freeTeacher;
    private Session morning;

    @BeforeEach
    void setUp() {
        admin = saveUser("yoga@studio.com", true);
        john = saveUser("john@doe.com", false);
        teacher = saveTeacher("Margot", "Delahaye");
        Teacher otherTeacher = saveTeacher("Hélène", "Thiercelin");
        freeTeacher = saveTeacher("Julie", "Martin");
        morning = saveSession("Morning yoga", teacher, admin);
        saveSession("Evening stretch", otherTeacher);
    }

    private String sessionJson(String name, Teacher sessionTeacher) throws Exception {
        Map<String, Object> body = new HashMap<>();
        body.put("name", name);
        body.put("date", "2026-12-24");
        body.put("teacher_id", sessionTeacher.getId());
        body.put("description", "A festive session");
        body.put("users", List.of());
        return objectMapper.writeValueAsString(body);
    }

    @Test
    @DisplayName("GET /api/session renvoie toutes les sessions")
    void findAll_shouldReturnAllSessions() throws Exception {
        mockMvc.perform(get("/api/session").header("Authorization", bearer(john)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].name").value("Morning yoga"))
                .andExpect(jsonPath("$[1].name").value("Evening stretch"));
    }

    @Test
    @DisplayName("GET /api/session/{id} renvoie la session avec son enseignant et ses participants")
    void findById_shouldReturnSession() throws Exception {
        mockMvc.perform(get("/api/session/{id}", morning.getId()).header("Authorization", bearer(john)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Morning yoga"))
                .andExpect(jsonPath("$.teacher_id").value(teacher.getId()))
                .andExpect(jsonPath("$.users", contains(admin.getId().intValue())));
    }

    @Test
    @DisplayName("GET /api/session/{id} renvoie 404 quand la session n'existe pas")
    void findById_shouldReturn404_whenSessionDoesNotExist() throws Exception {
        mockMvc.perform(get("/api/session/{id}", 9999).header("Authorization", bearer(john)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Session not found with id: 9999"));
    }

    @Test
    @DisplayName("GET /api/session renvoie 401 sans token")
    void findAll_shouldReturn401_withoutToken() throws Exception {
        mockMvc.perform(get("/api/session"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    @DisplayName("POST /api/session crée la session")
    void create_shouldCreateSession() throws Exception {
        mockMvc.perform(post("/api/session")
                        .header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sessionJson("Christmas yoga", freeTeacher)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id", notNullValue()))
                .andExpect(jsonPath("$.name").value("Christmas yoga"))
                .andExpect(jsonPath("$.teacher_id").value(freeTeacher.getId()));

        assertThat(sessionRepository.findAll()).extracting(Session::getName).contains("Christmas yoga");
    }

    @Test
    @DisplayName("POST /api/session renvoie 400 quand le nom est manquant")
    void create_shouldReturn400_whenNameIsMissing() throws Exception {
        mockMvc.perform(post("/api/session")
                        .header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sessionJson("", freeTeacher)))
                .andExpect(status().isBadRequest());

        assertThat(sessionRepository.findAll()).hasSize(2);
    }

    @Test
    @DisplayName("PUT /api/session/{id} modifie la session")
    void update_shouldUpdateSession() throws Exception {
        mockMvc.perform(put("/api/session/{id}", morning.getId())
                        .header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sessionJson("Morning yoga (updated)", teacher)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(morning.getId()))
                .andExpect(jsonPath("$.name").value("Morning yoga (updated)"));

        assertThat(sessionRepository.findById(morning.getId()).orElseThrow().getName())
                .isEqualTo("Morning yoga (updated)");
    }

    @Test
    @DisplayName("PUT /api/session/{id} renvoie 404 quand la session n'existe pas")
    void update_shouldReturn404_whenSessionDoesNotExist() throws Exception {
        mockMvc.perform(put("/api/session/{id}", 9999)
                        .header("Authorization", bearer(admin))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(sessionJson("Ghost session", teacher)))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("DELETE /api/session/{id} supprime la session")
    void delete_shouldDeleteSession() throws Exception {
        mockMvc.perform(delete("/api/session/{id}", morning.getId()).header("Authorization", bearer(admin)))
                .andExpect(status().isOk());

        assertThat(sessionRepository.findById(morning.getId())).isEmpty();
    }

    @Test
    @DisplayName("DELETE /api/session/{id} renvoie 404 quand la session n'existe pas")
    void delete_shouldReturn404_whenSessionDoesNotExist() throws Exception {
        mockMvc.perform(delete("/api/session/{id}", 9999).header("Authorization", bearer(admin)))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("POST /api/session/{id}/participate/{userId} inscrit l'utilisateur")
    void participate_shouldAddUser() throws Exception {
        mockMvc.perform(post("/api/session/{id}/participate/{userId}", morning.getId(), john.getId())
                        .header("Authorization", bearer(john)))
                .andExpect(status().isOk());

        assertThat(sessionRepository.findById(morning.getId()).orElseThrow().getUsers())
                .extracting(User::getId)
                .contains(john.getId());
    }

    @Test
    @DisplayName("POST /api/session/{id}/participate/{userId} renvoie 400 quand l'utilisateur participe déjà")
    void participate_shouldReturn400_whenUserAlreadyParticipates() throws Exception {
        mockMvc.perform(post("/api/session/{id}/participate/{userId}", morning.getId(), admin.getId())
                        .header("Authorization", bearer(admin)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("DELETE /api/session/{id}/participate/{userId} désinscrit l'utilisateur")
    void noLongerParticipate_shouldRemoveUser() throws Exception {
        mockMvc.perform(delete("/api/session/{id}/participate/{userId}", morning.getId(), admin.getId())
                        .header("Authorization", bearer(admin)))
                .andExpect(status().isOk());

        assertThat(sessionRepository.findById(morning.getId()).orElseThrow().getUsers()).isEmpty();
    }

    @Test
    @DisplayName("DELETE /api/session/{id}/participate/{userId} renvoie 400 quand l'utilisateur ne participe pas")
    void noLongerParticipate_shouldReturn400_whenUserDoesNotParticipate() throws Exception {
        mockMvc.perform(delete("/api/session/{id}/participate/{userId}", morning.getId(), john.getId())
                        .header("Authorization", bearer(john)))
                .andExpect(status().isBadRequest());
    }
}
