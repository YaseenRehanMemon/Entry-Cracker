# ──────────────────────────────────────────────
# Network Security Group (NSG)
# Creates a NEW NSG with web + SSH rules
# Does NOT touch existing security lists
# ──────────────────────────────────────────────

resource "oci_core_network_security_group" "app" {
  compartment_id = var.compartment_ocid
  vcn_id         = data.oci_core_vcn.existing.id
  display_name   = "${var.project_name}-nsg"

  freeform_tags = {
    project = var.project_name
    managed = "terraform"
  }
}

# ──────────────────────────────────────────────
# Ingress Rules (incoming traffic)
# ──────────────────────────────────────────────

# SSH — port 22 (one rule per CIDR in allowed_ssh_cidrs)
resource "oci_core_network_security_group_security_rule" "ingress_ssh" {
  for_each = toset(var.allowed_ssh_cidrs)

  network_security_group_id = oci_core_network_security_group.app.id
  direction                 = "INGRESS"
  protocol                  = "6" # TCP

  source      = each.value
  source_type = "CIDR_BLOCK"
  description = "SSH access from ${each.value}"

  tcp_options {
    destination_port_range {
      min = 22
      max = 22
    }
  }
}

# HTTP — port 80
resource "oci_core_network_security_group_security_rule" "ingress_http" {
  network_security_group_id = oci_core_network_security_group.app.id
  direction                 = "INGRESS"
  protocol                  = "6" # TCP

  source      = "0.0.0.0/0"
  source_type = "CIDR_BLOCK"
  description = "HTTP traffic"

  tcp_options {
    destination_port_range {
      min = 80
      max = 80
    }
  }
}

# HTTPS — port 443
resource "oci_core_network_security_group_security_rule" "ingress_https" {
  network_security_group_id = oci_core_network_security_group.app.id
  direction                 = "INGRESS"
  protocol                  = "6" # TCP

  source      = "0.0.0.0/0"
  source_type = "CIDR_BLOCK"
  description = "HTTPS traffic"

  tcp_options {
    destination_port_range {
      min = 443
      max = 443
    }
  }
}

# ICMP — allow ping (useful for debugging)
resource "oci_core_network_security_group_security_rule" "ingress_icmp" {
  network_security_group_id = oci_core_network_security_group.app.id
  direction                 = "INGRESS"
  protocol                  = "1" # ICMP

  source      = "0.0.0.0/0"
  source_type = "CIDR_BLOCK"
  description = "ICMP ping"

  icmp_options {
    type = 3
    code = 4
  }
}

resource "oci_core_network_security_group_security_rule" "ingress_icmp_unreachable" {
  network_security_group_id = oci_core_network_security_group.app.id
  direction                 = "INGRESS"
  protocol                  = "1" # ICMP

  source      = "10.0.0.0/16"
  source_type = "CIDR_BLOCK"
  description = "ICMP from VCN"

  icmp_options {
    type = 3
  }
}

# ──────────────────────────────────────────────
# Egress Rules (outgoing traffic)
# ──────────────────────────────────────────────

# Allow all outbound traffic
resource "oci_core_network_security_group_security_rule" "egress_all" {
  network_security_group_id = oci_core_network_security_group.app.id
  direction                 = "EGRESS"
  protocol                  = "all"

  destination      = "0.0.0.0/0"
  destination_type = "CIDR_BLOCK"
  description      = "Allow all outbound traffic"
}

# ──────────────────────────────────────────────
# Attach NSG to instance's VNIC
# ──────────────────────────────────────────────

resource "oci_core_vnic" "update_nsg" {
  vnic_id = data.oci_core_vnic.primary_vnic.id
  nsg_ids = [oci_core_network_security_group.app.id]
}
