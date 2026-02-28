terraform {
  required_version = ">= 1.5.0"

  # Backend endpoint requires OCI namespace. Since backend blocks don't support
  # variables, provide it via partial config at init time:
  #   terraform init -backend-config="backend.hcl"
  # See backend.hcl.example for the required format.
  backend "s3" {
    bucket                      = "entrycracker-tfstate"
    key                         = "terraform.tfstate"
    region                      = "me-jeddah-1"
    skip_credentials_validation = true
    skip_metadata_api_check     = true
    skip_region_validation      = true
    use_path_style              = true
  }

  required_providers {
    oci = {
      source  = "oracle/oci"
      version = ">= 6.0.0"
    }
  }
}

provider "oci" {
  tenancy_ocid = var.tenancy_ocid
  user_ocid    = var.user_ocid
  fingerprint  = var.api_key_fingerprint
  private_key_path = var.private_key_path
  region       = var.region
}
