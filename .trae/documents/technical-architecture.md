## 1. 架构设计

```mermaid
flowchart TD
    "游戏入口(index.html)" --> "游戏引擎(GameEngine)"
    "游戏引擎(GameEngine)" --> "场景管理器(SceneManager)"
    "游戏引擎(GameEngine)" --> "输入管理器(InputManager)"
    "游戏引擎(GameEngine)" --> "碰撞检测(CollisionSystem)"
    "场景管理器(SceneManager)" --> "背景渲染器(BackgroundRenderer)"
    "场景管理器(SceneManager)" --> "机甲渲染器(MechaRenderer)"
    "场景管理器(SceneManager)" --> "HUD渲染器(HUDRenderer)"
    "场景管理器(SceneManager)" --> "结算界面(GameOverScreen)"
    "机甲渲染器(MechaRenderer)" --> "机甲1(Player1)"
    "机甲渲染器(MechaRenderer)" --> "机甲2(Player2)"
```

## 2. 技术选型

- **前端**：纯 HTML5 + CSS3 + JavaScript (Canvas 2D)
- **构建工具**：无需构建工具，直接使用 Vite 开发服务器
- **字体**：Google Fonts - "Press Start 2P" 像素字体
- **图形渲染**：Canvas 2D API，逐像素绘制角色精灵
- **游戏循环**：requestAnimationFrame 驱动，60fps 目标帧率

## 3. 项目结构

```
/workspace/mecha-game/
├── index.html              # 游戏入口页面
├── style.css               # 全局样式
├── js/
│   ├── main.js             # 游戏入口，初始化
│   ├── engine.js           # 游戏引擎核心（游戏循环）
│   ├── input.js            # 输入管理器
│   ├── mecha.js            # 机甲类（状态、属性、渲染）
│   ├── background.js       # 背景渲染
│   ├── hud.js              # HUD界面（血量条、操作提示）
│   └── gameover.js         # 结算界面
```

## 4. 核心类设计

### 4.1 机甲类 (Mecha)

| 属性/方法 | 类型 | 说明 |
|-----------|------|------|
| x, y | Number | 位置坐标 |
| hp, maxHp | Number | 当前/最大血量 |
| width, height | Number | 碰撞体尺寸 |
| speed | Number | 移动速度 |
| state | String | 当前状态：idle/walk/attack/defend/hit |
| facing | Number | 朝向：1=右，-1=左 |
| attackCooldown | Number | 攻击冷却计时器 |
| attackRange | Number | 攻击范围 |
| damage | Number | 攻击伤害 |
| defense | Number | 防御减伤率 |
| update() | Method | 每帧更新状态 |
| draw(ctx) | Method | 绘制机甲 |
| attack() | Method | 执行攻击 |
| defend() | Method | 执行防御 |
| takeDamage(dmg) | Method | 受击处理 |

### 4.2 游戏引擎 (GameEngine)

| 属性/方法 | 说明 |
|-----------|------|
| canvas, ctx | 画布对象 |
| player1, player2 | 两个机甲实例 |
| input | 输入管理器实例 |
| gameOver | 游戏是否结束 |
| winner | 胜利者 |
| init() | 初始化游戏 |
| gameLoop() | 游戏主循环 |
| checkCollisions() | 碰撞检测 |
| reset() | 重置游戏 |

### 4.3 输入管理器 (InputManager)

| 属性/方法 | 说明 |
|-----------|------|
| keys | 当前按键状态 Map |
| isDown(key) | 检查按键是否按下 |
| setup() | 绑定键盘事件 |

## 5. 精灵设计

机甲使用 Canvas 像素绘制方案，通过 2D 数组定义像素块颜色：

- **玩家1（红色机甲）**：主色调红色 #E74C3C，辅色橙色 #E67E22，金属灰 #7F8C8D
- **玩家2（蓝色机甲）**：主色调蓝色 #3498DB，辅色青色 #1ABC9C，金属灰 #7F8C8D

每个机甲动画帧使用 16x16 像素网格，通过帧序列实现动画：

| 动画状态 | 帧数 | 说明 |
|----------|------|------|
| idle | 2帧 | 轻微上下浮动 |
| walk | 2帧 | 腿部交替摆动 |
| attack | 3帧 | 出拳动作序列 |
| defend | 1帧 | 交叉手臂防御姿态 |
| hit | 1帧 | 后仰受击姿态 |

## 6. 游戏循环流程

```mermaid
flowchart TD
    "requestAnimationFrame" --> "更新输入状态"
    "更新输入状态" --> "更新玩家1状态"
    "更新输入状态" --> "更新玩家2状态"
    "更新玩家1状态" --> "碰撞检测"
    "更新玩家2状态" --> "碰撞检测"
    "碰撞检测" --> "绘制背景"
    "绘制背景" --> "绘制机甲"
    "绘制机甲" --> "绘制HUD"
    "绘制HUD" --> "检查游戏结束"
    "检查游戏结束" --> "否" --> "requestAnimationFrame"
    "检查游戏结束" --> "是" --> "绘制结算界面"
```

## 7. 碰撞检测规则

- 攻击碰撞：攻击方前方矩形范围与对方碰撞体矩形重叠
- 边界限制：机甲不可移出画布左右边界
- 地面限制：机甲固定在地面 Y 位置

## 8. 资源方案

- **字体**：Google Fonts "Press Start 2P"（外部加载）
- **图形**：全部使用 Canvas 2D API 像素绘制，无需外部图片资源
- **音效**：无音效（MVP 版本暂不包含）
- **背景**：程序化生成的像素风格场景（星空、地面、建筑剪影）