This is a ChatGPT/MCP app built with Skybridge. ALWAYS use the `chatgpt-app-builder` skill when planning or updating the codebase.

## Project Info

- **Endpoint**: `https://doing-v2-d5286fe8.alpic.live/mcp`
- **Runtime**: node24
- **Tools**: `doing` (add/done/list), `history`
- **Views**: `doing` (Nord-themed task stack UI)

## Deployment

```bash
npm run deploy
```

The original `doing` project (prj_75d16wlg9b5gdpnu4l1x1) has a broken rootDir config on Alpic's side — deployments fail with Docker context path error. Use project `doing-v2` (prj_gh3ytxbx74k3mw2zwd7g2) instead.

## Troubleshooting

- If deployment fails with path `/codebuild/output/.../source//home/...` error, the rootDir stored on Alpic is corrupted — create a fresh project
- Run `npx alpic@latest deployment logs --deployment-id <id>` to view build logs