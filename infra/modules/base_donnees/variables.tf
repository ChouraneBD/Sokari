variable "prefixe" {
  description = "Prefixe de nommage des ressources Docker"
  type        = string
}

variable "reseau" {
  description = "Nom du reseau Docker prive"
  type        = string
}

variable "db_name" {
  description = "Nom de la base PostgreSQL"
  type        = string
}

variable "db_user" {
  description = "Utilisateur PostgreSQL"
  type        = string
}

variable "mot_de_passe" {
  description = "Mot de passe PostgreSQL"
  type        = string
  sensitive   = true
}

variable "port_adminer" {
  description = "Port de l'hote publie pour Adminer"
  type        = number
}
