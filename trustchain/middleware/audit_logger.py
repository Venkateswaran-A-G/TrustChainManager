import logging
import json
from django.utils.deprecation import MiddlewareMixin

logger = logging.getLogger('audit')


class AuditLogMiddleware(MiddlewareMixin):
    def process_request(self, request):
        if request.path.startswith('/api/'):
            user = request.user if hasattr(request, 'user') and request.user.is_authenticated else 'Anonymous'

            log_data = {
                'user': str(user),
                'method': request.method,
                'path': request.path,
                'ip': self.get_client_ip(request),
                'user_agent': request.META.get('HTTP_USER_AGENT', ''),
            }

            logger.info(f'API_REQUEST: {json.dumps(log_data)}')

    def process_response(self, request, response):
        if request.path.startswith('/api/'):
            logger.info(f'API_RESPONSE: {request.path} - Status: {response.status_code}')
        return response

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '')
