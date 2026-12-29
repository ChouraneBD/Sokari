locals {
  env           = terraform.workspace == "default" ? var.environnement : terraform.workspace
  prefixe       = "${local.env}-sokari"
  port_backend  = lookup(var.ports_backend, local.env, 8080)
  port_frontend = lookup(var.ports_frontend, local.env, 3000)
  port_adminer  = lookup(var.ports_adminer, local.env, 8090)
}

# ---------- Reseau Docker prive
resource "docker_network" "reseau" {
  name = "${local.prefixe}-net"
}

# ---------- Base de donnees et administration (module)
module "base_donnees" {
  source = "./modules/base_donnees"

  prefixe      = local.prefixe
  reseau       = docker_network.reseau.name
  db_name      = var.db_name
  db_user      = var.db_user
  mot_de_passe = var.db_password
  port_adminer = local.port_adminer
}

# ---------- Backend Spring Boot
resource "docker_image" "backend" {
  name         = "sokari-backend:${var.version_app}"
  keep_locally = true

  build {
    context = "${path.module}/../backend"
  }
}

resource "docker_container" "backend" {
  name    = "${local.prefixe}-backend"
  image   = docker_image.backend.image_id
  restart = "unless-stopped"

  env = [
    "SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/${var.db_name}",
    "SPRING_DATASOURCE_USERNAME=${var.db_user}",
    "SPRING_DATASOURCE_PASSWORD=${var.db_password}",
  ]

  ports {
    internal = 8080
    external = local.port_backend
  }

  networks_advanced {
    name    = docker_network.reseau.name
    aliases = ["backend"]
  }

  healthcheck {
    test         = ["CMD-SHELL", "wget -qO- http://localhost:8080/api/measurements >/dev/null 2>&1 || exit 1"]
    interval     = "5s"
    timeout      = "5s"
    retries      = 12
    start_period = "20s"
  }

  depends_on = [module.base_donnees]
}

# ---------- Frontend Next.js
resource "docker_image" "frontend" {
  name         = "sokari-frontend:${var.version_app}"
  keep_locally = true

  build {
    context = "${path.module}/../frontend"
    build_args = {
      NEXT_PUBLIC_API_URL = "http://localhost:${local.port_backend}"
    }
  }
}

resource "docker_container" "frontend" {
  name    = "${local.prefixe}-frontend"
  image   = docker_image.frontend.image_id
  restart = "unless-stopped"

  ports {
    internal = 3000
    external = local.port_frontend
  }

  networks_advanced {
    name = docker_network.reseau.name
  }

  depends_on = [docker_container.backend]
}

# ---------- Simulateur Python
resource "docker_image" "simulator" {
  name         = "sokari-simulator:${var.version_app}"
  keep_locally = true

  build {
    context = "${path.module}/../simulator"
  }
}

resource "docker_container" "simulator" {
  name    = "${local.prefixe}-simulator"
  image   = docker_image.simulator.image_id
  restart = "unless-stopped"
  command = ["python", "simulate_glucose.py", "--url", "http://backend:8080/api/measurements"]

  networks_advanced {
    name = docker_network.reseau.name
  }

  depends_on = [docker_container.backend]
}
