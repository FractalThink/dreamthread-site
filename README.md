# dreamthread-site
Static files (`site/`), served by nginx (`nginx.conf`, `Dockerfile`), run as `deploy/`.
All files but `deploy/deployment.yaml` are generated; changes are made at their source, not here.

1. `manifest.json` lists every file with its sha256. Names under `a/` carry the hash of the content and are never used again for other bytes.
2. The videos are not here. They are served from the address `videos` in `manifest.json`.
3. The workflow `image` is started by hand. It checks, builds, tests (`smoke.sh`), publishes, and writes one line `image: …@sha256:…` into its summary.
4. That line goes into `deploy/deployment.yaml`. The site changes only when the platform is told to use that commit.
