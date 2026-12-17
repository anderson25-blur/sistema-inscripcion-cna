package pe.edu.aacd.cna.entity;

import java.text.Normalizer;
import java.util.Locale;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.Table;

@Entity
@Table(name = "colegios_procedencia", indexes = @Index(name = "idx_colegio_busqueda", columnList = "nombre_busqueda"))
public class ColegioProcedencia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 180)
    private String nombre;

    /** Nombre sin tildes ni mayúsculas: permite que "jose" encuentre "José". */
    @Column(name = "nombre_busqueda", nullable = false, length = 180)
    private String nombreBusqueda;

    @Column(name = "codigo_modular", length = 10)
    private String codigoModular;

    @Column(length = 80)
    private String distrito;

    @Column(length = 40)
    private String gestion;

    protected ColegioProcedencia() {
    }

    public ColegioProcedencia(String codigoModular, String nombre, String distrito, String gestion) {
        this.codigoModular = vacioANulo(codigoModular);
        this.nombre = nombre.trim().toUpperCase(Locale.forLanguageTag("es-PE"));
        this.nombreBusqueda = normalizar(nombre);
        this.distrito = vacioANulo(distrito);
        this.gestion = vacioANulo(gestion);
    }

    public static String normalizar(String texto) {
        String sinTildes = Normalizer.normalize(texto, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return sinTildes.toLowerCase(Locale.ROOT).trim().replaceAll("\\s+", " ");
    }

    private static String vacioANulo(String valor) {
        return valor == null || valor.isBlank() ? null : valor.trim();
    }

    public Long getId() {
        return id;
    }

    public String getNombre() {
        return nombre;
    }

    public String getNombreBusqueda() {
        return nombreBusqueda;
    }

    public String getCodigoModular() {
        return codigoModular;
    }

    public String getDistrito() {
        return distrito;
    }

    public String getGestion() {
        return gestion;
    }
}
