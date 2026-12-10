# Quantplux

A quiet, responsive Bible-verse experience. Discover a verse at random, browse by theme, save favorites in your browser, and copy a verse to share.

The app is a static site and uses quotations from the King James Version (KJV).

## Run locally

Open `index.html` in a browser, or serve the project directory with any static file server. No build dependencies are required.

To build and run the Docker image locally:

```sh
docker build -t quantplux-app .
docker run --rm -p 8080:8080 quantplux-app
```

Then visit `http://localhost:8080`.

## Tests

Install the test dependency and run the unit and DOM integration suites:

```sh
npm ci
npm test
npm audit --audit-level=high
```

## Docker Hub publishing

The GitHub Actions workflow at `.github/workflows/docker-publish.yml` runs unit/integration tests, npm dependency auditing, and Trivy source/configuration scanning before building the image. It also scans the published image for high and critical vulnerabilities before deployment. Pushes to `main` publish `apstiyke72/quantplux-app:latest` and an immutable commit-SHA tag; pushing a `v*` tag also publishes a matching version tag.

The `deploy` job runs after a successful publish and image scan on pushes to `main` and `v*` tags. It connects to EC2 using SSH, pulls the exact commit-SHA image, and replaces the `quantplux-app` container on host port 80 (the container listens on 8080 as an unprivileged user). Before enabling deployment:

- Create an EC2 instance with Docker installed and running. Give the SSH deployment user permission to run Docker, and allow inbound TCP port 80 in the instance security group. Restrict SSH ingress to a trusted runner/network; use a self-hosted runner with a fixed IP if needed.
- In the repository's **Settings > Secrets and variables > Actions**, add:
  - `DOCKERHUB_USERNAME`: `apstiyke72`
  - `DOCKERHUB_TOKEN`: a Docker Hub access token with permission to push and pull this image
  - `EC2_HOST`: the instance's public DNS name or IP address
  - `EC2_USER`: the SSH deployment user (for example, `ec2-user` on Amazon Linux)
  - `EC2_SSH_PRIVATE_KEY`: the private key for that user's SSH access
  - `EC2_KNOWN_HOSTS`: the verified host-key entry for the EC2 server, in OpenSSH `known_hosts` format

Obtain and verify the EC2 host key through a trusted channel before saving it. SSH host-key checking stays enabled in the deployment job.

Pull the latest image with:

```sh
docker pull apstiyke72/quantplux-app:latest
```
