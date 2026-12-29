variable "environnement" {
  description = "Nom de l'environnement (dev, recette, prod)"
  type        = string
  default     = "dev"

  validation {
    condition     = contains(["dev", "recette", "prod"], var.environnement)
    error_message = "L'environnement doit etre dev, recette ou prod."
  }
}

variable "version_app" {
  description = "Tag de version des images Docker Sokari"
  type        = string
  default     = "1.0.0"
}

variable "ports_backend" {
  description = "Port de l'hote publie pour l'API backend, selon l'environnement"
  type        = map(number)
  default = {
    dev     = 8080
    recette = 8081
    prod    = 8082
  }
}

variable "ports_frontend" {
  description = "Port de l'hote publie pour le frontend Next.js, selon l'environnement"
  type        = map(number)
  default = {
    dev     = 3000
    recette = 3001
    prod    = 3002
  }
}

variable "ports_adminer" {
  description = "Port de l'hote publie pour Adminer, selon l'environnement"
  type        = map(number)
  default = {
    dev     = 8090
    recette = 8091
    prod    = 8092
  }
}

variable "db_name" {
  description = "Nom de la base PostgreSQL"
  type        = string
  default     = "sokari"
}

variable "db_user" {
  description = "Utilisateur PostgreSQL"
  type        = string
  default     = "sokari"
}

variable "db_password" {
  description = "Mot de passe PostgreSQL (fournir via TF_VAR_db_password)"
  type        = string
  sensitive   = true
}
