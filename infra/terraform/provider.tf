terraform {
  required_version = ">= 1.5.0"

  backend "s3" {
    bucket                      = "entrycracker-tfstate"
    key                         = "terraform.tfstate"
    region                      = "me-jeddah-1"
    endpoints                   = { s3 = "https://<namespace>.compat.objectstorage.me-jeddah-1.oraclecloud.com" }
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
