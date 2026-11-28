from celery import shared_task
from .cache import update_best_members_cache, update_popular_tags_cache


@shared_task
def update_popular_tags_task():
    tags = update_popular_tags_cache()
    return len(tags)


@shared_task
def update_best_members_task():
    members = update_best_members_cache()
    return len(members)