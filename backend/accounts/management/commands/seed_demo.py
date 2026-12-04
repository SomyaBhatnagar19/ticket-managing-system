from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import Department, IssueType


class Command(BaseCommand):
    help = "Create demo departments and assign departments to issue types"

    @transaction.atomic
    def handle(self, *args, **options):
        departments = {}

        for name in ["IT", "Electrical", "Housekeeping"]:
            department, _ = Department.objects.get_or_create(name=name)
            departments[name] = department

        issue_configs = [
            ("Internet not working", "IT"),
            ("Printer not working", "IT"),
            ("AC not cooling", "Electrical"),
            ("Lights flickering", "Electrical"),
            ("Pantry not cleaned", "Housekeeping"),
            ("Water leakage", "Housekeeping"),
        ]

        for issue_name, department_name in issue_configs:
            IssueType.objects.update_or_create(
                name=issue_name,
                defaults={"department": departments[department_name]}
            )

        self.stdout.write(
            self.style.SUCCESS(
                "Demo departments and issue types updated successfully!"
            )
        )