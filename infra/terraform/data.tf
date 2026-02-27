# ──────────────────────────────────────────────
# Reference existing OCI resources (read-only)
# These are NOT created or destroyed by Terraform
# ──────────────────────────────────────────────

data "oci_core_vcn" "existing" {
  vcn_id = var.vcn_ocid
}

data "oci_core_subnet" "existing" {
  subnet_id = var.subnet_ocid
}

# Get the instance's VNIC attachment to attach NSG later
data "oci_core_vnic_attachments" "instance_vnics" {
  compartment_id = var.compartment_ocid
  instance_id    = var.instance_ocid
}

data "oci_core_vnic" "primary_vnic" {
  vnic_id = data.oci_core_vnic_attachments.instance_vnics.vnic_attachments[0].vnic_id
}
