from datetime import timedelta
from django.core.cache import cache
from django.db.models import IntegerField, OuterRef, Subquery, Sum
from django.db.models.functions import Coalesce
from django.utils import timezone

from core.models import Profile
from .models import Answer, Question, Tag

POPULAR_TAGS_CACHE_KEY = 'sidebar:popular_tags'
BEST_MEMBERS_CACHE_KEY = 'sidebar:best_members'
SIDEBAR_CACHE_TIMEOUT = 60 * 15 


def fetch_popular_tags(limit=10):
    return list(Tag.objects.popular(limit=limit, days=90))


def update_popular_tags_cache(limit=10):
    tags = fetch_popular_tags(limit=limit)
    cache.set(POPULAR_TAGS_CACHE_KEY, tags, timeout=SIDEBAR_CACHE_TIMEOUT)
    return tags


def get_popular_tags(limit=10):
    tags = cache.get(POPULAR_TAGS_CACHE_KEY)
    if tags is None:
        tags = update_popular_tags_cache(limit=limit)
    return tags

def fetch_best_members(limit=10, days=7):
    since = timezone.now() - timedelta(days=days)

    q_score = (
        Question.all_objects.filter(is_active=True, user=OuterRef('pk'), created__gte=since)
        .values('user')
        .annotate(total=Sum('rating'))
        .values('total')[:1]
    )
    a_score = (
        Answer.all_objects.filter(is_active=True, user=OuterRef('pk'), created__gte=since)
        .values('user')
        .annotate(total=Sum('rating'))
        .values('total')[:1]
    )

    return list(
        Profile.objects.select_related('user')
        .annotate(
            total_rating=(
                Coalesce(Subquery(q_score, output_field=IntegerField()), 0)
                + Coalesce(Subquery(a_score, output_field=IntegerField()), 0)
            )
        )
        .order_by('-total_rating', 'pk')[:limit]
    )

def update_best_members_cache(limit=10):
    members = fetch_best_members(limit=limit, days=7)
    cache.set(BEST_MEMBERS_CACHE_KEY, members, timeout=SIDEBAR_CACHE_TIMEOUT)
    return members


def get_best_members(limit=10):
    members = cache.get(BEST_MEMBERS_CACHE_KEY)
    if members is None:
        members = update_best_members_cache(limit=limit)
    return members