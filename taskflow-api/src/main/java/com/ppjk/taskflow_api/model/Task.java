package com.ppjk.taskflow_api.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.LocalDateTime;

@Document(collection = "tasks")
// ESR rule: Equality (projectId) → Sort (createdAt) — compound index
@CompoundIndex(name = "project_created", def = "{'projectId': 1, 'createdAt': -1}")
@Data @Builder @NoArgsConstructor @AllArgsConstructor
public class Task {

    @Id
    private String id;

    private String title;
    private String description;
    private String projectId;
    private String assigneeId;

    @Builder.Default
    private Status status = Status.TODO;

    @Builder.Default
    private Priority priority = Priority.MEDIUM;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public enum Status  { TODO, IN_PROGRESS, DONE }
    public enum Priority { LOW, MEDIUM, HIGH }
}
