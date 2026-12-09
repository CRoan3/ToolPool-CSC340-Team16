package com.csc340.toolpool.controller;

import com.csc340.toolpool.dto.LoginRequest;
import com.csc340.toolpool.dto.UserRegistrationRequest;
import com.csc340.toolpool.dto.UserResponse;
import com.csc340.toolpool.dto.UserStatusUpdateRequest;
import com.csc340.toolpool.dto.UserUpdateRequest;
import com.csc340.toolpool.entity.User;
import com.csc340.toolpool.service.AuthService;
import com.csc340.toolpool.service.ForbiddenException;
import com.csc340.toolpool.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

// Maps HTTP requests under /api/users to the user service.
// AuthService checks who is logged in (HTTP session) before admin-only actions.
@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;
    private final AuthService authService;

    public UserController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    // POST /api/users (issue #38) -> 201, 400 if invalid, 409 if email taken.
    // @Valid checks the rules on UserRegistrationRequest before this runs.
    // The new user is logged in right away (a session is started).
    @PostMapping
    public ResponseEntity<UserResponse> register(@Valid @RequestBody UserRegistrationRequest request,
            HttpServletRequest httpRequest) {
        UserResponse user = userService.register(request);
        authService.logIn(httpRequest, user.id());
        // 201 Created, with a Location header pointing at the new user.
        return ResponseEntity.created(URI.create("/api/users/" + user.id())).body(user);
    }

    // POST /api/users/login (issue #59) -> 200 with the user, 400 if a field is blank,
    // 401 if the email or password is wrong, 403 if the account is banned.
    // POST (not GET) so the password travels in the request body, never in the URL.
    // On success the server starts a session; the browser keeps its cookie automatically.
    @PostMapping("/login")
    public UserResponse login(@Valid @RequestBody LoginRequest request, HttpServletRequest httpRequest) {
        UserResponse user = userService.login(request);
        authService.logIn(httpRequest, user.id());
        return user;
    }

    // POST /api/users/logout -> 204. Ends the session (fine to call when already logged out).
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletRequest httpRequest) {
        authService.logOut(httpRequest);
        return ResponseEntity.noContent().build();
    }

    // GET /api/users/me -> 200 with the logged-in user, 401 if nobody is logged in,
    // 403 if the account was banned. Pages use this to know who is using them.
    @GetMapping("/me")
    public UserResponse currentUser(HttpServletRequest httpRequest) {
        return UserResponse.from(authService.requireLoggedIn(httpRequest));
    }

    // GET /api/users/{id} (issues #39, #65) -> 200, 404 if the id doesn't exist.
    // Anyone can view a profile, so renters can contact tool owners (Story 7).
    // @PathVariable takes the {id} part of the URL, e.g. /api/users/3 -> id = 3.
    @GetMapping("/{id}")
    public UserResponse getProfile(@PathVariable Long id) {
        return userService.getProfile(id);
    }

    // PUT /api/users/{id} (issues #39, #65) -> 200, 400 if invalid, 401 if not logged in,
    // 403 if it's someone else's profile, 404 if missing, 409 if email taken.
    // Users can only edit their own profile.
    @PutMapping("/{id}")
    public UserResponse updateProfile(@PathVariable Long id,
            @Valid @RequestBody UserUpdateRequest request, HttpServletRequest httpRequest) {
        User me = authService.requireLoggedIn(httpRequest);
        if (!me.getId().equals(id)) {
            throw new ForbiddenException("You can only edit your own profile.");
        }
        return userService.updateProfile(id, request);
    }

    // ----- Admin only: 401 if not logged in, 403 if not an ADMIN -----

    // GET /api/users (issue #40) -> 200. Optional ?accountStatus=ACTIVE or BANNED (400 if anything else).
    @GetMapping
    public List<UserResponse> listUsers(@RequestParam(required = false) String accountStatus,
            HttpServletRequest httpRequest) {
        authService.requireAdmin(httpRequest);
        return userService.listUsers(accountStatus);
    }

    // PUT /api/users/{id}/status (issue #40) -> 200, 400 if invalid status or banning yourself, 404 if missing.
    @PutMapping("/{id}/status")
    public UserResponse updateAccountStatus(@PathVariable Long id,
            @Valid @RequestBody UserStatusUpdateRequest request, HttpServletRequest httpRequest) {
        User admin = authService.requireAdmin(httpRequest);
        return userService.updateAccountStatus(id, request, admin.getId());
    }

    // DELETE /api/users/{id} (issue #40) -> 204, 400 if removing yourself, 404 if missing,
    // 409 if the user has linked records.
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id, HttpServletRequest httpRequest) {
        User admin = authService.requireAdmin(httpRequest);
        userService.deleteUser(id, admin.getId());
        return ResponseEntity.noContent().build();
    }
}
