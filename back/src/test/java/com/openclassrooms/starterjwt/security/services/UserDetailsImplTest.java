package com.openclassrooms.starterjwt.security.services;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;

class UserDetailsImplTest {

    private UserDetailsImpl userWithId(Long id) {
        return UserDetailsImpl.builder()
                .id(id)
                .username("user" + id + "@test.com")
                .firstName("John")
                .lastName("Doe")
                .admin(false)
                .password("encoded-password")
                .build();
    }

    @Test
    @DisplayName("Deux UserDetailsImpl avec le même id sont égaux")
    void equals_shouldBeTrue_forTheSameId() {
        assertThat(userWithId(1L)).isEqualTo(userWithId(1L));
    }

    @Test
    @DisplayName("Deux UserDetailsImpl avec des id différents ne sont pas égaux")
    void equals_shouldBeFalse_forDifferentIds() {
        assertThat(userWithId(1L)).isNotEqualTo(userWithId(2L));
    }

    @Test
    @DisplayName("Un UserDetailsImpl n'est jamais égal à null")
    void equals_shouldBeFalse_forNull() {
        assertThat(userWithId(1L).equals(null)).isFalse();
    }

    @Test
    @DisplayName("Le compte est actif, sans rôle particulier")
    void accountFlags_shouldAllowAuthentication() {
        UserDetailsImpl user = userWithId(1L);

        assertThat(user.getAuthorities()).isEmpty();
        assertThat(user.isAccountNonExpired()).isTrue();
        assertThat(user.isAccountNonLocked()).isTrue();
        assertThat(user.isCredentialsNonExpired()).isTrue();
        assertThat(user.isEnabled()).isTrue();
    }
}
