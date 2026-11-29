from celery import shared_task
from django.core.mail import send_mail
from .cache import update_best_members_cache, update_popular_tags_cache
from .centrifugo import publish_new_answer
from django.conf import settings


@shared_task
def update_popular_tags_task():
    tags = update_popular_tags_cache()
    return len(tags)


@shared_task
def update_best_members_task():
    members = update_best_members_cache()
    return len(members)

@shared_task
def publish_new_answer_task(question_id,payload):
    publish_new_answer(question_id,payload)

@shared_task
def send_email_task(reciever,question_title,answer_author,answer_url):
    subject=f'Новый ответ на вопрос {question_title}'
    message=f'Пользователь {answer_author} оставил ответ на ваш вопрос.\nПосмотреть ответ: {answer_url}'
    send_mail(
        subject=subject,
        message=message,
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[reciever,]
    )