resource "docker_volume" "pgdata" {
  name = "${var.prefixe}-pgdata"
}

resource "docker_image" "postgres" {
  name         = "postgres:16"
  keep_locally = true
}

resource "docker_image" "adminer" {
  name         = "adminer"
  keep_locally = true
}

resource "docker_container" "db" {
  name    = "${var.prefixe}-db"
  image   = docker_image.postgres.image_id
  restart = "unless-stopped"

  env = [
    "POSTGRES_USER=${var.db_user}",
    "POSTGRES_PASSWORD=${var.mot_de_passe}",
    "POSTGRES_DB=${var.db_name}",
  ]

  volumes {
    volume_name    = docker_volume.pgdata.name
    container_path = "/var/lib/postgresql/data"
  }

  networks_advanced {
    name    = var.reseau
    aliases = ["db"]
  }

  healthcheck {
    test     = ["CMD-SHELL", "pg_isready -U ${var.db_user} -d ${var.db_name}"]
    interval = "5s"
    timeout  = "5s"
    retries  = 5
  }
}

resource "docker_container" "adminer" {
  name    = "${var.prefixe}-adminer"
  image   = docker_image.adminer.image_id
  restart = "unless-stopped"

  ports {
    internal = 8080
    external = var.port_adminer
  }

  networks_advanced {
    name = var.reseau
  }

  depends_on = [docker_container.db]
}
