"""
Prompt 生成服务
整合 deepseek_api_test 的功能
支持多种视频类型，当前只有 life_scene 使用 AI Prompt 工程
"""

import sys
import os
import json
import requests
from pathlib import Path

class PromptGeneratorService:
    """Prompt 生成服务"""

    def __init__(self):
        # API 配置 - 从环境变量读取
        self.api_key = os.getenv("DEEPSEEK_API_KEY")
        self.base_url = os.getenv("DEEPSEEK_BASE_URL", "api.tu-zi.com")

        # 验证 API 密钥
        if not self.api_key:
            print("⚠️ 警告: DEEPSEEK_API_KEY 环境变量未设置，AI 功能将不可用")

        # 加载 prompt 模板（仅用于 life_scene）
        self.prompt_engine_dir = Path(__file__).parent.parent / "prompt_engine"
        self.life_scene_dir = self.prompt_engine_dir / "life_scene"
        self.workflow_prompt = self._load_workflow_prompt()

    def _load_workflow_prompt(self):
        """加载生活场景型的完整工作流 prompt"""
        filepath = self.life_scene_dir / 'complete_workflow_test.txt'
        try:
            with open(filepath, 'r', encoding='utf-8') as f:
                return f.read()
        except FileNotFoundError:
            print(f"⚠️ 警告: 找不到 prompt 文件 {filepath}")
            print(f"   生活场景型 AI 功能将不可用")
            return ""

    def _call_deepseek_api(self, system_prompt, user_input, temperature=0.7, max_tokens=3000):
        """调用 DeepSeek API - 使用 requests 库以更好地处理 SSL"""
        url = f"https://{self.base_url}/v1/chat/completions"

        payload = {
            "model": "deepseek-chat",
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_input}
            ],
            "temperature": temperature,
            "max_tokens": max_tokens
        }

        headers = {
            'Accept': 'application/json',
            'Authorization': f'Bearer {self.api_key}',
            'Content-Type': 'application/json'
        }

        try:
            # 使用 requests 库，禁用 SSL 验证（仅用于解决某些 API 服务器的证书问题）
            response = requests.post(
                url,
                json=payload,
                headers=headers,
                verify=False,
                timeout=30,
                proxies={'http': None, 'https': None}  # 禁用代理
            )

            # 禁用 SSL 警告
            import urllib3
            urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

            if response.status_code == 200:
                result = response.json()
                if "choices" in result and len(result["choices"]) > 0:
                    content = result["choices"][0]["message"]["content"]
                    tokens = result.get("usage", {})
                    return {"success": True, "content": content, "tokens": tokens}
                else:
                    error_msg = result.get("error", "未知错误")
                    return {"success": False, "error": error_msg}
            else:
                return {"success": False, "error": f"HTTP {response.status_code}: {response.text}"}

        except Exception as e:
            return {"success": False, "error": str(e)}

    def generate_themes(self, product_name, selling_points, video_type="life_scene"):
        """
        生成 10 个脚本主题

        参数:
            product_name (str): 产品名称
            selling_points (list): 卖点列表
            video_type (str): 视频类型（默认 life_scene）

        返回:
            dict: {"success": bool, "themes": str, "error": str}
        """
        print(f"\n📝 生成主题: {product_name} (类型: {video_type})")

        # 只有 life_scene 类型才使用 AI Prompt 工程
        if video_type != "life_scene":
            return {
                "success": False,
                "error": f"视频类型 '{video_type}' 暂不支持 AI 主题生成，请使用标准模板"
            }

        # 验证 API 密钥
        if not self.api_key:
            return {
                "success": False,
                "error": "DEEPSEEK_API_KEY 未配置，无法使用 AI 功能"
            }

        # 验证 workflow prompt 是否加载成功
        if not self.workflow_prompt:
            return {
                "success": False,
                "error": "生活场景型 Prompt 模板未加载，无法生成主题"
            }

        # 构建系统 prompt
        system_prompt = self.workflow_prompt.split("第三步：用户选择主题")[0]
        system_prompt += "\n\n现在请根据用户输入的产品信息，生成 10 个中文脚本主题。"

        # 构建用户输入
        selling_points_text = "\n".join([f"{i+1}. {point}" for i, point in enumerate(selling_points)])

        user_input = f"""
【必填】产品名称：
{product_name}

【必填】产品卖点：
{selling_points_text}

请生成 10 个生活化的视频脚本主题（中文输出）。
"""

        # 调用 API
        result = self._call_deepseek_api(system_prompt, user_input, temperature=0.8, max_tokens=2000)

        if result['success']:
            return {
                "success": True,
                "themes": result['content'],
                "tokens": result['tokens']
            }
        else:
            return {
                "success": False,
                "error": result.get('error', '主题生成失败')
            }

    def generate_sora_script(self, product_name, selling_points, themes_content, selected_theme, video_type):
        """
        生成完整的 Sora 视频脚本

        参数:
            product_name (str): 产品名称
            selling_points (list): 卖点列表
            themes_content (str): 生成的主题内容
            selected_theme (str): 用户选择的主题编号
            video_type (str): 视频类型

        返回:
            dict: {"success": bool, "script": str, "sora_prompt": str, "error": str}
        """
        print(f"\n🎬 生成 Sora 脚本: 主题 {selected_theme} (类型: {video_type})")

        # 只有 life_scene 类型才使用 AI Prompt 工程
        if video_type != "life_scene":
            return {
                "success": False,
                "error": f"视频类型 '{video_type}' 暂不支持 AI 脚本生成，请使用标准模板"
            }

        # 验证 API 密钥
        if not self.api_key:
            return {
                "success": False,
                "error": "DEEPSEEK_API_KEY 未配置，无法使用 AI 功能"
            }

        # 验证 workflow prompt 是否加载成功
        if not self.workflow_prompt:
            return {
                "success": False,
                "error": "生活场景型 Prompt 模板未加载，无法生成脚本"
            }

        # 构建系统 prompt
        system_prompt = self.workflow_prompt
        system_prompt += "\n\n现在请根据用户选择的主题，生成完整的 Sora 视频脚本（12秒，9:16竖屏）。"
        system_prompt += "\n\n⚠️ 重要约束：最终的 Sora Prompt 必须 100% 使用英文编写，不能包含任何中文字符。即使产品名称和卖点是中文，也必须翻译成英文后再写入 Sora Prompt。"

        # 构建用户输入
        selling_points_text = "\n".join([f"{i+1}. {point}" for i, point in enumerate(selling_points)])

        user_input = f"""
产品名称: {product_name}

产品卖点:
{selling_points_text}

视频类型: {video_type}

生成的 10 个主题:
{themes_content}

用户选择: 主题 {selected_theme}

请基于用户选择的主题，生成完整的 Sora 视频脚本。
要求：
1. 包含 12 秒时间轴的详细分段（0-3秒、4-7秒、8-10秒、11-12秒）
2. 每个时间段包含详细描述
3. 最后生成一段完整的英文 Sora Prompt（纯英文，不含中文）
4. 确保符合 Sora 技术约束

**关键要求：Sora Prompt 必须 100% 英文输出**
- 产品名称必须翻译成英文或使用英文描述
- 所有场景、动作、情感描述都必须使用英文
- 不允许出现任何中文字符
"""

        # 调用 API
        result = self._call_deepseek_api(system_prompt, user_input, temperature=0.7, max_tokens=3000)

        if result['success']:
            # 提取英文 Sora prompt
            content = result['content']
            lines = content.split('\n')
            prompt_lines = []
            in_prompt = False

            for line in lines:
                if any(marker in line.lower() for marker in ['a 12-second', 'a vertical', 'opening shot', 'scene:']):
                    in_prompt = True
                if in_prompt:
                    if line.strip() and not all(c in '=-*_#' for c in line.strip()):
                        prompt_lines.append(line.strip())

            sora_prompt = ' '.join(prompt_lines) if prompt_lines else content

            return {
                "success": True,
                "script": result['content'],
                "sora_prompt": sora_prompt,
                "tokens": result['tokens']
            }
        else:
            return {
                "success": False,
                "error": result.get('error', '脚本生成失败')
            }
