package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.NotFoundException;
import com.openclassrooms.starterjwt.models.Teacher;
import com.openclassrooms.starterjwt.repository.TeacherRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class TeacherServiceTest {

    @Mock
    private TeacherRepository teacherRepository;

    @InjectMocks
    private TeacherService teacherService;

    private Teacher buildTeacher(Long id, String firstName, String lastName) {
        return Teacher.builder().id(id).firstName(firstName).lastName(lastName).build();
    }

    @Test
    @DisplayName("findAll() renvoie tous les enseignants du repository")
    void findAll_shouldReturnAllTeachers() {
        List<Teacher> teachers = List.of(buildTeacher(1L, "Margot", "Delahaye"), buildTeacher(2L, "Hélène", "Thiercelin"));
        when(teacherRepository.findAll()).thenReturn(teachers);

        List<Teacher> result = teacherService.findAll();

        assertThat(result).hasSize(2).containsExactlyElementsOf(teachers);
    }

    @Test
    @DisplayName("findById() renvoie l'enseignant quand il existe")
    void findById_shouldReturnTeacher_whenItExists() {
        Teacher teacher = buildTeacher(1L, "Margot", "Delahaye");
        when(teacherRepository.findById(1L)).thenReturn(Optional.of(teacher));

        Teacher result = teacherService.findById(1L);

        assertThat(result).isEqualTo(teacher);
        assertThat(result.getFirstName()).isEqualTo("Margot");
    }

    @Test
    @DisplayName("findById() lève NotFoundException quand l'enseignant n'existe pas")
    void findById_shouldThrowNotFound_whenTeacherDoesNotExist() {
        when(teacherRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> teacherService.findById(99L))
                .isInstanceOf(NotFoundException.class)
                .hasMessage("Teacher not found with id: 99");
    }
}
