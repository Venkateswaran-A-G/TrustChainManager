from django.core.management.base import BaseCommand
from django.contrib.auth.models import Group, Permission, User
from django.contrib.contenttypes.models import ContentType
from core.models import Transaction


class Command(BaseCommand):
    help = 'Set up user roles and permissions for TrustChain'

    def handle(self, *args, **kwargs):
        admin_group, _ = Group.objects.get_or_create(name='Admin')
        auditor_group, _ = Group.objects.get_or_create(name='Auditor')

        content_type = ContentType.objects.get_for_model(Transaction)

        admin_permissions = Permission.objects.filter(content_type=content_type)
        admin_group.permissions.set(admin_permissions)

        view_permission = Permission.objects.get(
            codename='view_transaction',
            content_type=content_type,
        )
        auditor_group.permissions.set([view_permission])

        self.stdout.write(self.style.SUCCESS('Successfully created roles: Admin, Auditor'))

        if not User.objects.filter(username='admin').exists():
            admin_user = User.objects.create_superuser(
                username='admin',
                email='admin@trustchain.gov',
                password='admin123',
            )
            admin_user.groups.add(admin_group)
            self.stdout.write(self.style.SUCCESS('Created admin user: admin / admin123'))

        if not User.objects.filter(username='auditor').exists():
            auditor_user = User.objects.create_user(
                username='auditor',
                email='auditor@trustchain.gov',
                password='auditor123',
            )
            auditor_user.groups.add(auditor_group)
            self.stdout.write(self.style.SUCCESS('Created auditor user: auditor / auditor123'))
