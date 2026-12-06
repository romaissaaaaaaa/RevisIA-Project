
package com.revisia.backend.auth;

import com.revisia.backend.entity.User;
import com.revisia.backend.entity.enums.UserRole;
import com.revisia.backend.repository.UserRepository;
import com.revisia.backend.security.JwtService;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;

import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.server.ResponseStatusException;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthControllerTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    private AuthController authController;

    @BeforeEach
    void setUp() {
        authController = new AuthController(
                userRepository,
                passwordEncoder,
                jwtService);

        ReflectionTestUtils.setField(
                authController,
                "jwtExpiration",
                86400000L);
    }

    @Test
    void registerShouldCreateStudentAndReturnToken() {

        var request = new AuthController.RegisterRequest(
                "Romaissa",
                "Merah",
                "ROMAISSA@example.com",
                "Password123",
                "Password123");

        when(userRepository.existsByEmail("romaissa@example.com"))
                .thenReturn(false);

        when(passwordEncoder.encode("Password123"))
                .thenReturn("hashedPassword");

        when(userRepository.save(any(User.class)))
                .thenAnswer(invocation -> {
                    User user = invocation.getArgument(0);
                    user.setId(1L);
                    return user;
                });

        when(jwtService.generateToken("romaissa@example.com"))
                .thenReturn("test-jwt-token");

        var response = authController.register(request);

        assertEquals(HttpStatus.CREATED, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("test-jwt-token", response.getBody().token());
        assertEquals("Bearer", response.getBody().tokenType());
        assertEquals("STUDENT", response.getBody().user().role());
        assertEquals("romaissa@example.com", response.getBody().user().email());

        verify(passwordEncoder).encode("Password123");
        verify(userRepository).save(any(User.class));
    }

    @Test
    void registerShouldRejectDuplicateEmail() {

        var request = new AuthController.RegisterRequest(
                "Romaissa",
                "Merah",
                "romaissa@example.com",
                "Password123",
                "Password123");

        when(userRepository.existsByEmail("romaissa@example.com"))
                .thenReturn(true);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authController.register(request));

        assertEquals(HttpStatus.CONFLICT, exception.getStatusCode());

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void registerShouldRejectDifferentPasswords() {

        var request = new AuthController.RegisterRequest(
                "Romaissa",
                "Merah",
                "romaissa@example.com",
                "Password123",
                "Different123");

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authController.register(request));

        assertEquals(HttpStatus.BAD_REQUEST, exception.getStatusCode());

        verify(userRepository, never()).save(any(User.class));
    }

    @Test
    void loginShouldReturnTokenWithValidCredentials() {

        User user = new User();
        user.setId(1L);
        user.setFirstName("Romaissa");
        user.setLastName("Merah");
        user.setEmail("romaissa@example.com");
        user.setPasswordHash("hashedPassword");
        user.setRole(UserRole.TEACHER);

        var request = new AuthController.LoginRequest(
                "ROMAISSA@example.com",
                "Password123");

        when(userRepository.findByEmail("romaissa@example.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("Password123", "hashedPassword"))
                .thenReturn(true);

        when(jwtService.generateToken("romaissa@example.com"))
                .thenReturn("test-jwt-token");

        var response = authController.login(request);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("test-jwt-token", response.getBody().token());
        assertEquals("romaissa@example.com", response.getBody().user().email());
    }

    @Test
    void loginShouldRejectUnknownEmail() {

        var request = new AuthController.LoginRequest(
                "unknown@example.com",
                "Password123");

        when(userRepository.findByEmail("unknown@example.com"))
                .thenReturn(Optional.empty());

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authController.login(request));

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void loginShouldRejectWrongPassword() {

        User user = new User();
        user.setEmail("romaissa@example.com");
        user.setPasswordHash("hashedPassword");
        user.setRole(UserRole.TEACHER);

        var request = new AuthController.LoginRequest(
                "romaissa@example.com",
                "WrongPassword");

        when(userRepository.findByEmail("romaissa@example.com"))
                .thenReturn(Optional.of(user));

        when(passwordEncoder.matches("WrongPassword", "hashedPassword"))
                .thenReturn(false);

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authController.login(request));

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }

    @Test
    void getCurrentUserShouldReturnAuthenticatedUser() {

        User user = new User();
        user.setId(1L);
        user.setFirstName("Romaissa");
        user.setLastName("Merah");
        user.setEmail("romaissa@example.com");
        user.setRole(UserRole.TEACHER);

        var response = authController.getCurrentUser(user);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertEquals("romaissa@example.com", response.getBody().email());
        assertEquals("TEACHER", response.getBody().role());
    }

    @Test
    void getCurrentUserShouldRejectNullUser() {

        ResponseStatusException exception = assertThrows(
                ResponseStatusException.class,
                () -> authController.getCurrentUser(null));

        assertEquals(HttpStatus.UNAUTHORIZED, exception.getStatusCode());
    }
}
