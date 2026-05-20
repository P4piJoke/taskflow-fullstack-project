package com.ppjk.taskflow_api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDateTime;
import java.util.List;

public class ProjectDtos {
    public record CreateProjectRequest(
            @NotBlank @Size(min = 2, max = 100) String name,
            @Size(max = 500) String description
    ) {}

    public record UpdateProjectRequest(
            @Size(min = 2, max = 100) String name,
            @Size(max = 500) String description,
            String status
    ) {}

    public record ProjectResponse(
            String id, String name, String description,
            String ownerId, List<String> memberIds,
            String status, LocalDateTime createdAt,
            long totalTasks, long doneTasks
    ) {}
}
