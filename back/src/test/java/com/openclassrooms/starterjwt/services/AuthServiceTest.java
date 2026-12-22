package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.BadRequestException;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.payload.request.LoginRequest;
import com.openclassrooms.starterjwt.payload.request.SignupRequest;
import com.openclassrooms.starterjwt.payload.response.JwtResponse;
import com.openclassrooms.starterjwt.repository.UserRepository;
import com.openclassrooms.starterjwt.security.jwt.JwtUtils;
import com.openclassrooms.starterjwt.security.services.UserDetailsImpl;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AuthenticationManager authenticationManager;

    @Mock
    private JwtUtils jwtUtils;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private AuthService authService;

    @AfterEach
    void clearSecurityContext() {
        SecurityContextHolder.clearContext();
    }

    private Authentication authenticatedAs(String email) {
        UserDetailsImpl userDetails = UserDetailsImpl.builder()
                .id(1L)
                .username(email)
                .firstName("Admin")
                .lastName("Admin")
                .password("encoded-password")
                .build();
        return new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities());
    }

    private LoginRequest loginRequest(String email, String password) {
        LoginRequest request = new LoginRequest();
        request.setEmail(email);
        request.setPassword(password);
        return request;
    }

    @Test
    @DisplayName("login() renvoie le token et le rôle admin de l'utilisateur")
    void login_shouldReturnJwtResponse_withAdminFlag() {
        Authentication authentication = authenticatedAs("yoga@studio.com");
        User admin = new User("yoga@studio.com", "Admin", "Admin", "encoded-password", true);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(authentication);
        when(jwtUtils.generateJwtToken(authentication)).thenReturn("jwt-token");
        when(userRepository.findByEmail("yoga@studio.com")).thenReturn(Optional.of(admin));

        JwtResponse response = authService.login(loginRequest("yoga@studio.com", "test!1234"));

        assertThat(response.getToken()).isEqualTo("jwt-token");
        assertThat(response.getType()).isEqualTo("Bearer");
        assertThat(response.getId()).isEqualTo(1L);
        assertThat(response.getUsername()).isEqualTo("yoga@studio.com");
        assertThat(response.getAdmin()).isTrue();
        assertThat(SecurityContextHolder.getContext().getAuthentication()).isEqualTo(authentication);
    }

    @Test
    @DisplayName("login() renvoie admin = false quand l'utilisateur n'est pas admin")
    void login_shouldReturnNonAdmin_whenUserIsNotAdmin() {
        Authentication authentication = authenticatedAs("john@doe.com");
        User user = new User("john@doe.com", "Doe", "John", "encoded-password", false);
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class))).thenReturn(authentication);
        when(jwtUtils.generateJwtToken(authentication)).thenReturn("jwt-token");
        when(userRepository.findByEmail("john@doe.com")).thenReturn(Optional.of(user));

        JwtResponse response = authService.login(loginRequest("john@doe.com", "test!1234"));

        assertThat(response.getAdmin()).isFalse();
    }

    @Test
    @DisplayName("login() laisse remonter l'erreur quand les identifiants sont faux")
    void login_shouldPropagateException_whenCredentialsAreWrong() {
        when(authenticationManager.authenticate(any(UsernamePasswordAuthenticationToken.class)))
                .thenThrow(new BadCredentialsException("Bad credentials"));

        assertThatThrownBy(() -> authService.login(loginRequest("yoga@studio.com", "wrong")))
                .isInstanceOf(BadCredentialsException.class);
        verify(jwtUtils, never()).generateJwtToken(any());
    }

    @Test
    @DisplayName("register() enregistre un utilisateur non admin avec le mot de passe encodé")
    void register_shouldSaveNewUser_withEncodedPassword() {
        SignupRequest request = new SignupRequest();
        request.setEmail("john@doe.com");
        request.setFirstName("John");
        request.setLastName("Doe");
        request.setPassword("test!1234");
        when(userRepository.existsByEmail("john@doe.com")).thenReturn(false);
        when(passwordEncoder.encode("test!1234")).thenReturn("encoded-password");

        authService.register(request);

        ArgumentCaptor<User> captor = ArgumentCaptor.forClass(User.class);
        verify(userRepository).save(captor.capture());
        User saved = captor.getValue();
        assertThat(saved.getEmail()).isEqualTo("john@doe.com");
        assertThat(saved.getFirstName()).isEqualTo("John");
        assertThat(saved.getLastName()).isEqualTo("Doe");
        assertThat(saved.getPassword()).isEqualTo("encoded-password");
        assertThat(saved.isAdmin()).isFalse();
    }

    @Test
    @DisplayName("register() lève BadRequestException quand l'email est déjà utilisé")
    void register_shouldThrowBadRequest_whenEmailIsAlreadyTaken() {
        SignupRequest request = new SignupRequest();
        request.setEmail("yoga@studio.com");
        when(userRepository.existsByEmail("yoga@studio.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(request))
                .isInstanceOf(BadRequestException.class)
                .hasMessage("Error: Email is already taken!");
        verify(userRepository, never()).save(any(User.class));
    }
}
