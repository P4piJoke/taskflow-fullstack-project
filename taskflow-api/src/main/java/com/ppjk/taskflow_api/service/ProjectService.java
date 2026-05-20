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

@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final TaskRepository taskRepository;

    public List<Project> getProjectsForUser(String userId) {
        return projectRepository.findByMemberIdsContaining(userId);
    }

    public Project getById(String id, String userId) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

        if (!project.getMemberIds().contains(userId)) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not a member of this project");
        }
        return project;
    }

    public Project create(String name, String description, String ownerId) {
        return projectRepository.save(Project.builder()
                .name(name)
                .description(description)
                .ownerId(ownerId)
                .memberIds(List.of(ownerId))
                .status(Project.Status.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build());
    }

    public Project update(String id, String userId, String name, String description, String status) {
        Project project = getById(id, userId);
        if (name != null)        project.setName(name);
        if (description != null) project.setDescription(description);
        if (status != null)      project.setStatus(Project.Status.valueOf(status));
        return projectRepository.save(project);
    }

    public void delete(String id) {
        projectRepository.deleteById(id);
        // Cascade delete — MongoDB has no FK constraints, so we handle it here
        taskRepository.findByProjectIdOrderByCreatedAtDesc(id)
                .forEach(t -> taskRepository.deleteById(t.getId()));
    }

    public long countTasks(String projectId)      { return taskRepository.countByProjectId(projectId); }
    public long countDoneTasks(String projectId)  { return taskRepository.countByProjectIdAndStatus(projectId, Task.Status.DONE); }
}
