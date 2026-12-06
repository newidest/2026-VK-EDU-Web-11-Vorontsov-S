import time
import jwt
import requests
from django.conf import settings

def get_connection_token(user):
    sub=str(user.id) if user.is_authenticated else ''
    payload={'sub':sub,"exp":int(time.time())+3600}
    return jwt.encode(payload,settings.CENTRIFUGO_TOKEN_HMAC_SECRET,algorithm='HS256')

def get_question_channel(question_id):
    return f'{settings.CENTRIFUGO_NAMESPACE}:{question_id}'

def publish_new_answer(question_id, answer_data):
    response = requests.post(
        settings.CENTRIFUGO_API_URL,
        headers={
            'Content-Type': 'application/json',
            'X-API-Key': settings.CENTRIFUGO_API_KEY,
        },
        json={
            'channel': get_question_channel(question_id),
            'data': answer_data,
        },
        timeout=5,
    )
    response.raise_for_status()