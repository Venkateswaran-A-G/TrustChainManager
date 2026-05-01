from django.urls import path
from .views import AnchorView, AnchorStatusView

urlpatterns = [
    path('trigger/', AnchorView.as_view(), name='trigger-anchor'),
    path('status/', AnchorStatusView.as_view(), name='anchor-status'),
]
