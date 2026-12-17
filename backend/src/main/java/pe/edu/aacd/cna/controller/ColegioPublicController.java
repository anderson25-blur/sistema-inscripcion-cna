package pe.edu.aacd.cna.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import pe.edu.aacd.cna.dto.response.ColegioResponse;
import pe.edu.aacd.cna.service.ColegioService;

@RestController
@RequestMapping("/api/public/colegios")
public class ColegioPublicController {

    private final ColegioService colegioService;

    public ColegioPublicController(ColegioService colegioService) {
        this.colegioService = colegioService;
    }

    @GetMapping
    public List<ColegioResponse> buscar(@RequestParam(name = "q", defaultValue = "") String q) {
        return colegioService.buscar(q);
    }
}
