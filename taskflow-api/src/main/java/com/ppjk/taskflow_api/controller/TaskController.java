package com.ppjk.taskflow_api.controller;

import com.ppjk.taskflow_api.dto.TaskDtos;
import com.ppjk.taskflow_api.model.Task;
import com.ppjk.taskflow_api.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;


// ── Tasks ─────────────────────────────────────────────────────────────────────
@RestController
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;

    @GetMapping("/api/projects/{projectId}/tasks")
    public List<Task> getProjectTasks(@PathVariable String projectId,
                                      @AuthenticationPrincipal Jwt jwt) {
        return taskService.getTasksForProject(projectId, jwt.getSubject());
    }

    @PostMapping("/api/projects/{projectId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public Task createTask(@PathVariable String projectId,
                           @Valid @RequestBody TaskDtos.CreateTaskRequest req,
                           @AuthenticationPrincipal Jwt jwt) {
        return taskService.create(projectId, jwt.getSubject(),
                req.title(), req.description(), req.assigneeId(), req.priority());
    }

    @PutMapping("/api/tasks/{taskId}")
    public Task updateTask(@PathVariable String taskId,
                           @RequestBody TaskDtos.UpdateTaskRequest req,
                           @AuthenticationPrincipal Jwt jwt) {
        return taskService.update(taskId, jwt.getSubject(),
                req.title(), req.description(), req.assigneeId(),
                req.status(), req.priority());
    }

    @DeleteMapping("/api/tasks/{taskId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(@PathVariable String taskId,
                           @AuthenticationPrincipal Jwt jwt) {
        taskService.delete(taskId, jwt.getSubject());
    }

    @GetMapping("/api/tasks/my")
    public List<Task> myTasks(@AuthenticationPrincipal Jwt jwt) {
        return taskService.getMyTasks(jwt.getSubject());
    }
}
