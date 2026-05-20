package com.ppjk.taskflow_api;

import com.ppjk.taskflow_api.model.Project;
import com.ppjk.taskflow_api.model.Task;
import com.ppjk.taskflow_api.model.User;
import com.ppjk.taskflow_api.repository.ProjectRepository;
import com.ppjk.taskflow_api.repository.TaskRepository;
import com.ppjk.taskflow_api.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.List;

@SpringBootApplication
@Slf4j
public class TaskFlowApplication {

	static void main(String[] args) {
		SpringApplication.run(TaskFlowApplication.class, args);
	}

	// ── Seed demo data on startup ──────────────────────────────────────────
	@Bean
	CommandLineRunner seedData(
			UserRepository users,
			ProjectRepository projects,
			TaskRepository tasks,
			PasswordEncoder encoder
	) {
		return args -> {
			if (users.count() > 0) {
				log.info("Database already seeded — skipping");
				return;
			}

			// Users
			User admin = users.save(User.builder()
					.username("admin").email("admin@taskflow.dev")
					.password(encoder.encode("admin123"))
					.roles(List.of("ADMIN", "USER"))
					.build());

			User alice = users.save(User.builder()
					.username("alice").email("alice@taskflow.dev")
					.password(encoder.encode("alice123"))
					.roles(List.of("USER"))
					.build());

			User bob = users.save(User.builder()
					.username("bob").email("bob@taskflow.dev")
					.password(encoder.encode("bob123"))
					.roles(List.of("USER"))
					.build());

			// Projects
			Project p1 = projects.save(Project.builder()
					.name("TaskFlow Platform")
					.description("Core platform development")
					.ownerId(admin.getId())
					.memberIds(List.of(admin.getId(), alice.getId(), bob.getId()))
					.status(Project.Status.ACTIVE)
					.createdAt(LocalDateTime.now())
					.build());

			Project p2 = projects.save(Project.builder()
					.name("Mobile App")
					.description("iOS and Android client")
					.ownerId(alice.getId())
					.memberIds(List.of(alice.getId(), bob.getId()))
					.status(Project.Status.ACTIVE)
					.createdAt(LocalDateTime.now())
					.build());

			// Tasks
			tasks.saveAll(List.of(
					task("Set up Spring Security", "Configure OAuth2 resource server", p1.getId(), admin.getId(), Task.Priority.HIGH, Task.Status.DONE),
					task("Implement JWT converter", "Map Keycloak roles to Spring authorities", p1.getId(), alice.getId(), Task.Priority.HIGH, Task.Status.IN_PROGRESS),
					task("MongoDB aggregation pipeline", "Dashboard statistics query", p1.getId(), bob.getId(), Task.Priority.MEDIUM, Task.Status.TODO),
					task("Redux store setup", "Auth, projects, tasks slices", p1.getId(), alice.getId(), Task.Priority.HIGH, Task.Status.DONE),
					task("Design system UI", "Component library", p2.getId(), bob.getId(), Task.Priority.LOW, Task.Status.TODO),
					task("API integration", "Connect React to Spring Boot", p2.getId(), alice.getId(), Task.Priority.MEDIUM, Task.Status.IN_PROGRESS)
			));

			log.info("✅ Seeded: 3 users, 2 projects, 6 tasks");
		};
	}

	private Task task(String title, String desc, String projectId,
					  String assigneeId, Task.Priority priority, Task.Status status) {
		return Task.builder()
				.title(title).description(desc)
				.projectId(projectId).assigneeId(assigneeId)
				.priority(priority).status(status)
				.createdAt(LocalDateTime.now()).updatedAt(LocalDateTime.now())
				.build();
	}
}
