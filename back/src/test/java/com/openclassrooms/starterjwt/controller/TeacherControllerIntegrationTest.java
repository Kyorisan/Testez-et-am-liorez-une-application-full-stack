package com.openclassrooms.starterjwt.controller;

import com.openclassrooms.starterjwt.IntegrationTestSupport;
import com.openclassrooms.starterjwt.models.Teacher;
import com.openclassrooms.starterjwt.models.User;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class TeacherControllerIntegrationTest extends IntegrationTestSupport {

    private User user;
    private Teacher margot;

    @BeforeEach
    void setUp() {
        user = saveUser("john@doe.com", false);
        margot = saveTeacher("Margot", "Delahaye");
        saveTeacher("Hélène", "Thiercelin");
    }

    @Test
    @DisplayName("GET /api/teacher renvoie tous les enseignants")
    void findAll_shouldReturnAllTeachers() throws Exception {
        mockMvc.perform(get("/api/teacher").header("Authorization", bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].firstName").value("Margot"))
                .andExpect(jsonPath("$[1].lastName").value("Thiercelin"));
    }

    @Test
    @DisplayName("GET /api/teacher/{id} renvoie l'enseignant demandé")
    void findById_shouldReturnTeacher() throws Exception {
        mockMvc.perform(get("/api/teacher/{id}", margot.getId()).header("Authorization", bearer(user)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.id").value(margot.getId()))
                .andExpect(jsonPath("$.firstName").value("Margot"))
                .andExpect(jsonPath("$.lastName").value("Delahaye"));
    }

    @Test
    @DisplayName("GET /api/teacher/{id} renvoie 404 quand l'enseignant n'existe pas")
    void findById_shouldReturn404_whenTeacherDoesNotExist() throws Exception {
        mockMvc.perform(get("/api/teacher/{id}", 9999).header("Authorization", bearer(user)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("Teacher not found with id: 9999"));
    }

    @Test
    @DisplayName("GET /api/teacher renvoie 401 sans token")
    void findAll_shouldReturn401_withoutToken() throws Exception {
        mockMvc.perform(get("/api/teacher"))
                .andExpect(status().isUnauthorized());
    }
}
