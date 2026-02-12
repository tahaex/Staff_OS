# Scripts Guide: Deployment Helpers

This folder contains verified shell scripts to automate infrastructure deployment.

## 1. Why Shell Scripts?
We chose **Bash Scripts** for deployment.

*   **Rationale**: They run on any Linux system without installing extra tools (like Python/Ansible). They document the exact commands used, acting as "Executable Documentation".
*   **Role**: Automates the setup of Docker and Qdrant to ensure reproducibility.

### Alternatives Considered
*   **Ansible**: Industry standard for fleet management, but overkill for a single server. Requires a Control Node setup.
*   **Manual Install**: Prone to human error (forgetting the AppArmor fix).
*   **Portainer**: Good for management, but we prefer "Infrastructure as Code" (Docker Compose) files that we can version control.

## 2. `install_qdrant.sh`
**Purpose**: Automates the installation of Docker and Qdrant Vector Database on a fresh Debian/Ubuntu LXC.

### Usage
1.  Connect to your LXC container console.
2.  Copy/Paste the content of the script or run:
    ```bash
    bash install_qdrant.sh
    ```

### Detailed Explanation of the "Magic Command"
During our setup, we encountered a `permission denied` error. The fix involves this command run on the **Proxmox Host**:

```bash
echo "lxc.apparmor.profile: unconfined" >> /etc/pve/lxc/100.conf
```

#### What does this actually do?
*   **LXC (Linux Containers)**: Are lightweight virtual machines that share the kernel with the Host (Proxmox).
*   **AppArmor**: Is a Linux security system that locks down what programs can do. By default, it treats Containers as "Untrusted" and blocks them from creating advanced networks.
*   **Docker**: Needs to create "Overlays" and "Bridges" (advanced networking). AppArmor blocks this.
*   **`unconfined`**: This keyword tells Proxmox: *"Trust this specific container. Do not apply the AppArmor security mask."*
    *   Result: Docker gets full access to the Kernel's networking features, and the `permission denied` error vanishes.

### Script Workflow
1.  **Dependencies**: Installs `curl`, `ca-certificates` (needed for secure downloads).
2.  **Docker**: Uses the official `get.docker.com` script to install the latest Docker Engine.
3.  **Qdrant**:
    *   Creates a folder `/opt/qdrant`.
    *   Generates a `docker-compose.yml` file.
    *   Starts the database container.

---

**Safe for Production?**
Yes. While `unconfined` lowers security slightly (because if a hacker breaks into the container, they have more surface area to attack the kernel), it is standard practice for running Docker inside LXC in a Homelab environment.
