# Sokari — Infrastructure as Code (Terraform)

Configuration Terraform pour déployer la stack complète **Sokari** sur Docker (`postgres:16`, `adminer`, `backend`, `frontend`, `simulator`), organisée selon la structure du TP :

```
infra/
├── .gitignore
├── versions.tf
├── variables.tf
├── main.tf
├── outputs.tf
├── terraform.tfvars
├── .terraform.lock.hcl
└── modules/
    └── base_donnees/
        ├── variables.tf
        ├── main.tf
        └── outputs.tf
```

## Utilisation

Stoppez d'abord `docker compose down` si la stack Compose utilise déjà les ports `3000` et `8080`.

### PowerShell
```powershell
cd infra
$env:TF_VAR_db_password = "sokari"
terraform init
terraform fmt -recursive
terraform validate
terraform plan
terraform apply
terraform output
```

### Bash / macOS / Linux
```bash
cd infra
export TF_VAR_db_password="sokari"
terraform init
terraform fmt -recursive
terraform validate
terraform plan
terraform apply
terraform output
```

## Environnements (workspaces)

```bash
terraform workspace new recette
terraform apply
terraform workspace new prod
terraform apply
```

Ports par défaut :
- `dev` : frontend `3000`, backend `8080`, Adminer `8090`
- `recette` : frontend `3001`, backend `8081`, Adminer `8091`
- `prod` : frontend `3002`, backend `8082`, Adminer `8092`

> **Note :** `terraform.tfstate` et `.terraform/` sont ignorés via `infra/.gitignore`. Le fichier `infra/.terraform.lock.hcl` est versionné. Pour `recette`/`prod`, pensez à adapter les origines CORS dans `backend/src/main/java/com/sokari/config/WebConfig.java` si nécessaire.
