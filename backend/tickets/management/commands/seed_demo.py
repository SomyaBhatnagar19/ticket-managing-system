from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model

from accounts.models import (
    Client,
    Department,
    Property,
    Floor,
    IssueType,
)

from tickets.models import Ticket, TicketActivity

User = get_user_model()


class Command(BaseCommand):

    help = "Seed ticket management demo data"

    def handle(self, *args, **kwargs):

        client, _ = Client.objects.get_or_create(
            name="Harness"
        )

        it, _ = Department.objects.get_or_create(name="IT")
        electrical, _ = Department.objects.get_or_create(name="Electrical")
        housekeeping, _ = Department.objects.get_or_create(name="Housekeeping")

        prop, _ = Property.objects.get_or_create(
            name="Harness-1317",
            client=client
        )

        floors = []

        for name in ["Ground Floor", "First Floor", "Second Floor", "Third Floor"]:
            floor, _ = Floor.objects.get_or_create(
                property=prop,
                name=name
            )
            floors.append(floor)

        issue_configs = [
            ("Internet not working", it),
            ("Printer not working", it),
            ("AC not cooling", electrical),
            ("Lights flickering", electrical),
            ("Pantry not cleaned", housekeeping),
            ("Water leakage", housekeeping),
        ]

        issues = []
        issue_departments = {}

        for name, department in issue_configs:
            issue, _ = IssueType.objects.get_or_create(
                name=name
            )
            issues.append(issue)
            issue_departments[issue.id] = department

        def make_user(username, role, department=None):

            user, created = User.objects.get_or_create(
                username=username,
                defaults={
                    "email": f"{username}@demo.com",
                    "role": role,
                    "department": department,
                    "client": client if role == User.Role.CLIENT else None,
                }
            )

            if created:
                user.set_password("Demo@123")
                user.save()

            return user

        client_user = make_user(
            "client",
            User.Role.CLIENT
        )

        manager = make_user(
            "facility",
            User.Role.FACILITY_MANAGER
        )

        manager.managed_properties.add(prop)
        manager.accessible_clients.add(client)

        poc = make_user(
            "poc",
            User.Role.DEPARTMENT_POC,
            it
        )

        poc.accessible_clients.add(client)

        worker = make_user(
            "worker",
            User.Role.WORKER,
            it
        )

        worker.accessible_clients.add(client)

        for index in range(1, 26):

            issue = issues[(index - 1) % len(issues)]
            department = issue_departments[issue.id]

            ticket, created = Ticket.objects.get_or_create(
                ticket_number=f"TKT-{1000 + index}",
                defaults={
                    "client": client,
                    "property": prop,
                    "created_by": client_user,
                    "department": department,
                    "description": f"Sample issue number {index}",
                    "status": Ticket.Status.PENDING_ASSIGNMENT,
                }
            )

            if created:

                ticket.issues.set([issue])
                ticket.floors.set([floors[index % len(floors)]])

                TicketActivity.objects.create(
                    ticket=ticket,
                    performed_by=client_user,
                    activity_type="CREATED",
                    description="Sample ticket created."
                )

        self.stdout.write(
            self.style.SUCCESS(
                "Demo data created successfully."
            )
        )