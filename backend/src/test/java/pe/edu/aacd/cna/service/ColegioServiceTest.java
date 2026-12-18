package pe.edu.aacd.cna.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.nio.charset.StandardCharsets;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.core.io.ByteArrayResource;
import org.springframework.data.domain.Pageable;

import pe.edu.aacd.cna.dto.response.ColegioResponse;
import pe.edu.aacd.cna.repository.ColegioProcedenciaRepository;

@ExtendWith(MockitoExtension.class)
class ColegioServiceTest {

    @Mock
    private ColegioProcedenciaRepository repository;

    @Test
    void usaCsvComoRespaldoDeSoloLecturaCuandoLaTablaEstaVacia() {
        when(repository.findByNombreBusquedaContainingOrderByNombreAsc(anyString(), any(Pageable.class)))
                .thenReturn(List.of());

        ColegioService service = new ColegioService(repository, csv(
                "codigo_modular;nombre;distrito;gestion\n"
                        + ";COLEGIO SANTA ISABEL;Huancayo, Junín;\n"
                        + ";SANTA ROSA;Huancayo, Junín;\n"
                        + ";MARÍA AUXILIADORA;Huancayo, Junín;\n"
        ));

        List<ColegioResponse> resultados = service.buscar("santa");

        assertEquals(2, resultados.size());
        assertEquals("SANTA ROSA", resultados.get(0).nombre());
        assertEquals("COLEGIO SANTA ISABEL", resultados.get(1).nombre());
        assertTrue(resultados.stream().allMatch(item -> item.id() < 0));
        verify(repository).findByNombreBusquedaContainingOrderByNombreAsc(anyString(), any(Pageable.class));
        verify(repository, never()).save(any());
        verify(repository, never()).saveAll(any(Iterable.class));
    }

    @Test
    void mantieneLaBusquedaVaciaParaTerminosMenoresAlMinimo() {
        ColegioService service = new ColegioService(repository, csv("codigo_modular;nombre;distrito;gestion\n"));

        List<ColegioResponse> resultados = service.buscar("ab");

        assertTrue(resultados.isEmpty());
        verify(repository, never()).findByNombreBusquedaContainingOrderByNombreAsc(anyString(), any(Pageable.class));
    }

    private static ByteArrayResource csv(String contenido) {
        return new ByteArrayResource(contenido.getBytes(StandardCharsets.UTF_8));
    }
}
