package com.ppjk.taskflow_api.dto;

// ── Auth ─────────────────────────────────────────────────────────────────────

import java.time.LocalDateTime;
import java.util.List;

public class DashboardDtos {
    public record StatsResponse(
            long totalProjects, long totalTasks,
            long todoTasks, long inProgressTasks, long doneTasks,
            List<RecentTask> recentTasks
    ) {
    }

    public record RecentTask(String id, String title, String status, String priority, LocalDateTime updatedAt) {
    }
}
