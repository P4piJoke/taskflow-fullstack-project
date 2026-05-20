# infrastructure/outputs.tf

output "api_ecr_url" {
  value       = aws_ecr_repository.api.repository_url
  description = "Push Docker images here: docker push <url>:<tag>"
}

output "frontend_bucket" {
  value       = aws_s3_bucket.frontend.id
  description = "Deploy React build here: aws s3 sync dist/ s3://<bucket>"
}

output "cloudfront_domain" {
  value       = aws_cloudfront_distribution.frontend.domain_name
  description = "Frontend public URL"
}

output "docdb_endpoint" {
  value       = aws_docdb_cluster.main.endpoint
  sensitive   = true
  description = "DocumentDB connection endpoint"
}
