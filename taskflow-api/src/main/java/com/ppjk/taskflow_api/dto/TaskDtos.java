package com.ppjk.taskflow_api.dto;

import com.ppjk.taskflow_api.model.Task;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class TaskDtos {
    public record CreateTaskRequest(
            @NotBlank @Size(min = 2, max = 200) String title,
            @Size(max = 1000) String description,
            String assigneeId,
            Task.Priority priority
    ) {}

    public record UpdateTaskRequest(
            @Size(min = 2, max = 200) String title,
            @Size(max = 1000) String description,
            String assigneeId,
            Task.Status status,
            Task.Priority priority
    ) {}
}
