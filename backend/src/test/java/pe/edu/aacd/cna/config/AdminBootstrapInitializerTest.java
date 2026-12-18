package pe.edu.aacd.cna.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import pe.edu.aacd.cna.entity.Usuario;
import pe.edu.aacd.cna.entity.enums.RolUsuario;
import pe.edu.aacd.cna.repository.UsuarioRepository;

@ExtendWith(MockitoExtension.class)
class AdminBootstrapInitializerTest {

    private static final String USERNAME = "cna.admin";
    private static final String PASSWORD = "ClaveAdministrativaSegura2026";

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Test
    void creaUnAdministradorConPasswordCifradaCuandoNoExisteNinguno() {
        when(usuarioRepository.findByUsuarioIgnoreCase(USERNAME)).thenReturn(Optional.empty());
        when(usuarioRepository.countByRolAndEstadoTrue(RolUsuario.ROLE_ADMIN)).thenReturn(0L);
        when(passwordEncoder.encode(PASSWORD)).thenReturn("$2a$12$hash-de-prueba");

        initializer(false).run();

        ArgumentCaptor<Usuario> captor = ArgumentCaptor.forClass(Usuario.class);
        verify(usuarioRepository).save(captor.capture());
        Usuario guardado = captor.getValue();

        assertEquals(USERNAME, guardado.getUsuario());
        assertEquals("$2a$12$hash-de-prueba", guardado.getPassword());
        assertEquals(RolUsuario.ROLE_ADMIN, guardado.getRol());
        assertEquals(true, guardado.isEstado());
    }

    @Test
    void noModificaUnaCuentaAdministradoraExistenteSinOrdenExplicitaDeRotacion() {
        Usuario existente = administrador("hash-anterior");
        when(usuarioRepository.findByUsuarioIgnoreCase(USERNAME)).thenReturn(Optional.of(existente));

        initializer(false).run();

        verify(usuarioRepository, never()).save(any(Usuario.class));
        verify(passwordEncoder, never()).encode(any());
        assertEquals("hash-anterior", existente.getPassword());
    }

    @Test
    void permiteRotarLaClaveDeUnaCuentaAdministradoraSoloCuandoSeSolicita() {
        Usuario existente = administrador("hash-anterior");
        existente.setEstado(false);
        when(usuarioRepository.findByUsuarioIgnoreCase(USERNAME)).thenReturn(Optional.of(existente));
        when(passwordEncoder.encode(PASSWORD)).thenReturn("hash-nuevo");

        initializer(true).run();

        verify(usuarioRepository).save(existente);
        assertEquals("hash-nuevo", existente.getPassword());
        assertEquals(true, existente.isEstado());
    }

    @Test
    void noCreaUnaSegundaCuentaSiYaExisteUnAdministradorActivo() {
        when(usuarioRepository.findByUsuarioIgnoreCase(USERNAME)).thenReturn(Optional.empty());
        when(usuarioRepository.countByRolAndEstadoTrue(RolUsuario.ROLE_ADMIN)).thenReturn(1L);

        assertThrows(IllegalStateException.class, () -> initializer(false).run());

        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    @Test
    void exigeCredencialesCuandoElBootstrapEstaHabilitado() {
        AdminBootstrapInitializer initializer = new AdminBootstrapInitializer(
                usuarioRepository, passwordEncoder, "", "", false
        );

        assertThrows(IllegalStateException.class, () -> initializer.run());
        verify(usuarioRepository, never()).save(any(Usuario.class));
    }

    private AdminBootstrapInitializer initializer(boolean rotate) {
        return new AdminBootstrapInitializer(
                usuarioRepository, passwordEncoder, USERNAME, PASSWORD, rotate
        );
    }

    private Usuario administrador(String passwordHash) {
        Usuario usuario = new Usuario();
        usuario.setUsuario(USERNAME);
        usuario.setPassword(passwordHash);
        usuario.setRol(RolUsuario.ROLE_ADMIN);
        usuario.setEstado(true);
        return usuario;
    }
}
