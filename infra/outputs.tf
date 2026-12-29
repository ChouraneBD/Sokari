output "environnement" {
  description = "Environnement actif"
  value       = local.env
}

output "reseau" {
  description = "Nom du reseau Docker cree"
  value       = docker_network.reseau.name
}

output "nom_conteneur_db" {
  description = "Nom du conteneur PostgreSQL"
  value       = module.base_donnees.nom_conteneur_db
}

output "url_adminer" {
  description = "URL locale d'Adminer"
  value       = module.base_donnees.url_adminer
}

output "url_backend" {
  description = "URL locale de l'API backend"
  value       = "http://localhost:${local.port_backend}"
}

output "url_frontend" {
  description = "URL locale du dashboard frontend"
  value       = "http://localhost:${local.port_frontend}"
}
