"""API v1 - Audit Log Routes"""
from fastapi import APIRouter, Depends, Request
from typing import Optional
from datetime import datetime, timedelta
import random
from app.schemas.common import ApiResponse
from app.api.deps import get_current_user, require_permission

router = APIRouter(prefix="/audit", tags=["审计日志"])

# Mock audit logs
def _generate_audit_logs(count: int = 300):
    actions = [
        ("登录系统", "auth", "用户登录成功"),
        ("取消任务", "job", "取消备份任务 Job#100042"),
        ("暂停任务", "job", "暂停备份任务 Job#100038"),
        ("恢复任务", "job", "恢复备份任务 Job#100038"),
        ("查询Catalog", "catalog", "查询客户端 prod-db-01 的备份镜像"),
        ("导出Catalog", "catalog", "导出Catalog查询结果"),
        ("修改用户", "user", "修改用户 operator 的角色"),
        ("创建角色", "role", "创建角色'只读用户'"),
        ("修改配置", "system", "修改NBU连接配置 nbu-master-01"),
        ("删除任务", "job", "删除过期任务记录"),
    ]
    usernames = ["admin", "backup_admin", "operator", "auditor", "user"]
    logs = []
    for i in range(count):
        act = actions[i % len(actions)]
        logs.append({
            "id": i + 1,
            "username": usernames[i % len(usernames)],
            "action": act[0],
            "resource": act[1],
            "detail": act[2],
            "ip_address": f"192.168.{random.randint(1, 10)}.{random.randint(1, 254)}",
            "created_at": (datetime.now() - timedelta(minutes=i * 15)).strftime("%Y-%m-%d %H:%M:%S"),
            "result": "success" if random.random() > 0.05 else "failure",
        })
    return logs

MOCK_AUDIT_LOGS = _generate_audit_logs()


@router.get("/logs", response_model=ApiResponse)
async def get_audit_logs(
    request: Request,
    username: Optional[str] = None,
    action: Optional[str] = None,
    page: int = 1,
    pageSize: int = 20,
    current_user: dict = Depends(require_permission("audit:view")),
):
    """获取审计日志列表"""
    logs = MOCK_AUDIT_LOGS
    if username:
        logs = [l for l in logs if username.lower() in l["username"].lower()]
    if action:
        logs = [l for l in logs if action in l["action"]]
    total = len(logs)
    start = (page - 1) * pageSize
    items = logs[start:start + pageSize]
    return ApiResponse(data={"items": items, "total": total, "page": page, "pageSize": pageSize})
