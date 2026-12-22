package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.NotFoundException;
import com.openclassrooms.starterjwt.exception.UnauthorizedException;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceTest {

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private UserService userService;

    private User buildUser() {
        return User.builder()
                .id(1L)
                .email("john@doe.com")
                .firstName("John")
                .lastName("Doe")
                .password("encoded-password")
                .admin(false)
                .build();
    }

    @Test
    @DisplayName("findById() renvoie l'utilisateur quand il existe")
    void findById_shouldReturnUser_whenItExists() {
        User user = buildUser();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        User result = userService.findById(1L);

        assertThat(result).isEqualTo(user);
        assertThat(result.getEmail()).isEqualTo("john@doe.com");
    }

    @Test
    @DisplayName("findById() lève NotFoundException quand l'utilisateur n'existe pas")
    void findById_shouldThrowNotFound_whenUserDoesNotExist() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.findById(99L))
                .isInstanceOf(NotFoundException.class)
                .hasMessage("User not found with id: 99");
    }

    @Test
    @DisplayName("delete() supprime le compte quand c'est celui de l'utilisateur connecté")
    void delete_shouldDeleteUser_whenItIsTheAuthenticatedUser() {
        User user = buildUser();
        when(userRepository.findById(1L)).thenReturn(Optional.of(user));

        userService.delete(1L, "john@doe.com");

        verify(userRepository).delete(user);
    }

    @Test
    @DisplayName("delete() lève UnauthorizedException quand on supprime le compte d'un autre")
    void delete_shouldThrowUnauthorized_whenItIsAnotherUser() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(buildUser()));

        assertThatThrownBy(() -> userService.delete(1L, "someone@else.com"))
                .isInstanceOf(UnauthorizedException.class)
                .hasMessage("You can only delete your own account");
        verify(userRepository, never()).delete(any(User.class));
    }

    @Test
    @DisplayName("delete() lève NotFoundException quand l'utilisateur n'existe pas")
    void delete_shouldThrowNotFound_whenUserDoesNotExist() {
        when(userRepository.findById(99L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.delete(99L, "john@doe.com"))
                .isInstanceOf(NotFoundException.class);
        verify(userRepository, never()).delete(any(User.class));
    }
}
