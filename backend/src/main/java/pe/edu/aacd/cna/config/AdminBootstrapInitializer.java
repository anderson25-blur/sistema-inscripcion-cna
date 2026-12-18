package pe.edu.aacd.cna.config;

import java.nio.charset.StandardCharsets;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import pe.edu.aacd.cna.entity.Usuario;
import pe.edu.aacd.cna.entity.enums.RolUsuario;
import pe.edu.aacd.cna.repository.UsuarioRepository;

/**
 * Crea o recupera la cuenta inicial de administración usando secretos del entorno.
 * Está desactivado por defecto y nunca contiene credenciales predefinidas.
 */
@Component
@ConditionalOnProperty(prefix = "app.bootstrap-admin", name = "enabled", havingValue = "true")
public class AdminBootstrapInitializer implements CommandLineRunner {

    private static final Logger LOGGER = LoggerFactory.getLogger(AdminBootstrapInitializer.class);
    private static final int MIN_PASSWORD_LENGTH = 12;
    private static final int MAX_BCRYPT_BYTES = 72;

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final String configuredUsername;
    private final String configuredPassword;
    private final boolean rotateExistingPassword;

    public AdminBootstrapInitializer(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.bootstrap-admin.username:}") String configuredUsername,
            @Value("${app.bootstrap-admin.password:}") String configuredPassword,
            @Value("${app.bootstrap-admin.rotate-password:false}") boolean rotateExistingPassword
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.configuredUsername = configuredUsername;
        this.configuredPassword = configuredPassword;
        this.rotateExistingPassword = rotateExistingPassword;
    }

    @Override
    @Transactional
    public void run(String... args) {
        String username = configuredUsername == null ? "" : configuredUsername.trim();
        String password = configuredPassword == null ? "" : configuredPassword;

        validarConfiguracion(username, password);

        Optional<Usuario> existente = usuarioRepository.findByUsuarioIgnoreCase(username);
        if (existente.isPresent()) {
            Usuario usuario = existente.get();
            if (usuario.getRol() != RolUsuario.ROLE_ADMIN) {
                throw new IllegalStateException(
                        "La cuenta indicada para el bootstrap existe, pero no tiene el rol ROLE_ADMIN."
                );
            }
            if (rotateExistingPassword) {
                usuario.setPassword(passwordEncoder.encode(password));
                usuario.setEstado(true);
                usuarioRepository.save(usuario);
                LOGGER.warn("Se actualizó la credencial de la cuenta administradora de bootstrap.");
            } else {
                LOGGER.info("La cuenta administradora de bootstrap ya existe; no se modificó.");
            }
            return;
        }

        if (usuarioRepository.countByRolAndEstadoTrue(RolUsuario.ROLE_ADMIN) > 0) {
            throw new IllegalStateException(
                    "Ya existe un administrador activo. Para recuperar el acceso, indique su usuario exacto "
                    + "y habilite APP_BOOTSTRAP_ADMIN_ROTATE_PASSWORD solo durante una ejecución."
            );
        }

        Usuario administrador = new Usuario();
        administrador.setUsuario(username);
        administrador.setPassword(passwordEncoder.encode(password));
        administrador.setRol(RolUsuario.ROLE_ADMIN);
        administrador.setEstado(true);
        usuarioRepository.save(administrador);
        LOGGER.warn("Se creó la cuenta administradora inicial mediante configuración segura del entorno.");
    }

    private void validarConfiguracion(String username, String password) {
        if (username.length() < 3 || username.length() > 40) {
            throw new IllegalStateException(
                    "APP_BOOTSTRAP_ADMIN_USERNAME debe contener entre 3 y 40 caracteres."
            );
        }
        int passwordBytes = password.getBytes(StandardCharsets.UTF_8).length;
        if (password.length() < MIN_PASSWORD_LENGTH || passwordBytes > MAX_BCRYPT_BYTES) {
            throw new IllegalStateException(
                    "APP_BOOTSTRAP_ADMIN_PASSWORD debe tener al menos 12 caracteres y no superar 72 bytes UTF-8."
            );
        }
    }
}
