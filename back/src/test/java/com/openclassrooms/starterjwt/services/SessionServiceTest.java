package com.openclassrooms.starterjwt.services;

import com.openclassrooms.starterjwt.exception.BadRequestException;
import com.openclassrooms.starterjwt.exception.NotFoundException;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.SessionRepository;
import com.openclassrooms.starterjwt.repository.UserRepository;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SessionServiceTest {

    @Mock
    private SessionRepository sessionRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private SessionService sessionService;

    private User buildUser(Long id) {
        return User.builder()
                .id(id)
                .email("user" + id + "@test.com")
                .firstName("First")
                .lastName("Last")
                .password("encoded-password")
                .admin(false)
                .build();
    }

    private Session buildSession(Long id, User... participants) {
        return Session.builder()
                .id(id)
                .name("Morning yoga")
                .date(new Date())
                .description("A gentle session")
                .users(new ArrayList<>(List.of(participants)))
                .build();
    }

    @Nested
    @DisplayName("Lecture")
    class Read {

        @Test
        @DisplayName("findAll() renvoie toutes les sessions")
        void findAll_shouldReturnAllSessions() {
            List<Session> sessions = List.of(buildSession(1L), buildSession(2L));
            when(sessionRepository.findAll()).thenReturn(sessions);

            assertThat(sessionService.findAll()).hasSize(2).containsExactlyElementsOf(sessions);
        }

        @Test
        @DisplayName("getById() renvoie la session quand elle existe")
        void getById_shouldReturnSession_whenItExists() {
            Session session = buildSession(1L);
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(session));

            assertThat(sessionService.getById(1L)).isEqualTo(session);
        }

        @Test
        @DisplayName("getById() lève NotFoundException quand la session n'existe pas")
        void getById_shouldThrowNotFound_whenSessionDoesNotExist() {
            when(sessionRepository.findById(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> sessionService.getById(99L))
                    .isInstanceOf(NotFoundException.class)
                    .hasMessage("Session not found with id: 99");
        }
    }

    @Nested
    @DisplayName("Création, modification, suppression")
    class Write {

        @Test
        @DisplayName("create() enregistre et renvoie la session")
        void create_shouldSaveSession() {
            Session session = buildSession(null);
            Session saved = buildSession(1L);
            when(sessionRepository.save(session)).thenReturn(saved);

            assertThat(sessionService.create(session)).isEqualTo(saved);
        }

        @Test
        @DisplayName("update() force l'id de l'URL et enregistre la session")
        void update_shouldSetIdAndSave_whenSessionExists() {
            Session updated = buildSession(null);
            updated.setName("New name");
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(buildSession(1L)));
            when(sessionRepository.save(updated)).thenReturn(updated);

            Session result = sessionService.update(1L, updated);

            assertThat(result.getId()).isEqualTo(1L);
            assertThat(result.getName()).isEqualTo("New name");
            verify(sessionRepository).save(updated);
        }

        @Test
        @DisplayName("update() lève NotFoundException et n'enregistre rien quand la session n'existe pas")
        void update_shouldThrowNotFound_whenSessionDoesNotExist() {
            when(sessionRepository.findById(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> sessionService.update(99L, buildSession(null)))
                    .isInstanceOf(NotFoundException.class);
            verify(sessionRepository, never()).save(any(Session.class));
        }

        @Test
        @DisplayName("delete() supprime la session quand elle existe")
        void delete_shouldDeleteSession_whenItExists() {
            Session session = buildSession(1L);
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(session));

            sessionService.delete(1L);

            verify(sessionRepository).delete(session);
        }

        @Test
        @DisplayName("delete() lève NotFoundException quand la session n'existe pas")
        void delete_shouldThrowNotFound_whenSessionDoesNotExist() {
            when(sessionRepository.findById(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> sessionService.delete(99L)).isInstanceOf(NotFoundException.class);
            verify(sessionRepository, never()).delete(any(Session.class));
        }
    }

    @Nested
    @DisplayName("Participation")
    class Participation {

        @Test
        @DisplayName("participate() ajoute l'utilisateur à la session")
        void participate_shouldAddUser() {
            Session session = buildSession(1L, buildUser(3L));
            User user = buildUser(2L);
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(session));
            when(userRepository.findById(2L)).thenReturn(Optional.of(user));

            sessionService.participate(1L, 2L);

            assertThat(session.getUsers()).extracting(User::getId).containsExactly(3L, 2L);
            verify(sessionRepository).save(session);
        }

        @Test
        @DisplayName("participate() lève BadRequestException quand l'utilisateur participe déjà")
        void participate_shouldThrowBadRequest_whenUserAlreadyParticipates() {
            User user = buildUser(2L);
            Session session = buildSession(1L, user);
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(session));
            when(userRepository.findById(2L)).thenReturn(Optional.of(user));

            assertThatThrownBy(() -> sessionService.participate(1L, 2L))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessage("User 2 already participates in session 1");
            verify(sessionRepository, never()).save(any(Session.class));
        }

        @Test
        @DisplayName("participate() lève NotFoundException quand l'utilisateur n'existe pas")
        void participate_shouldThrowNotFound_whenUserDoesNotExist() {
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(buildSession(1L)));
            when(userRepository.findById(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> sessionService.participate(1L, 99L))
                    .isInstanceOf(NotFoundException.class)
                    .hasMessage("User not found with id: 99");
        }

        @Test
        @DisplayName("participate() lève NotFoundException quand la session n'existe pas")
        void participate_shouldThrowNotFound_whenSessionDoesNotExist() {
            when(sessionRepository.findById(99L)).thenReturn(Optional.empty());

            assertThatThrownBy(() -> sessionService.participate(99L, 2L)).isInstanceOf(NotFoundException.class);
        }

        @Test
        @DisplayName("noLongerParticipate() retire l'utilisateur de la session")
        void noLongerParticipate_shouldRemoveUser() {
            Session session = buildSession(1L, buildUser(2L), buildUser(3L));
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(session));

            sessionService.noLongerParticipate(1L, 2L);

            assertThat(session.getUsers()).extracting(User::getId).containsExactly(3L);
            verify(sessionRepository).save(session);
        }

        @Test
        @DisplayName("noLongerParticipate() lève BadRequestException quand l'utilisateur ne participe pas")
        void noLongerParticipate_shouldThrowBadRequest_whenUserDoesNotParticipate() {
            Session session = buildSession(1L, buildUser(3L));
            when(sessionRepository.findById(1L)).thenReturn(Optional.of(session));

            assertThatThrownBy(() -> sessionService.noLongerParticipate(1L, 2L))
                    .isInstanceOf(BadRequestException.class)
                    .hasMessage("User 2 does not participate in session 1");
            verify(sessionRepository, never()).save(any(Session.class));
        }
    }
}
