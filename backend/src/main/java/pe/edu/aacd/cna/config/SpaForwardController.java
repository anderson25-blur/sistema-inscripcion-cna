package pe.edu.aacd.cna.config;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaForwardController {

    @GetMapping({"/inscripcion", "/login", "/acceso-denegado", "/verificar", "/verificar/{*path}", "/admin", "/admin/{*path}"})
    public String forwardSpa() {
        return "forward:/index.html";
    }
}
