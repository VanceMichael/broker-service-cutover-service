# 经纪账户迁接时的在途划付与客户账单

两家平台交接期的分币种子账户、切点现金和在途清算资料。所有金额以币种最小单位表示。

## 本地运行

使用 Node.js 22.23.4 与 npm。项目使用 Node.js 标准库。

```sh
npm ci --offline
npm test
npm start
```

启动入口是本地合作方演练服务，默认监听 `127.0.0.1:8080`，可通过 `PORT` 更改端口。
测试会实际请求合作方接口，并核对各来源记录间的标识与时间。所有资料均为合成数据。

## 业务资料

- [`account-links.json`](fixtures/account-links.json) 记录客户、账簿与迁接确认档案。oldAccount 仅在单独 ledger 下唯一；state 为 confirmed 或 review。
- [`balances.json`](fixtures/balances.json) 记录切点账单来源。ledgerBalance 为账面金额，settled 已清金额，单独记录切点前未决指令。
- [`instructions.json`](fixtures/instructions.json) 记录清算指令来源，币种为 ISO 代码，amount 为最小单位，beneficiary 是审核中的受益账户标识。
- [`beneficiaries.json`](fixtures/beneficiaries.json) 记录受益账号的登记与变更请求。active 是已审核的现行账号，requested 是待选用的账号。

## 对端接口

`GET /health` 返回对端运行状态。`GET /feeds/{source}` 返回 `{ records: [...] }`。数组是源端报送顺序，业务发生时间以记录字段为准。

- `old-batch` 提供字段 `batch`、`arrivedAt`、`entries`。
- `new-clearing` 提供字段 `event`、`id`、`state`、`settled`、`at`。

`POST /exchange/{source}` 接收 JSON 中的 `op` 和 `ref`，对应外部操作与流水。单个流水的连续请求逐次读取该流水的回执，之后重复返回最后一条。对端重启会重置本地回放位置。其他字段可随请求传给本地对端。回执的业务状态以正文为准，响应码仅表明本次交互。

| 来源 | op | ref | 业务含义 |
| --- | --- | --- | --- |
| `old-clearing` | `cancel` | `O-1` | 申请旧渠道取消尚未执行的剩余部分 |
| `new-clearing` | `status` | `N-1` | 按原逐笔编号查询 |
