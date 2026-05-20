package com.ppjk.taskflow_api.repository;

import com.ppjk.taskflow_api.model.Task;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface TaskRepository extends MongoRepository<Task, String> {
    List<Task> findByProjectIdOrderByCreatedAtDesc(String projectId);
    List<Task> findByAssigneeId(String assigneeId);
    long countByProjectId(String projectId);
    long countByProjectIdAndStatus(String projectId, Task.Status status);
}
