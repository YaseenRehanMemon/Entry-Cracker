output "instance_public_ip" {
  description = "Public IP of the Oracle instance"
  value       = data.oci_core_vnic.primary_vnic.public_ip_address
}

output "nsg_id" {
  description = "Network Security Group OCID"
  value       = oci_core_network_security_group.app.id
}

output "nsg_rules_summary" {
  description = "Summary of configured security rules"
  value = {
    ssh    = "Port 22 — ${join(", ", var.allowed_ssh_cidrs)}"
    http  = "Port 80 — 0.0.0.0/0"
    https = "Port 443 — 0.0.0.0/0"
    egress = "All outbound — 0.0.0.0/0"
  }
}

output "ssh_command" {
  description = "SSH command to connect to your instance"
  value       = "ssh ubuntu@${data.oci_core_vnic.primary_vnic.public_ip_address}"
}
