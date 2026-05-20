# infrastructure/variables.tf

variable "aws_region" {
  type        = string
  default     = "eu-west-1"
  description = "AWS region to deploy into"
}

variable "environment" {
  type        = string
  description = "Deployment environment"

  validation {
    condition     = contains(["dev", "staging", "prod"], var.environment)
    error_message = "Must be dev, staging, or prod."
  }
}

variable "image_tag" {
  type        = string
  default     = "latest"
  description = "Docker image tag for the API (use Git SHA in CI/CD)"
}
