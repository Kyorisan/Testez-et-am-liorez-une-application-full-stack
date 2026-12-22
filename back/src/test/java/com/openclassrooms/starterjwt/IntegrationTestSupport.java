package com.openclassrooms.starterjwt;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.openclassrooms.starterjwt.models.Session;
import com.openclassrooms.starterjwt.models.Teacher;
import com.openclassrooms.starterjwt.models.User;
import com.openclassrooms.starterjwt.repository.SessionRepository;
import com.openclassrooms.starterjwt.repository.TeacherRepository;
import com.openclassrooms.starterjwt.repository.UserRepository;
import com.openclassrooms.starterjwt.security.jwt.JwtUtils;
import com.openclassrooms.starterjwt.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Date;
import java.util.List;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
public abstract class IntegrationTestSupport {

    protected static final String PASSWORD = "test!1234";

    @Autowired
    protected MockMvc mockMvc;

    @Autowired
    protected ObjectMapper objectMapper;

    @Autowired
    protected UserRepository userRepository;

    @Autowired
    protected TeacherRepository teacherRepository;

    @Autowired
    protected SessionRepository sessionRepository;

    @Autowired
    protected PasswordEncoder passwordEncoder;

    @Autowired
    protected JwtUtils jwtUtils;

    protected User saveUser(String email, boolean admin) {
        return userRepository.save(new User(email, "Doe", "John", passwordEncoder.encode(PASSWORD), admin));
    }

    protected Teacher saveTeacher(String firstName, String lastName) {
        return teacherRepository.save(Teacher.builder().firstName(firstName).lastName(lastName).build());
    }

    protected Session saveSession(String name, Teacher teacher, User... participants) {
        return sessionRepository.save(Session.builder()
                .name(name)
                .date(new Date())
                .description("Description of " + name)
                .teacher(teacher)
                .users(new ArrayList<>(List.of(participants)))
                .build());
    }

    protected String bearer(User user) {
        UserDetailsImpl userDetails = UserDetailsImpl.builder().id(user.getId()).username(user.getEmail()).build();
        String token = jwtUtils.generateJwtToken(
                new UsernamePasswordAuthenticationToken(userDetails, null, userDetails.getAuthorities()));
        return "Bearer " + token;
    }
}
