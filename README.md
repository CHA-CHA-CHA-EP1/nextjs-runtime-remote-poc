# poc-micro-frontend-remote-url

Portal (Next static) loads a separately deployed secondary app at runtime via Module Federation 2.0 (remote URL, not iframe).

```bash
cd portal && npm i && npm run build
cd ../secondary && npm i && npm run build:remote
cd .. && node serve.mjs   # portal :3000, remote :4000
```
Open http://localhost:3000 and click Reports.
