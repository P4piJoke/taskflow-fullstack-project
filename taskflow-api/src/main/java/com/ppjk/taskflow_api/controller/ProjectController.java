package com.ppjk.taskflow_api.controller;

import com.ppjk.taskflow_api.dto.ProjectDtos;
import com.ppjk.taskflow_api.model.Project;
import com.ppjk.taskflow_api.service.ProjectService;
import com.ppjk.taskflow_api.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public ResponseEntity<List<ProjectDtos.ProjectResponse>> getMyProjects(@AuthenticationPrincipal Jwt jwt) {
        String userId = jwt.getSubject();
        return ResponseEntity.ok(projectService.getProjectsForUser(userId).stream()
                .map(this::enrichProject)
                .collect(Collectors.toList()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDtos.ProjectResponse> getProject(@PathVariable String id,
                                                                  @AuthenticationPrincipal Jwt jwt) {
        return ResponseEntity.ok(enrichProject(projectService.getById(id, jwt.getSubject())));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ResponseEntity<ProjectDtos.ProjectResponse> create(@Valid @RequestBody ProjectDtos.CreateProjectRequest req,
                                                              @AuthenticationPrincipal Jwt jwt) {
        Project p = projectService.create(req.name(), req.description(), jwt.getSubject());
        return ResponseEntity.ok(enrichProject(p));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectDtos.ProjectResponse> update(@PathVariable String id,
                                                              @RequestBody ProjectDtos.UpdateProjectRequest req,
                                                              @AuthenticationPrincipal Jwt jwt) {
        Project p = projectService.update(id, jwt.getSubject(),
                req.name(), req.description(), req.status());
        return ResponseEntity.ok(enrichProject(p));
    }

    // Only ADMINs can delete — enforced via @PreAuthorize + SecurityConfig
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable String id) {
        projectService.delete(id);
    }

    private ProjectDtos.ProjectResponse enrichProject(Project p) {
        return new ProjectDtos.ProjectResponse(
                p.getId(),
                p.getName(),
                p.getDescription() != null ? p.getDescription() : "",
                p.getOwnerId(),
                p.getMemberIds(),
                p.getStatus().name(),
                p.getCreatedAt(),
                projectService.countTasks(p.getId()),
                projectService.countDoneTasks(p.getId())
        );
    }
}
