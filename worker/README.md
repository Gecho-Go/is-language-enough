# 公共实验后端（Cloudflare Workers）

1. 登录 https://dash.cloudflare.com/ ，Workers & Pages → 创建 Worker → 导入 GitHub 仓库 Gecho-Go/is-language-enough。
2. Worker 名称 is-language-enough-api；项目根目录 worker；构建命令留空；部署命令 npx wrangler deploy。
3. 部署后在 Worker Settings → Variables and Secrets 添加 Secret：DEEPSEEK_API_KEY（使用新生成的密钥，勿提交到 Git）。保存并部署。
4. 访问 Worker 的 /api/status 确认 ready 为 true。把 Worker 的 HTTPS 地址配置到前端 content.js，启用自动连接。
5. 测试三个实验接口，确认错误处理及限额正常后再公开推广。

默认匿名每个 IP 每个 UTC 日 10 次请求、全站 100 次（每次最多 2500 输出 token）。同一网络的用户共享 IP 额度；不使用身份识别，不能等同于每人限额。全站额度由 Durable Object 事务控制，失败请求也占额度；可调整 DAILY_LIMIT。保存的是每日带密钥哈希的 IP 计数，不保存用户提交的文本，但 DeepSeek 与托管服务可能处理请求。CORS 不是认证；全站限额用于控制滥用风险，不代表账单硬上限。可随时删除密钥或停止 Worker。未成年人应有适当监督，不输入私人信息。

本文件夹代码未经过真实部署和 API 测试。Cloudflare Free 方案和大陆可访问性以实际测试为准。