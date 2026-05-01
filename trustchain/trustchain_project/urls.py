from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
    TokenVerifyView,
)
from core.views import TransactionViewSet, PublicTransactionView, ChainStatsView, DisburseView, MeView

router = DefaultRouter()
router.register(r'transactions', TransactionViewSet, basename='transaction')

urlpatterns = [
    path('admin/', admin.site.urls),

    # JWT Authentication
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/token/verify/', TokenVerifyView.as_view(), name='token_verify'),

    # User profile
    path('api/me/', MeView.as_view(), name='me'),

    # Core API routes
    path('api/', include(router.urls)),
    path('api/public/transactions/', PublicTransactionView.as_view(), name='public-transactions'),
    path('api/stats/', ChainStatsView.as_view(), name='chain-stats'),

    # 3D Visualization endpoint
    path('api/disburse/', DisburseView.as_view(), name='disburse'),

    # Blockchain anchor endpoints
    path('api/blockchain/anchor/', include('blockchain.urls')),
]
