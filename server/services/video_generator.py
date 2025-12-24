"""
视频生成服务
整合 PoloAI 视频生成 API
"""

import os
import time
import requests
import base64
from pathlib import Path
from PIL import Image

class VideoGeneratorService:
    """视频生成服务"""

    def __init__(self):
        # 147AI API 配置 - 从环境变量读取
        self.api_key = os.getenv("VIDEO_API_KEY")  # 改为通用名称
        self.base_url = os.getenv("VIDEO_BASE_URL", "https://147ai.com/v1")

        # 验证 API 密钥
        if not self.api_key:
            print("⚠️ 警告: VIDEO_API_KEY 环境变量未设置，视频生成功能将不可用")

    def validate_image_file(self, image_path):
        """
        验证图片文件是否存在且可读

        参数:
            image_path (str): 图片文件路径

        返回:
            tuple: (is_valid, width, height)
        """
        try:
            with Image.open(image_path) as img:
                width, height = img.size
                return True, width, height
        except Exception as e:
            print(f"❌ 图片验证失败: {e}")
            return False, 0, 0

    def create_video_task(self, prompt, product_name, image_path=None, model="sora2-portrait-15s"):
        """
        创建视频生成任务（147AI API）

        参数:
            prompt (str): Sora prompt
            product_name (str): 产品名称
            image_path (str): 产品图片路径（可选）
            model (str): 使用的模型（默认 sora2-portrait-15s）
                       可选: sora2-portrait-15s, sora2-landscape-6s 等

        返回:
            dict: {"success": bool, "video_id": str, "error": str}
        """
        print(f"\n🎥 创建视频任务: {product_name}")
        print(f"   模型: {model}")

        url = f"{self.base_url}/videos"

        # 准备表单数据（按照 147AI API 要求）
        data = {
            "prompt": prompt,
            "model": model
        }

        files = None
        file_handle = None

        # 如果提供了图片路径，验证并添加图片
        if image_path and os.path.exists(image_path):
            # 验证图片文件
            is_valid, width, height = self.validate_image_file(image_path)

            if not is_valid:
                print(f"   ❌ 错误: 图片文件无效或无法读取")
                return {
                    "success": False,
                    "error": "图片文件无效或无法读取"
                }

            try:
                # 按照 147AI API 要求的格式上传图片
                # files 格式: [('input_reference', (filename, file_object, content_type))]
                file_handle = open(image_path, 'rb')
                filename = os.path.basename(image_path)

                files = {
                    'input_reference': (filename, file_handle, 'application/octet-stream')
                }

                print(f"   ✓ 已添加产品图片 ({width}x{height})")
            except Exception as e:
                print(f"   ⚠️ 图片读取失败: {e}")
                if file_handle:
                    file_handle.close()
                return {
                    "success": False,
                    "error": f"图片读取失败: {str(e)}"
                }

        # 设置请求头（按照 147AI API 要求，需要 Bearer 前缀）
        headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Accept': 'application/json'
        }

        try:
            # 使用 multipart/form-data 格式发送请求
            response = requests.post(url, headers=headers, data=data, files=files, timeout=30)

            if response.status_code == 200 or response.status_code == 201:
                result = response.json()
                video_id = result.get('id') or result.get('video_id')

                print(f"   ✅ 任务创建成功: {video_id}")

                return {
                    "success": True,
                    "video_id": video_id
                }
            else:
                error_msg = f"API 错误: {response.status_code} - {response.text}"
                print(f"   ❌ {error_msg}")
                return {
                    "success": False,
                    "error": error_msg
                }

        except requests.exceptions.Timeout:
            return {
                "success": False,
                "error": "请求超时，请稍后重试"
            }
        except Exception as e:
            return {
                "success": False,
                "error": f"请求失败: {str(e)}"
            }
        finally:
            # 确保文件句柄被关闭
            if file_handle:
                try:
                    file_handle.close()
                except:
                    pass

    def check_video_status(self, video_id):
        """
        查询视频生成状态

        参数:
            video_id (str): 视频任务 ID

        返回:
            dict: 视频状态信息
        """
        url = f"{self.base_url}/videos/{video_id}"

        # 设置请求头（需要 Bearer 前缀）
        headers = {
            'Authorization': f'Bearer {self.api_key}',
            'Accept': 'application/json'
        }

        try:
            response = requests.get(url, headers=headers, timeout=10)

            if response.status_code == 200:
                data = response.json()

                # 检查 API 返回的数据中是否包含错误信息
                if 'error' in data:
                    error_msg = data['error']
                    # 如果 error 是字典，提取 message
                    if isinstance(error_msg, dict):
                        error_msg = error_msg.get('message', str(error_msg))
                    return {
                        "error": str(error_msg)
                    }

                return data
            else:
                return {
                    "error": f"查询失败: {response.status_code} - {response.text}"
                }

        except Exception as e:
            return {
                "error": str(e)
            }

    def wait_for_video(self, video_id, max_wait_time=600, check_interval=10):
        """
        等待视频生成完成

        参数:
            video_id (str): 视频任务 ID
            max_wait_time (int): 最大等待时间（秒）
            check_interval (int): 检查间隔（秒）

        返回:
            str: 视频 URL，失败返回 None
        """
        print(f"\n⏳ 等待视频生成: {video_id}")

        start_time = time.time()

        while time.time() - start_time < max_wait_time:
            result = self.check_video_status(video_id)

            if 'error' in result:
                print(f"\n❌ 查询失败: {result['error']}")
                return None

            status = result.get('status')

            if status == 'completed' or status == 'succeeded':
                video_url = result.get('url') or result.get('video_url') or result.get('download_url')
                print(f"\n✅ 视频生成完成: {video_url}")
                return video_url

            elif status == 'failed' or status == 'error':
                print(f"\n❌ 视频生成失败: {result.get('error', '未知错误')}")
                return None

            else:
                # 仍在处理中
                elapsed = int(time.time() - start_time)
                print(f"   生成中... 已等待: {elapsed}秒 (状态: {status})")

            time.sleep(check_interval)

        print(f"\n⏱️ 超时: 等待时间超过 {max_wait_time} 秒")
        return None
