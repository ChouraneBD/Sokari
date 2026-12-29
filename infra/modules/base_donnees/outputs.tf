output "url_adminer" {
  description = "URL locale d'Adminer"
  value       = "http://localhost:${var.port_adminer}"
}

output "nom_conteneur_db" {
  description = "Nom du conteneur PostgreSQL"
  value       = docker_container.db.name
}
