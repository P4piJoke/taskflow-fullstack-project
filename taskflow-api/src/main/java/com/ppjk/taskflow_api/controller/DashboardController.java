package com.ppjk.taskflow_api.controller;

import com.ppjk.taskflow_api.model.Task;
import com.ppjk.taskflow_api.repository.ProjectRepository;
import com.ppjk.taskflow_api.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> stats(@AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();

        List<String> projectIds = projectRepository
                .findByMemberIdsContaining(userId)
                .stream().map(p -> p.getId()).collect(Collectors.toList());

        long totalTasks     = projectIds.stream().mapToLong(taskRepository::countByProjectId).sum();
        long doneTasks      = projectIds.stream().mapToLong(id ->
                taskRepository.countByProjectIdAndStatus(id, Task.Status.DONE)).sum();
        long inProgressTasks = projectIds.stream().mapToLong(id ->
                taskRepository.countByProjectIdAndStatus(id, Task.Status.IN_PROGRESS)).sum();

        // Recent tasks across all user's projects
        List<Map<String, Object>> recentTasks = projectIds.stream()
                .flatMap(id -> taskRepository.findByProjectIdOrderByCreatedAtDesc(id).stream())
                .sorted((a, b) -> b.getUpdatedAt().compareTo(a.getUpdatedAt()))
                .limit(5)
                .map(t -> Map.<String, Object>of(
                        "id",        t.getId(),
                        "title",     t.getTitle(),
                        "status",    t.getStatus().name(),
                        "priority",  t.getPriority().name(),
                        "updatedAt", t.getUpdatedAt().toString()
                ))
                .collect(Collectors.toList());

        return ResponseEntity.ok(Map.of(
                "totalProjects",   projectIds.size(),
                "totalTasks",      totalTasks,
                "doneTasks",       doneTasks,
                "inProgressTasks", inProgressTasks,
                "todoTasks",       totalTasks - doneTasks - inProgressTasks,
                "recentTasks",     recentTasks
        ));
    }
}


// ── Global Exception Handler ──────────────────────────────────────────────────
@RestControllerAdvice
class GlobalExceptionHandler {

    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<Map<String, String>> handleBadCredentials(BadCredentialsException ex) {
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", "Unauthorized", "message", ex.getMessage()));
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> handleResponseStatus(ResponseStatusException ex) {
        return ResponseEntity.status(ex.getStatusCode())
                .body(Map.of("error", ex.getReason() != null ? ex.getReason() : "Error",
                        "message", ex.getMessage()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        var errors = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(
                        e -> e.getField(),
                        e -> e.getDefaultMessage() != null ? e.getDefaultMessage() : "Invalid"
                ));
        return ResponseEntity.badRequest()
                .body(Map.of("error", "Validation failed", "fields", errors));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, String>> handleGeneral(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Internal server error", "message", ex.getMessage()));
    }
}
