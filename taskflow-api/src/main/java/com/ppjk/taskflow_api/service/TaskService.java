package com.ppjk.taskflow_api.service;

import com.ppjk.taskflow_api.model.Project;
import com.ppjk.taskflow_api.model.Task;
import com.ppjk.taskflow_api.repository.ProjectRepository;
import com.ppjk.taskflow_api.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;


// ── TaskService ───────────────────────────────────────────────────────────────
@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectRepository projectRepository;

    public List<Task> getTasksForProject(String projectId, String userId) {
        if (!projectRepository.existsByIdAndMemberIdsContaining(projectId, userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not a member of this project");
        }
        return taskRepository.findByProjectIdOrderByCreatedAtDesc(projectId);
    }

    public Task create(String projectId, String userId, String title, String description,
                       String assigneeId, Task.Priority priority) {
        if (!projectRepository.existsByIdAndMemberIdsContaining(projectId, userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not a member of this project");
        }
        return taskRepository.save(Task.builder()
                .title(title)
                .description(description)
                .projectId(projectId)
                .assigneeId(assigneeId != null ? assigneeId : userId)
                .priority(priority != null ? priority : Task.Priority.MEDIUM)
                .status(Task.Status.TODO)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build());
    }

    public Task update(String taskId, String userId, String title, String description,
                       String assigneeId, Task.Status status, Task.Priority priority) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        if (!projectRepository.existsByIdAndMemberIdsContaining(task.getProjectId(), userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }

        if (title != null)      task.setTitle(title);
        if (description != null) task.setDescription(description);
        if (assigneeId != null) task.setAssigneeId(assigneeId);
        if (status != null)     task.setStatus(status);
        if (priority != null)   task.setPriority(priority);
        task.setUpdatedAt(LocalDateTime.now());

        return taskRepository.save(task);
    }

    public void delete(String taskId, String userId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        if (!projectRepository.existsByIdAndMemberIdsContaining(task.getProjectId(), userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Access denied");
        }
        taskRepository.deleteById(taskId);
    }

    public List<Task> getMyTasks(String userId) {
        return taskRepository.findByAssigneeId(userId);
    }
}
