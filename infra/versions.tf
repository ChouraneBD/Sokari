terraform {
  required_version = ">= 1.6"

  required_providers {
    docker = {
      source  = "kreuzwerker/docker"
      version = "~> 3.0"
    }
  }
}

provider "docker" {
  # Sous Windows, decommenter la ligne suivante si necessaire :
  # host = "npipe:////./pipe/docker_engine"
}
