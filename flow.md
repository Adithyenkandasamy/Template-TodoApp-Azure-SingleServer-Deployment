# Azure Deployment Flow (Portal Step-by-Step Guide)

A clean, no-terminal checklist to provision your Azure Container Registry (ACR), Ubuntu 24.04 VM, GitHub Secrets, and automated CI/CD deployment.

---

## Step 1: Create Azure Container Registry (ACR)

1. Open the [Azure Portal](https://portal.azure.com) and go to **Container registries** → **+ Create**.
2. **Resource group**: Select an existing one or click **Create new**.
3. **Registry name**: Enter a globally unique name (e.g., `rglearningtodo`).
4. **Location**: Select your region (e.g., `India` / `Central India`).
5. **Pricing plan**: Select **Basic**.
6. Click **Review + create** → **Create**.
7. Once created, open the registry → **Overview** → copy the **Login server** (e.g., `rglearningtodo.azurecr.io`).
   - Save this for GitHub Secret: `ACR_LOGIN_SERVER`.

---

## Step 2: Create the Ubuntu 24.04 VM (Server)

1. Go to **Virtual machines** → **+ Create** → **Azure virtual machine**.
2. **Basics**:
   - **Resource group**: Select the same resource group.
   - **Virtual machine name**: e.g., `todolearning`.
   - **Region / Availability options**: Same region, `Zone 1` (or as available).
   - **Image**: `Ubuntu Server 24.04 LTS - x64 Gen2` (default Ubuntu image).
   - **Size**: Click **See all sizes** and pick an available size with at least **4 GB RAM** (e.g., `Standard_B2als_v2` or `Standard_B2s`).
   - **Authentication type**: `SSH public key` → enter username (e.g., `azureuser`) and a key pair name.
   - **Public inbound ports**: Allow **HTTP (80)** and **SSH (22)**.
3. **Advanced → Custom data (Auto-install Docker, Compose & Azure CLI)**:
   Paste this exact block into **Custom data** (keep `#cloud-config` on line 1):
   ```yaml
   #cloud-config
   package_update: true
   packages:
     - ca-certificates
     - curl
   runcmd:
     - install -m 0755 -d /etc/apt/keyrings
     - curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
     - chmod a+r /etc/apt/keyrings/docker.asc
     - echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
     - apt-get update
     - apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
     - usermod -aG docker azureuser
     - curl -sL https://aka.ms/InstallAzureCLIDeb | bash
   ```
   *(If you changed the VM username from `azureuser`, update it in `usermod -aG docker <username>`.)*
4. Click **Review + create** → **Create** → click **Download private key and create resource** (`.pem` file).
   - Save the full contents of the `.pem` file for GitHub Secret: `AZURE_VM_SSH_KEY`.
5. After deployment finishes, open the VM → **Overview** → copy the **Public IP address**.
   - Save this for GitHub Secret: `AZURE_VM_HOST`.

---

## Step 3: Enable VM Managed Identity (Optional `AcrPull`)

1. Open your VM (`todolearning`) → **Security** → **Identity** → **System assigned** tab.
2. Set **Status** to **On** → **Save**.
3. Click **Azure role assignments** → **+ Add role assignment**:
   - **Scope**: Select your **Container Registry** (`rglearningtodo`).
   - **Role**: `AcrPull` → **Save**.

---

## Step 4: Enable ACR Admin User (For GitHub CI/CD)

1. Open your **Container Registry** (`rglearningtodo`) → **Settings** → **Access keys**.
2. Tick **Admin user** (Enabled).
3. Copy the generated **Username** and **Password**:
   - `ACR_USERNAME`
   - `ACR_PASSWORD`

---

## Step 5: Add GitHub Repository Secrets

Go to **GitHub → `Azure_Learning` → Settings → Secrets and variables → Actions → New repository secret** and add:

| Secret Name | Value |
| --- | --- |
| `ACR_LOGIN_SERVER` | e.g., `rglearningtodo.azurecr.io` |
| `ACR_USERNAME` | Username from **ACR → Access keys** |
| `ACR_PASSWORD` | Password from **ACR → Access keys** |
| `AZURE_VM_HOST` | VM Public IP address |
| `AZURE_VM_USERNAME` | `azureuser` (or the VM username you chose) |
| `AZURE_VM_SSH_KEY` | Full contents of the downloaded `.pem` private key |
| `POSTGRES_DB` | `todo_db` |
| `POSTGRES_USER` | `todo_user` |
| `POSTGRES_PASSWORD` | A strong password you choose |
| `SECRET_KEY` | A strong random string (e.g., `openssl rand -hex 32`) |

---

## Step 6: Push to `main` & Verify

1. Commit and push your code to `main` (make sure `.env` is not committed):
   ```bash
   git add .
   git commit -m "Add Azure Todo app and CI/CD pipeline"
   git push origin main
   ```
2. Watch the **Actions** tab in GitHub:
   - **Test**: Runs `pytest -v` and `npm run build`
   - **Build & Push**: Builds Docker images tagged with the commit SHA and pushes them to ACR
   - **Deploy**: SSHes into the VM, writes `/opt/azure-todo/.env`, pulls the new images, starts `backend`, `frontend`, and `nginx`, and checks `/health`
3. Verify in your browser:
   - App UI: `http://<AZURE_VM_HOST>/`
   - Swagger Docs: `http://<AZURE_VM_HOST>/docs`
   - Health Check: `http://<AZURE_VM_HOST>/health`
