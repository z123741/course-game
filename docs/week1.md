# 第一周任务板

> 规则：每人每天只做自己那一栏；跨栏的活先在本文件里加一行，别直接动手。
> 每天 15 分钟同步时勾掉已完成的。

## Day 1 —— 环境（两人各做一遍，各自在自己电脑上）

- [ ] 安装 Godot 4.x 标准版，两人**同一个版本**，版本号写进 README
- [ ] `git clone` 仓库（不要用 U 盘 / 微信传文件夹）
- [ ] 用 Godot 打开 `project.godot`，按 F5，看到「环境 OK」和版本号
- [ ] 改 `config/features` 里的版本号为自己装的版本，提交
- [ ] 装 `Git` 后设置身份：`git config user.name / user.email`
- [ ] （可选，强烈建议）跟着 Godot 官方 2D 教程 **Dodge the Creeps** 做完一遍，约 2 小时

> Day 1 结束时验收：**两个人都能打开、能跑、能 push。**

## Day 2 —— 定玩法

- [ ] 按 `docs/ideas.md` 的「30 分钟选定法」选出玩法
- [ ] 写 `docs/gdd.md`（一页纸，重点填「不做清单」）
- [ ] 画一张纸面草图拍照放进 `docs/`
- [ ] 把结果记一行到 `docs/decisions.md`

## Day 3 —— 灰盒（并行）

- [ ] A：玩家能移动、能碰到墙（`scripts/gameplay/`）
- [ ] B：开始界面 + 结束界面骨架（`ui/`、`scripts/ui/`）
- [ ] 两人各自把场景推上去，确认没冲突

## Day 4 —— 闭环

- [ ] A：胜负判定 + 信号（`game_over` / `level_clear`）
- [ ] B：把 UI 接到信号上，做出「开始→玩→结束→重开」的循环
- [ ] 一起玩 3 遍，找出最别扭的地方记下来（先不修）

## Day 5 —— 出包

- [ ] 跑 `tools/build.ps1` 导出 exe
- [ ] 把 exe 拷到**另一台机器**双击运行
- [ ] 陌生机器全新 clone 验证一次
- [ ] 下周任务写进本文件
