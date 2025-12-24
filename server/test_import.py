#!/usr/bin/env python
"""测试导入和环境变量加载"""

import sys
import traceback

try:
    print("=== Testing Start ===")

    # Test 1: Import dotenv
    print("1. Importing dotenv...")
    from dotenv import load_dotenv
    print("   [OK] dotenv imported")

    # Test 2: Load environment variables
    print("2. Loading .env file...")
    load_dotenv()
    print("   [OK] .env loaded")

    # Test 3: Check environment variables
    print("3. Checking environment variables...")
    import os
    deepseek_key = os.getenv("DEEPSEEK_API_KEY")
    polo_key = os.getenv("POLO_API_KEY")
    print(f"   DEEPSEEK_API_KEY: {'[OK] Set' if deepseek_key else '[FAIL] Not set'}")
    print(f"   POLO_API_KEY: {'[OK] Set' if polo_key else '[FAIL] Not set'}")

    # Test 4: Import FastAPI
    print("4. Importing FastAPI...")
    from fastapi import FastAPI
    print("   [OK] FastAPI imported")

    # Test 5: Import service modules
    print("5. Importing service modules...")
    from services.prompt_generator import PromptGeneratorService
    from services.video_generator import VideoGeneratorService
    print("   [OK] Service modules imported")

    print("\n=== All Tests Passed ===")
    sys.exit(0)

except Exception as e:
    print(f"\n[FAIL] Error: {e}")
    print("\nFull error details:")
    traceback.print_exc()
    sys.exit(1)
