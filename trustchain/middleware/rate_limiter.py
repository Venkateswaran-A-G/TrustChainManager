from django.core.cache import cache
from django.http import JsonResponse
from django.utils.deprecation import MiddlewareMixin


class RateLimitMiddleware(MiddlewareMixin):
    def process_request(self, request):
        if not request.path.startswith('/api/'):
            return None

        ip = self.get_client_ip(request)
        cache_key = f'rate_limit:{ip}'
        request_count = cache.get(cache_key, 0)

        limit = 1000
        window = 3600

        if request_count >= limit:
            return JsonResponse({
                'error': 'Rate limit exceeded',
                'detail': f'Maximum {limit} requests per hour allowed',
            }, status=429)

        if request_count == 0:
            cache.set(cache_key, 1, window)
        else:
            cache.incr(cache_key)

        return None

    def get_client_ip(self, request):
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            return x_forwarded_for.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR', '')
