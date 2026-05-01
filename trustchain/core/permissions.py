from rest_framework.permissions import BasePermission, SAFE_METHODS


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            (request.user.is_staff or request.user.groups.filter(name='Admin').exists())
        )


class IsAuditor(BasePermission):
    def has_permission(self, request, view):
        return bool(
            request.user and
            request.user.is_authenticated and
            request.user.groups.filter(name__in=['Admin', 'Auditor']).exists()
        )


class IsPublicReadOnly(BasePermission):
    def has_permission(self, request, view):
        return request.method in SAFE_METHODS
