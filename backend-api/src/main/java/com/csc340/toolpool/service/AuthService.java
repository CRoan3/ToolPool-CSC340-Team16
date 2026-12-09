package com.csc340.toolpool.service;

import com.csc340.toolpool.entity.User;
import com.csc340.toolpool.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

// Who is logged in, kept on the server in an HTTP session.
// After login the session holds the user's id; the browser sends the session cookie
// (JSESSIONID) with every request, so controllers can check who is calling.
@Service
@Transactional(readOnly = true)
public class AuthService {

    // The session attribute that holds the logged-in user's id.
    private static final String SESSION_USER_ID = "userId";

    private final UserRepository userRepository;

    public AuthService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Starts a session for this user after a successful login or sign-up.
    public void logIn(HttpServletRequest request, Long userId) {
        HttpSession session = request.getSession(true);
        // New session id on login, so a session id someone saw before login can't be reused.
        request.changeSessionId();
        session.setAttribute(SESSION_USER_ID, userId);
    }

    // Ends the session (logout). Safe to call when nobody is logged in.
    public void logOut(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }

    // The logged-in user. 401 if nobody is logged in, 403 if the account has been banned
    // (a banned user is also logged out, so an old session stops working right away).
    public User requireLoggedIn(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        Object userId = session == null ? null : session.getAttribute(SESSION_USER_ID);
        if (!(userId instanceof Long id)) {
            throw new UnauthorizedException("Please log in to continue.");
        }

        User user = userRepository.findById(id).orElse(null);
        if (user == null) {
            // The account was removed while this session was still open.
            session.invalidate();
            throw new UnauthorizedException("Please log in to continue.");
        }
        if ("BANNED".equals(user.getAccountStatus())) {
            session.invalidate();
            throw new ForbiddenException("This account has been banned.");
        }
        return user;
    }

    // The logged-in user, who must be an admin. 401 if not logged in, 403 if not an ADMIN.
    public User requireAdmin(HttpServletRequest request) {
        User user = requireLoggedIn(request);
        if (!"ADMIN".equals(user.getRole())) {
            throw new ForbiddenException("Admins only.");
        }
        return user;
    }
}
