# 公共实验后端（Cloudflare Workers）

GitHub Pages 提供网页，Cloudflare Worker `language-enough-api` 提供 `/api/status` 和 `/api/experiment`。可以在 Cloudflare 控制台的 Worker 编辑器部署 `index.js`，或在 `worker` 目录用 Wrangler 部署。

Worker 绑定 D1 数据库 `language-enough-quota`，变量名为 `QUOTA`。在新数据库的 D1 Console 执行：

```sql
CREATE TABLE IF NOT EXISTS api_calls (id INTEGER PRIMARY KEY, day TEXT NOT NULL, caller TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS api_calls_day_caller ON api_calls(day, caller);
```

在 Worker 的 Settings → Variables and secrets 添加 `DEEPSEEK_API_KEY`，类型选 Secret。访客打开 GitHub Pages 后会自动连接；`content.js` 只保存公开的 Worker 网址。没有可用的 API 时，原有内置示例仍可使用。

按北京时间计，单 IP 每日 20 次、全站每日 200 次、每月 1000 次。每次最多生成 2,500 个 token，模型默认使用 `deepseek-flash` 的非思考模式。请求发出前占用额度，模型请求失败也计数。D1 只保存日期和按天加密散列的 IP 标记，不保存输入词语或答题内容。换月后第一次成功分配额度时会清理上月记录；同 IP 的访客共享额度。
