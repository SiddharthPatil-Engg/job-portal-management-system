package jobportal.service;

import jobportal.dto.RegisterRequest;
import jobportal.entity.User;
import jobportal.repository.UserRepository;
import jobportal.security.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BCryptPasswordEncoder passwordEncoder;

    @Autowired
    private JwtUtil jwtUtil;

    // REGISTER METHOD
    public User register(RegisterRequest request) {
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());

        return userRepository.save(user);
    }

    // LOGIN METHOD
    public String login(String email, String password) {
        User user = userRepository.findByEmail(email)
                .orElse(null);

        if (user == null) {
            return "USER NOT FOUND";
        }

        String storedPassword = user.getPassword();
        boolean matches;

        // Check if password in DB is already BCrypt-hashed
        if (storedPassword != null && storedPassword.startsWith("$2a$")) {
            matches = passwordEncoder.matches(password, storedPassword);
        } else {
            // Handle older plain-text passwords and upgrade them to BCrypt
            matches = password.equals(storedPassword);
            if (matches) {
                user.setPassword(passwordEncoder.encode(password));
                userRepository.save(user);
            }
        }

        if (matches) {
            return jwtUtil.generateToken(email, user.getRole());
        }

        return "INVALID PASSWORD";
    }
}