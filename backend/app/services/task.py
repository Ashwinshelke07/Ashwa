"""Task CRUD service — all operations scoped to authenticated user."""

from typing import List, Optional
from sqlalchemy.orm import Session

from app.models.task import Task
from app.schemas.task import TaskCreate, TaskUpdate


def create_task(db: Session, user_id: int, data: TaskCreate) -> Task:
    task = Task(
        title=data.title,
        description=data.description,
        priority=data.priority,
        due_date=data.due_date,
        user_id=user_id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def get_tasks(
    db: Session,
    user_id: int,
    status_filter: Optional[str] = None,
    priority_filter: Optional[str] = None,
    search_query: Optional[str] = None,
    sort_by: Optional[str] = "created_at_desc",
) -> List[Task]:
    query = db.query(Task).filter(Task.user_id == user_id)
    if status_filter:
        query = query.filter(Task.status == status_filter)
    if priority_filter:
        query = query.filter(Task.priority == priority_filter)
    if search_query:
        search = f"%{search_query}%"
        query = query.filter(Task.title.ilike(search) | Task.description.ilike(search))
        
    if sort_by == "created_at_asc":
        query = query.order_by(Task.created_at.asc())
    elif sort_by == "due_date_asc":
        query = query.order_by(Task.due_date.asc().nulls_last())
    elif sort_by == "priority_desc":
        # Custom sorting logic could be complex in SQLite, so we'll just sort alphabetically for now
        # or rely on frontend sorting if complex priority logic is needed.
        # But we can sort by priority field directly:
        query = query.order_by(Task.priority.desc())
    else: # default created_at_desc
        query = query.order_by(Task.created_at.desc())
        
    return query.all()


def get_task(db: Session, user_id: int, task_id: int) -> Optional[Task]:
    return db.query(Task).filter(Task.id == task_id, Task.user_id == user_id).first()


def update_task(db: Session, user_id: int, task_id: int, data: TaskUpdate) -> Optional[Task]:
    task = get_task(db, user_id, task_id)
    if not task:
        return None
    update_data = data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, user_id: int, task_id: int) -> bool:
    task = get_task(db, user_id, task_id)
    if not task:
        return False
    db.delete(task)
    db.commit()
    return True


def get_task_stats(db: Session, user_id: int) -> dict:
    """Return task counts by status for the dashboard."""
    tasks = db.query(Task).filter(Task.user_id == user_id).all()
    return {
        "total": len(tasks),
        "todo": sum(1 for t in tasks if t.status == "todo"),
        "in_progress": sum(1 for t in tasks if t.status == "in_progress"),
        "done": sum(1 for t in tasks if t.status == "done"),
    }
