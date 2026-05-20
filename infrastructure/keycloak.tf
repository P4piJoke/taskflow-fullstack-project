# infrastructure/keycloak.tf
# ─────────────────────────────────────────────────────────────────────────────
# ILLUSTRATIVE — shows how Keycloak would be configured via Terraform.
# Requires: mrparkers/keycloak provider + a running Keycloak instance.
# ─────────────────────────────────────────────────────────────────────────────

# provider "keycloak" {
#   client_id = "admin-cli"
#   username  = "admin"
#   password  = var.keycloak_admin_password
#   url       = "http://localhost:8180"
# }

# ── Realm ─────────────────────────────────────────────────────────────────
# resource "keycloak_realm" "taskflow" {
#   realm   = "taskflow"
#   enabled = true
#
#   # Token lifetimes — short access, long refresh
#   access_token_lifespan    = "15m"
#   sso_session_idle_timeout = "30m"
#   sso_session_max_lifespan = "10h"
#
#   # Refresh token rotation — OAuth 2.1 requirement
#   refresh_token_max_reuse = 0
#
#   # SMTP for email verification
#   smtp_server {
#     host = "smtp.example.com"
#     port = 587
#     from = "noreply@taskflow.dev"
#   }
# }

# ── Realm Roles ───────────────────────────────────────────────────────────
# resource "keycloak_role" "user" {
#   realm_id = keycloak_realm.taskflow.id
#   name     = "USER"
# }
#
# resource "keycloak_role" "admin" {
#   realm_id    = keycloak_realm.taskflow.id
#   name        = "ADMIN"
#   composite_roles = [keycloak_role.user.id]  # ADMIN inherits USER
# }

# ── React SPA Client (Public — no secret, uses PKCE) ─────────────────────
# resource "keycloak_openid_client" "react_spa" {
#   realm_id                  = keycloak_realm.taskflow.id
#   client_id                 = "taskflow-frontend"
#   name                      = "TaskFlow React SPA"
#   access_type               = "PUBLIC"      # no client secret
#   standard_flow_enabled     = true          # Authorization Code
#   direct_access_grants_enabled = false      # disable ROPC — OAuth 2.1
#
#   # PKCE — mandatory for public clients in OAuth 2.1
#   pkce_code_challenge_method = "S256"
#
#   # Exact redirect URIs — no wildcards (OAuth 2.1 requirement)
#   valid_redirect_uris = [
#     "http://localhost:5173/*",
#     "https://taskflow.example.com/*",
#   ]
#   web_origins = ["http://localhost:5173", "https://taskflow.example.com"]
# }

# ── Spring Boot API Client (Confidential) ────────────────────────────────
# resource "keycloak_openid_client" "spring_api" {
#   realm_id              = keycloak_realm.taskflow.id
#   client_id             = "taskflow-api"
#   name                  = "TaskFlow Spring Boot API"
#   access_type           = "BEARER_ONLY"  # resource server — never initiates login
#   standard_flow_enabled = false
# }

# ── Mapper — expose realm roles in token ──────────────────────────────────
# resource "keycloak_generic_client_protocol_mapper" "realm_roles" {
#   realm_id        = keycloak_realm.taskflow.id
#   client_id       = keycloak_openid_client.react_spa.id
#   name            = "realm-roles-mapper"
#   protocol        = "openid-connect"
#   protocol_mapper = "oidc-usermodel-realm-role-mapper"
#   config = {
#     "claim.name"         = "realm_access.roles"  # path KeycloakJwtConverter reads
#     "jsonType.label"     = "String"
#     "multivalued"        = "true"
#     "access.token.claim" = "true"
#   }
# }

# ── Outputs ───────────────────────────────────────────────────────────────
# output "keycloak_issuer_uri" {
#   value = "${var.keycloak_url}/realms/taskflow"
#   description = "Paste into application.yml: spring.security.oauth2.resourceserver.jwt.issuer-uri"
# }
