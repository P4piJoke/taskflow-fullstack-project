package com.ppjk.taskflow_api.repository;

import com.ppjk.taskflow_api.model.Project;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProjectRepository extends MongoRepository<Project, String> {
    List<Project> findByMemberIdsContaining(String userId);
    List<Project> findByOwnerId(String ownerId);
    boolean existsByIdAndMemberIdsContaining(String id, String userId);
}
