# Quantplux

A quiet, responsive Bible-verse experience. Discover a verse at random, browse by theme, save favorites in your browser, and copy a verse to share.

The app is a static site and uses quotations from the King James Version (KJV).

## Run locally

Open `index.html` in a browser, or serve the project directory with any static file server. No build dependencies are required.

To build and run the Docker image locally:

```sh
docker build -t quantplux-app .
docker run --rm -p 8080:80 quantplux-app
```

Then visit `http://localhost:8080`.

## Docker Hub publishing

The GitHub Actions workflow at `.github/workflows/docker-publish.yml` builds the Docker image on pull requests to `main`. Pushes to `main` publish `apstiyke72/quantplux-app:latest` and a commit-SHA tag; pushing a `v*` tag also publishes a matching version tag.

In the repository's **Settings > Secrets and variables > Actions**, add:

- `DOCKERHUB_USERNAME`: `apstiyke72`
- `DOCKERHUB_TOKEN`: a Docker Hub access token with permission to push images

Pull the latest image with:

```sh
docker pull apstiyke72/quantplux-app:latest
```
