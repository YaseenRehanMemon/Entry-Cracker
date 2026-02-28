# ──────────────────────────────────────────────
# OCI Authentication (get these from OCI Console)
# ──────────────────────────────────────────────

variable "tenancy_ocid" {
  description = "OCI Tenancy OCID — Console > Profile > Tenancy"
  type        = string
}

variable "user_ocid" {
  description = "OCI User OCID — Console > Profile > My Profile"
  type        = string
}

variable "api_key_fingerprint" {
  description = "Fingerprint of your API signing key"
  type        = string
}

variable "private_key_path" {
  description = "Path to OCI API private key file (.pem)"
  type        = string
}

variable "region" {
  description = "OCI region identifier (e.g. ap-mumbai-1, me-jeddah-1)"
  type        = string
}

# ──────────────────────────────────────────────
# Existing Infrastructure References
# ──────────────────────────────────────────────

variable "compartment_ocid" {
  description = "Compartment OCID where your instance lives — Console > Identity > Compartments (use tenancy OCID if root)"
  type        = string
}

variable "vcn_ocid" {
  description = "VCN OCID — Console > Networking > Virtual Cloud Networks > click your VCN"
  type        = string
}

variable "subnet_ocid" {
  description = "Public Subnet OCID — inside your VCN, click the public subnet"
  type        = string
}

variable "instance_ocid" {
  description = "Compute Instance OCID — Console > Compute > Instances > click your instance"
  type        = string
}

# ──────────────────────────────────────────────
# Optional Configuration
# ──────────────────────────────────────────────

variable "allowed_ssh_cidrs" {
  description = "CIDR blocks allowed for SSH access. Set in terraform.tfvars (e.g. [\"1.2.3.4/32\"]). Do NOT use 0.0.0.0/0."
  type        = list(string)
  # No default — must be explicitly set in terraform.tfvars
}

variable "project_name" {
  description = "Project name for resource tagging"
  type        = string
  default     = "entrycracker"
}
