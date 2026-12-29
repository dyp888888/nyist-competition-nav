# 南工科创导航

[竞赛库](https://dyp888888.github.io/nyist-competition-nav/) · [校园消息](https://dyp888888.github.io/nyist-competition-nav/news/index.html)

非学校官方平台。历届资料、外校选拔与分赛道要求仅供参考，报名请核对当届南工公告。

北京时间每天 07:30 由 GitHub Actions 检查南阳理工学院官网、新闻网与部分院系。仅纳入能识别日期和标题的校内文章，按链接和标题去重。增量保存在 daily.js，完整名称匹配后关联赛事。不会根据新闻标题推断报名期限或改写赛事规则。

采集全部失败时保留上次发布。可在 Actions 查看采集日志和部署状态，并手动运行 Campus news and Pages。GitHub 对长期不活跃的公开仓库可能暂停定时运行。网站通过 Pages 发布，源码中的 classic 为原版资料快照。

本地验证可运行 node tools/check.cjs。采集使用 Python 3 和 Node.js，无 API 密钥。
