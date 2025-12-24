# Prompt Engine 说明文档

## 📁 目录结构

```
prompt_engine/
└── life_scene/              # 生活场景型 Prompt 工程
    ├── 01_system_role.txt
    ├── 02_universal_input.txt
    ├── 03_lifestyle_scene_ideas.txt
    ├── 04_scene_selection_lock.txt
    ├── 05_universal_sora_script.txt
    ├── 06_visual_expression_rules.txt
    ├── 07_sora_stability_guard.txt
    └── complete_workflow_test.txt
```

---

## 🎯 功能概述

Prompt Engine 是 AI 视频脚本生成的核心模块，使用 DeepSeek API 动态生成高质量的视频脚本。

**当前支持的视频类型：**
- ✅ **life_scene** (生活场景型) - 已完整实现 AI Prompt 工程
- ⏸️ **feature_explain** (卖点讲解型) - 待开发
- ⏸️ **unboxing** (开箱直拍型) - 待开发
- ⏸️ **buyer_seller_show** (买家卖家秀型) - 待开发
- ⏸️ **comparison_review** (测评对比型) - 待开发
- ⏸️ **story_drama** (剧情演绎型) - 待开发

---

## 🏠 Life Scene（生活场景型）

### 完整工作流程

```
步骤1: 用户输入产品信息（名称 + 卖点）
  ↓
步骤2: AI 生成 10 个生活化主题
  ↓
步骤3: 用户选择 1 个主题
  ↓
步骤4: AI 生成完整的 Sora 视频脚本（12秒，9:16）
  ↓
步骤5: 提交给 PoloAI 生成视频
```

### Prompt 文件说明

| 文件名 | 用途 | 内容简介 |
|--------|------|----------|
| **01_system_role.txt** | 系统角色定义 | 定义 AI 的角色和核心能力 |
| **02_universal_input.txt** | 通用输入模板 | 规范用户输入格式 |
| **03_lifestyle_scene_ideas.txt** | 生活场景创意规则 | 如何生成单一场景的生活化主题 |
| **04_scene_selection_lock.txt** | 场景选择锁定 | 用户选择主题后的锁定逻辑 |
| **05_universal_sora_script.txt** | Sora 脚本模板 | 12秒竖屏视频的脚本结构 |
| **06_visual_expression_rules.txt** | 视觉表达规则 | 如何用视觉传达不同的卖点 |
| **07_sora_stability_guard.txt** | Sora 稳定性守护 | 确保符合 Sora 技术约束 |
| **complete_workflow_test.txt** | 完整工作流 | 整合所有步骤的完整 Prompt |

### 核心设计原则

#### 1. 单一场景原则
- 每个主题只使用一个连续场景
- 不切换地点，不做前后对比
- 产品自然融入场景，不刻意展示

#### 2. 生活化表达
- 真实的日常生活场景
- 自然的人物情感
- 可拍摄、可实现的视觉描述

#### 3. Sora 技术约束
- 12秒时长，9:16竖屏
- 避免物体变形、扭曲
- 避免文字叠加（除产品本身标识）
- 单一主要人物
- 一个产品实例

### 时间轴结构

```
[0-3秒]  场景建立
         ├─ 环境介绍
         ├─ 自然环境动态
         └─ 平静、可共鸣的氛围

[4-7秒]  产品出现
         ├─ 产品自然融入场景
         ├─ 简单、直觉的互动
         └─ 聚焦存在感，而非操作

[8-10秒] 情感高潮
         ├─ 主体展现正面情绪
         └─ 环境氛围微妙提升

[11-12秒] 收尾画面
         ├─ 清晰的产品呈现
         └─ 情感上令人满意的结尾
```

---

## 🔧 使用方法

### 在代码中调用

```python
from services.prompt_generator import PromptGeneratorService

# 初始化服务
prompt_service = PromptGeneratorService()

# 生成 10 个主题（只支持 life_scene）
result = prompt_service.generate_themes(
    product_name="智能保温杯",
    selling_points=["保温效果好", "轻便", "时尚外观"],
    video_type="life_scene"
)

if result['success']:
    themes = result['themes']  # 10个主题文本
    print(themes)
else:
    print(f"错误: {result['error']}")

# 生成 Sora 脚本
script_result = prompt_service.generate_sora_script(
    product_name="智能保温杯",
    selling_points=["保温效果好", "轻便", "时尚外观"],
    themes_content=themes,
    selected_theme="3",  # 用户选择的主题编号
    video_type="life_scene"
)

if script_result['success']:
    full_script = script_result['script']      # 完整脚本（中文）
    sora_prompt = script_result['sora_prompt']  # Sora Prompt（英文）
    print(sora_prompt)
```

### API 调用

#### 1. 生成主题

**请求：**
```http
POST /api/generate-themes
Content-Type: application/json

{
  "productName": "智能保温杯",
  "sellingPoints": ["保温效果好", "轻便", "时尚外观"],
  "videoType": "life_scene"
}
```

**响应（成功）：**
```json
{
  "success": true,
  "themes": "主题 1：【晨跑后的温暖时刻】\n场景环境：清晨公园长椅...\n\n主题 2：..."
}
```

**响应（其他类型）：**
```json
{
  "success": false,
  "error": "视频类型 'feature_explain' 暂不支持 AI 主题生成，请使用标准模板"
}
```

#### 2. 生成 Sora 脚本

**请求：**
```http
POST /api/generate-script
Content-Type: application/json

{
  "productName": "智能保温杯",
  "sellingPoints": ["保温效果好", "轻便", "时尚外观"],
  "themesContent": "主题 1：...\n主题 2：...",
  "selectedTheme": "3",
  "videoType": "life_scene"
}
```

**响应（成功）：**
```json
{
  "success": true,
  "script": "【0-3秒】场景建立\n镜头：...",
  "soraPrompt": "A 12-second vertical (9:16) lifestyle commercial video..."
}
```

---

## 🚀 扩展指南

如果需要支持其他视频类型（如 feature_explain、unboxing 等），请按以下步骤操作：

### 1. 创建新类型的 Prompt 目录

```bash
mkdir server/prompt_engine/feature_explain
```

### 2. 编写对应的 Prompt 文件

参考 `life_scene/` 目录下的文件结构，为新类型创建对应的 8 个 Prompt 文件：

- `01_system_role.txt` - 调整系统角色描述
- `03_xxx_ideas.txt` - **关键**：针对新类型的创意生成规则
- `05_universal_sora_script.txt` - **关键**：调整脚本结构
- `complete_workflow_test.txt` - 整合完整工作流

### 3. 修改代码逻辑

在 `server/services/prompt_generator.py` 中：

```python
def generate_themes(self, product_name, selling_points, video_type="life_scene"):
    # 移除类型限制
    if video_type not in ["life_scene", "feature_explain", "unboxing"]:
        return {"success": False, "error": f"不支持的视频类型: {video_type}"}

    # 加载对应类型的 workflow prompt
    prompt_dir = self.prompt_engine_dir / video_type
    workflow_file = prompt_dir / "complete_workflow_test.txt"

    # ... 其余逻辑
```

### 4. 测试新类型

确保新类型的 Prompt 工程能够：
- 生成符合类型特点的 10 个主题
- 生成符合 Sora 约束的脚本
- 提取正确的英文 Sora Prompt

---

## ⚠️ 注意事项

### 环境变量配置

确保在 `server/.env` 中配置：

```env
DEEPSEEK_API_KEY=sk-xxx...
DEEPSEEK_BASE_URL=api.tu-zi.com
```

### 常见问题

**Q: 为什么其他视频类型返回错误？**
A: 当前只有 `life_scene` 实现了 AI Prompt 工程，其他类型需要参考扩展指南进行开发。

**Q: 如何调整生成的主题数量？**
A: 修改 `complete_workflow_test.txt` 中的"生成 10 个主题"描述，同时调整代码中的 `max_tokens` 参数。

**Q: 如何优化 Prompt 提取逻辑？**
A: 在 `prompt_generator.py` 的 `generate_sora_script()` 方法中，调整 `prompt_lines` 的提取规则。

---

## 📚 参考资料

- **测试实现**：`/deepseek_api_test/` 目录包含完整的测试代码和示例
- **Sora 约束**：参考 `07_sora_stability_guard.txt`
- **视觉表达**：参考 `06_visual_expression_rules.txt`

---

**最后更新：** 2025-12-19
**维护者：** AdVision Team
