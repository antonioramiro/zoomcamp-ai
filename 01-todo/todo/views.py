from django.shortcuts import render, get_object_or_404
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import ensure_csrf_cookie
import json
from .models import Task

@ensure_csrf_cookie
def index(request):
    tasks = Task.objects.all().order_by('-created_at')
    return render(request, 'todo/index.html', {'tasks': tasks})

@require_http_methods(["POST"])
def add_task(request):
    try:
        data = json.loads(request.body)
        title = data.get('title')
        if not title:
            return JsonResponse({'error': 'Title is required'}, status=400)
        
        task = Task.objects.create(title=title)
        return JsonResponse({
            'id': task.id,
            'title': task.title,
            'completed': task.completed,
            'created_at': task.created_at.isoformat()
        })
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

@require_http_methods(["POST"])
def update_task(request, task_id):
    task = get_object_or_404(Task, id=task_id)
    try:
        data = json.loads(request.body)
        if 'completed' in data:
            task.completed = data['completed']
        if 'title' in data:
            task.title = data['title']
        task.save()
        return JsonResponse({
            'id': task.id,
            'title': task.title,
            'completed': task.completed
        })
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

@require_http_methods(["DELETE"])
def delete_task(request, task_id):
    task = get_object_or_404(Task, id=task_id)
    task.delete()
    return JsonResponse({'success': True})
