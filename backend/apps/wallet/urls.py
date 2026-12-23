from django.urls import path
from rest_framework.routers import DefaultRouter

from apps.wallet.views.admin import WalletAdminViewSet, WithdrawalAdminViewSet
from apps.wallet.views.customer import MyTransactionViewSet, MyWalletView, MyWithdrawalViewSet

router = DefaultRouter()
router.register("transactions", MyTransactionViewSet, basename="wallet-transaction")
router.register("withdrawals", MyWithdrawalViewSet, basename="wallet-withdrawal")

urlpatterns = [path("", MyWalletView.as_view(), name="wallet"), *router.urls]

admin_router = DefaultRouter()
admin_router.register("wallets", WalletAdminViewSet, basename="admin-wallet")
admin_router.register("withdrawals", WithdrawalAdminViewSet, basename="admin-withdrawal")
admin_urlpatterns = admin_router.urls
