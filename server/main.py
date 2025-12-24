"""
AdVision 后端 API 服务器
FastAPI + Python 3.x
"""

# ⚠️ 重要：必须在导入其他模块之前加载环境变量
from dotenv import load_dotenv
load_dotenv()

from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import base64
import os
from pathlib import Path

# 导入业务逻辑模块
from services.video_generator import VideoGeneratorService
from services.prompt_generator import PromptGeneratorService

app = FastAPI(
    title="AdVision API",
    description="AI 商品广告视频生成平台 API",
    version="1.0.0"
)

# CORS 配置 - 允许前端访问
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 开发环境允许所有源（生产环境需改为具体域名）
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================== 数据模型 ====================

class ProductInfo(BaseModel):
    """产品信息"""
    productName: str
    sellingPoints: List[str]
    videoType: str

class GenerateThemesRequest(BaseModel):
    """生成主题请求"""
    productName: str
    sellingPoints: List[str]
    videoType: str  # 添加视频类型字段

class GenerateThemesResponse(BaseModel):
    """生成主题响应"""
    success: bool
    themes: Optional[str] = None
    error: Optional[str] = None

class GenerateScriptRequest(BaseModel):
    """生成脚本请求"""
    productName: str
    sellingPoints: List[str]
    themesContent: str
    selectedTheme: str
    videoType: str

class GenerateScriptResponse(BaseModel):
    """生成脚本响应"""
    success: bool
    script: Optional[str] = None
    soraPrompt: Optional[str] = None
    error: Optional[str] = None

class GenerateVideoRequest(BaseModel):
    """生成视频请求"""
    soraPrompt: str
    productName: str
    productImage: Optional[str] = None  # Base64 编码的图片

class GenerateVideoResponse(BaseModel):
    """生成视频响应"""
    success: bool
    videoId: Optional[str] = None
    videoUrl: Optional[str] = None
    error: Optional[str] = None

class VideoStatusResponse(BaseModel):
    """视频状态响应"""
    success: bool
    status: Optional[str] = None
    videoUrl: Optional[str] = None
    error: Optional[str] = None

# ==================== 初始化服务 ====================

prompt_service = PromptGeneratorService()
video_service = VideoGeneratorService()

# ==================== API 路由 ====================

@app.get("/")
async def root():
    """API 根路径"""
    return {
        "message": "AdVision API Server",
        "version": "1.0.0",
        "status": "running"
    }

@app.get("/health")
async def health_check():
    """健康检查"""
    return {"status": "healthy"}

# ==================== 主题生成 ====================

@app.post("/api/generate-themes", response_model=GenerateThemesResponse)
async def generate_themes(request: GenerateThemesRequest):
    """
    生成 10 个脚本主题
    只有 life_scene 类型支持 AI 生成，其他类型返回错误提示
    """
    try:
        result = prompt_service.generate_themes(
            product_name=request.productName,
            selling_points=request.sellingPoints,
            video_type=request.videoType  # 传递视频类型
        )

        if result['success']:
            return GenerateThemesResponse(
                success=True,
                themes=result['themes']
            )
        else:
            return GenerateThemesResponse(
                success=False,
                error=result.get('error', '主题生成失败')
            )

    except Exception as e:
        return GenerateThemesResponse(
            success=False,
            error=f"服务器错误: {str(e)}"
        )

# ==================== 脚本生成 ====================

@app.post("/api/generate-script", response_model=GenerateScriptResponse)
async def generate_script(request: GenerateScriptRequest):
    """
    生成完整的 Sora 视频脚本
    """
    try:
        result = prompt_service.generate_sora_script(
            product_name=request.productName,
            selling_points=request.sellingPoints,
            themes_content=request.themesContent,
            selected_theme=request.selectedTheme,
            video_type=request.videoType
        )

        if result['success']:
            return GenerateScriptResponse(
                success=True,
                script=result['script'],
                soraPrompt=result['sora_prompt']
            )
        else:
            return GenerateScriptResponse(
                success=False,
                error=result.get('error', '脚本生成失败')
            )

    except Exception as e:
        return GenerateScriptResponse(
            success=False,
            error=f"服务器错误: {str(e)}"
        )

# ==================== 视频生成 ====================

@app.post("/api/generate-video", response_model=GenerateVideoResponse)
async def generate_video(request: GenerateVideoRequest):
    """
    提交视频生成任务
    """
    try:
        # 如果有图片，先保存
        image_path = None
        if request.productImage:
            # 解码 Base64 图片
            image_data = base64.b64decode(request.productImage.split(',')[1] if ',' in request.productImage else request.productImage)

            # 保存到临时目录
            temp_dir = Path("temp")
            temp_dir.mkdir(exist_ok=True)
            image_path = temp_dir / f"{request.productName}_{int(os.times().elapsed * 1000)}.png"

            with open(image_path, 'wb') as f:
                f.write(image_data)

        # 提交视频生成任务
        result = video_service.create_video_task(
            prompt=request.soraPrompt,
            product_name=request.productName,
            image_path=str(image_path) if image_path else None
        )

        if result['success']:
            return GenerateVideoResponse(
                success=True,
                videoId=result['video_id']
            )
        else:
            return GenerateVideoResponse(
                success=False,
                error=result.get('error', '视频任务创建失败')
            )

    except Exception as e:
        return GenerateVideoResponse(
            success=False,
            error=f"服务器错误: {str(e)}"
        )

# ==================== 视频状态查询 ====================

@app.get("/api/video-status/{video_id}", response_model=VideoStatusResponse)
async def get_video_status(video_id: str):
    """
    查询视频生成状态
    """
    try:
        result = video_service.check_video_status(video_id)

        if 'error' not in result:
            return VideoStatusResponse(
                success=True,
                status=result.get('status'),
                videoUrl=result.get('url') or result.get('video_url') or result.get('download_url')
            )
        else:
            # 处理错误：可能是字符串或字典
            error_msg = result['error']
            if isinstance(error_msg, dict):
                # 如果是字典，提取 message 字段或转��� JSON 字符串
                error_msg = error_msg.get('message', str(error_msg))

            return VideoStatusResponse(
                success=False,
                error=str(error_msg)  # 确保是字符串
            )

    except Exception as e:
        return VideoStatusResponse(
            success=False,
            error=f"服务器错误: {str(e)}"
        )

# ==================== 图片上传（可选） ====================

@app.post("/api/upload-image")
async def upload_image(file: UploadFile = File(...)):
    """
    上传产品图片
    """
    try:
        # 验证文件类型
        if not file.content_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="文件必须是图片")

        # 读取文件内容
        contents = await file.read()

        # 转换为 Base64
        base64_image = base64.b64encode(contents).decode('utf-8')

        return {
            "success": True,
            "filename": file.filename,
            "base64": f"data:{file.content_type};base64,{base64_image}"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"上传失败: {str(e)}")

# ==================== 启动配置 ====================

if __name__ == "__main__":
    import uvicorn

    print("\n" + "=" * 80)
    print("🚀 AdVision API Server 启动中...")
    print("=" * 80)
    print("📡 API 文档: http://localhost:8000/docs")
    print("📊 健康检查: http://localhost:8000/health")
    print("=" * 80 + "\n")

    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,  # 开发模式热重载
        log_level="info"
    )
