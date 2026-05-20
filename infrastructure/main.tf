# infrastructure/main.tf
# ─────────────────────────────────────────────────────────────────────────────
# ILLUSTRATIVE ONLY — not connected to a real cloud account.
# Demonstrates how TaskFlow would be provisioned on AWS.
# To use for real: configure AWS credentials + S3 backend below.
# ─────────────────────────────────────────────────────────────────────────────

terraform {
  required_version = ">= 1.5"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    keycloak = {
      source  = "mrparkers/keycloak"
      version = "~> 4.0"
    }
  }

  # Remote state — uncomment for team use
  # backend "s3" {
  #   bucket         = "taskflow-terraform-state"
  #   key            = "prod/terraform.tfstate"
  #   region         = "eu-west-1"
  #   encrypt        = true
  #   dynamodb_table = "taskflow-state-locks"
  # }
}

provider "aws" {
  region = var.aws_region

  default_tags {
    tags = local.common_tags
  }
}

# ── Locals ────────────────────────────────────────────────────────────────
locals {
  common_tags = {
    Project     = "TaskFlow"
    Environment = var.environment
    ManagedBy   = "Terraform"
    Owner       = "platform-team"
  }
}

# ── Networking ────────────────────────────────────────────────────────────
resource "aws_vpc" "main" {
  cidr_block           = "10.0.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true
}

resource "aws_subnet" "public" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.${count.index}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]
}

resource "aws_subnet" "private" {
  count             = 2
  vpc_id            = aws_vpc.main.id
  cidr_block        = "10.0.${count.index + 10}.0/24"
  availability_zone = data.aws_availability_zones.available.names[count.index]
}

data "aws_availability_zones" "available" { state = "available" }

# ── MongoDB (DocumentDB — AWS-managed MongoDB-compatible) ──────────────────
resource "aws_docdb_cluster" "main" {
  cluster_identifier      = "taskflow-${var.environment}"
  engine                  = "docdb"
  master_username         = "taskflow"
  master_password         = data.aws_secretsmanager_secret_version.db_password.secret_string
  db_subnet_group_name    = aws_docdb_subnet_group.main.name
  vpc_security_group_ids  = [aws_security_group.docdb.id]
  skip_final_snapshot     = var.environment != "prod"

  lifecycle {
    prevent_destroy = true   # never destroy production DB
  }
}

resource "aws_docdb_cluster_instance" "main" {
  count              = var.environment == "prod" ? 3 : 1
  identifier         = "taskflow-${var.environment}-${count.index}"
  cluster_identifier = aws_docdb_cluster.main.id
  instance_class     = var.environment == "prod" ? "db.r6g.large" : "db.t3.medium"
}

resource "aws_docdb_subnet_group" "main" {
  name       = "taskflow-${var.environment}"
  subnet_ids = aws_subnet.private[*].id
}

# ── Secrets (never hardcoded in .tf files) ────────────────────────────────
data "aws_secretsmanager_secret_version" "db_password" {
  secret_id = "taskflow/${var.environment}/db-password"
}

data "aws_secretsmanager_secret_version" "jwt_secret" {
  secret_id = "taskflow/${var.environment}/jwt-secret"
}

# ── ECS — Spring Boot API ─────────────────────────────────────────────────
resource "aws_ecs_cluster" "main" {
  name = "taskflow-${var.environment}"

  setting {
    name  = "containerInsights"
    value = "enabled"
  }
}

resource "aws_ecs_task_definition" "api" {
  family                   = "taskflow-api-${var.environment}"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.environment == "prod" ? 1024 : 256
  memory                   = var.environment == "prod" ? 2048 : 512
  execution_role_arn       = aws_iam_role.ecs_execution.arn
  task_role_arn            = aws_iam_role.ecs_task.arn

  container_definitions = jsonencode([{
    name  = "taskflow-api"
    image = "${aws_ecr_repository.api.repository_url}:${var.image_tag}"
    portMappings = [{ containerPort = 8080 }]
    environment = [
      { name = "SPRING_PROFILES_ACTIVE",  value = var.environment },
      { name = "SPRING_DATA_MONGODB_URI", value = "mongodb://${aws_docdb_cluster.main.endpoint}:27017/taskflow" },
    ]
    secrets = [
      { name = "APP_JWT_SECRET", valueFrom = data.aws_secretsmanager_secret_version.jwt_secret.arn }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        "awslogs-group"         = "/ecs/taskflow-api-${var.environment}"
        "awslogs-region"        = var.aws_region
        "awslogs-stream-prefix" = "api"
      }
    }
  }])
}

resource "aws_ecr_repository" "api" {
  name                 = "taskflow-api"
  image_tag_mutability = "IMMUTABLE"

  image_scanning_configuration { scan_on_push = true }
}

# ── S3 + CloudFront — React Frontend ─────────────────────────────────────
resource "aws_s3_bucket" "frontend" {
  bucket = "taskflow-frontend-${var.environment}-${data.aws_caller_identity.current.account_id}"
}

resource "aws_s3_bucket_public_access_block" "frontend" {
  bucket                  = aws_s3_bucket.frontend.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_cloudfront_distribution" "frontend" {
  enabled             = true
  default_root_object = "index.html"

  origin {
    domain_name              = aws_s3_bucket.frontend.bucket_regional_domain_name
    origin_id                = "s3-frontend"
    origin_access_control_id = aws_cloudfront_origin_access_control.main.id
  }

  default_cache_behavior {
    target_origin_id       = "s3-frontend"
    viewer_protocol_policy = "redirect-to-https"
    allowed_methods        = ["GET", "HEAD"]
    cached_methods         = ["GET", "HEAD"]
    compress               = true

    forwarded_values {
      query_string = false
      cookies { forward = "none" }
    }
  }

  # SPA routing — return index.html for all 404s
  custom_error_response {
    error_code         = 404
    response_code      = 200
    response_page_path = "/index.html"
  }

  restrictions {
    geo_restriction { restriction_type = "none" }
  }

  viewer_certificate { cloudfront_default_certificate = true }
}

resource "aws_cloudfront_origin_access_control" "main" {
  name                              = "taskflow-${var.environment}"
  origin_access_control_origin_type = "s3"
  signing_behavior                  = "always"
  signing_protocol                  = "sigv4"
}

data "aws_caller_identity" "current" {}

# ── Security Groups ───────────────────────────────────────────────────────
resource "aws_security_group" "docdb" {
  name   = "taskflow-docdb-${var.environment}"
  vpc_id = aws_vpc.main.id

  ingress {
    from_port       = 27017
    to_port         = 27017
    protocol        = "tcp"
    security_groups = [aws_security_group.ecs.id]  # only ECS can reach DB
  }
}

resource "aws_security_group" "ecs" {
  name   = "taskflow-ecs-${var.environment}"
  vpc_id = aws_vpc.main.id

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

# ── IAM — least privilege ─────────────────────────────────────────────────
resource "aws_iam_role" "ecs_task" {
  name = "taskflow-ecs-task-${var.environment}"

  assume_role_policy = jsonencode({
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "ecs_task_secrets" {
  role = aws_iam_role.ecs_task.id
  policy = jsonencode({
    Statement = [{
      Effect   = "Allow"
      Action   = ["secretsmanager:GetSecretValue"]
      Resource = ["arn:aws:secretsmanager:${var.aws_region}:*:secret:taskflow/${var.environment}/*"]
    }]
  })
}

resource "aws_iam_role" "ecs_execution" {
  name = "taskflow-ecs-execution-${var.environment}"

  assume_role_policy = jsonencode({
    Statement = [{
      Effect    = "Allow"
      Principal = { Service = "ecs-tasks.amazonaws.com" }
      Action    = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy_attachment" "ecs_execution" {
  role       = aws_iam_role.ecs_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}
