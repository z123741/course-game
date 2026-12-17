# 课程游戏项目

> 一句话简介：**（待填，见 docs/gdd.md）**

两个人、两台电脑、一个 Godot 工程。开工前请先读 `docs/rules.md`，那是我们所有约定的唯一来源。

## 环境要求

| 项 | 版本 | 说明 |
| --- | --- | --- |
| Godot | **4.x（两人必须完全一致）** | 下载**标准版**，不要 .NET/C# 版 |
| Git | 2.30+ | Windows 装完记得配 user.name / user.email |

> 当前锁定的引擎版本：**4.7.2 标准版**（winget 包 `GodotEngine.GodotEngine`；两人必须装同一版本）

## 第一次跑起来（每台电脑都做一遍）

```bash
git clone <仓库地址> game && cd game
```

1. 用 Godot 打开文件夹里的 `project.godot`（不是打开 exe）
2. 确认你装的是 **4.7.2**；版本不同不要改文件，先和另一个人统一版本
3. 按 **F5** 运行
4. 输出面板出现下面的内容，说明这台电脑配好了：

```
==================== 环境 OK ====================
Godot 版本: 4.x.stable.official
运行平台: Windows
=================================================
```

> 如果 Godot 报"场景格式/版本不兼容"，直接在编辑器里新建一个 Node2D 场景，保存覆盖 `scenes/character_demo.tscn` 即可，其余文件不受影响。

## 目录结构

| 目录 | 放什么 | 默认归属 |
| --- | --- | --- |
| `scenes/` | 主场景、全局场景 | B |
| `ui/` | 各种界面场景 | B |
| `levels/` | 关卡布局 | B |
| `scripts/core/` | 全局状态、场景切换 | A |
| `scripts/gameplay/` | 玩家、敌人、规则 | A |
| `scripts/ui/` | 界面脚本 | B |
| `autoload/` | 自动加载单例 | A |
| `assets/` | 美术、音频、字体 | B（A 只读） |
| `docs/` | 文档 | 两人都可改 |
| `tools/` | 构建脚本 | 公共 |

归属只是"默认值"，目的是避免同时改同一个文件，不是壁垒。

## 每天的四步

```bash
git pull --rebase                  # 1. 先同步
git switch -c feat/xxx             # 2. 开短分支（不超过 1 天）
# 干活，随时 F5 跑一遍
git add -A && git commit -m "feat: xxx" && git push -u origin feat/xxx
```

4. 在远程开 PR，让对方看一眼 → **squash 合并** → 删分支

**收工前必须 push。** 留在一台机器上的未提交代码，等于没写。

## 出包

```powershell
.\tools\build.ps1                 # 导出到 build/windows/game.exe
```

第一次导出前，要在 Godot 里建好导出预设（Project → Export → Add → Windows Desktop，名字叫 `Windows Desktop`）。
建好之后的 `export_presets.cfg` 建议取消 gitignore 并提交，这样换机器不用重配。

## 文档索引

| 文件 | 内容 | 什么时候看 |
| --- | --- | --- |
| `docs/rules.md` | **项目总则**：代码风格、分支、所有权、冲突处理 | 开工前通读 |
| `docs/ideas.md` | 玩法候选 + 30 分钟选定法 | Day 2 |
| `docs/gdd.md` | 一页纸设计文档（待填） | 选定玩法后 |
| `docs/week1.md` | 第一周任务板 | 每天 |
| `docs/decisions.md` | 决策记录 | 有分歧时查 |
| `assets/CREDITS.md` | 素材来源登记 | 加素材时 |

## 遇到问题先看这里

| 症状 | 原因 / 处理 |
| --- | --- |
| 打开项目报版本不兼容 | `project.godot` 里 `config/features` 的版本号和实际不符 |
| 拉下来后贴图全丢 | 是不是把 `.godot/` 提交了；删掉本地 `.godot/` 重新打开让 Godot 重新导入 |
| 改完看不出效果 | Godot 有导入缓存，Project → Reload Current Project |
| 别人的机器跑不了 | 先按「第一次跑起来」四步走一遍，不要凭记忆 |
| exe 打不开 | 用 `tools/build.ps1` 打，别手工拷 exe |
| 合并时 .tscn 冲突 | 不要手工修，见 `docs/rules.md` 第 6 节 |
