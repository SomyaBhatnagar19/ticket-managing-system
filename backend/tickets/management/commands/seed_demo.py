from django.apps import apps
from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import Department, IssueType, User


class Command(BaseCommand):
    help = "Seed demo departments, issue types, clients, properties, floors, and role users"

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
                defaults={"department": departments[department_name]},
            )

        Client = apps.get_model("accounts", "Client") if apps.is_installed("accounts") else None
        Property = apps.get_model("accounts", "Property") if apps.is_installed("accounts") else None
        Floor = apps.get_model("accounts", "Floor") if apps.is_installed("accounts") else None

        demo_client = None
        demo_property = None

        if Client is not None:
            client_fields = {f.name for f in Client._meta.get_fields()}
            client_defaults = {}
            if "code" in client_fields:
                client_defaults["code"] = "HARNESS"
            demo_client, _ = Client.objects.get_or_create(
                name="Harness",
                defaults=client_defaults,
            )

        if Property is not None and demo_client is not None:
            prop_fields = {f.name for f in Property._meta.get_fields()}
            prop_lookup = {"name": "Harness-1317"}
            prop_defaults = {}
            if "client" in prop_fields:
                prop_defaults["client"] = demo_client
            demo_property, _ = Property.objects.get_or_create(
                **prop_lookup,
                defaults=prop_defaults,
            )
            if "client" in prop_fields and getattr(demo_property, "client_id", None) != demo_client.id:
                demo_property.client = demo_client
                demo_property.save(update_fields=["client"])

        if Floor is not None and demo_property is not None:
            floor_fields = {f.name for f in Floor._meta.get_fields()}
            for floor_name in ["Ground Floor", "First Floor"]:
                lookup = {"name": floor_name}
                defaults = {}
                if "property" in floor_fields:
                    lookup["property"] = demo_property
                Floor.objects.get_or_create(**lookup, defaults=defaults)

        user_fields = {f.name for f in User._meta.get_fields()}

        def upsert_user(username, role, department=None, client=None, managed_props=None, accessible_clients=None):
            user, created = User.objects.get_or_create(
                username=username,
                defaults={"email": f"{username}@example.com"},
            )
            if not user.email:
                user.email = f"{username}@example.com"
            if "role" in user_fields:
                user.role = role
            if "department" in user_fields:
                user.department = department
            if "client" in user_fields:
                user.client = client
            user.set_password("Demo@123")
            user.save()

            if "managed_properties" in user_fields and managed_props is not None:
                user.managed_properties.set(managed_props)
            if "accessible_clients" in user_fields and accessible_clients is not None:
                user.accessible_clients.set(accessible_clients)

            return user

        all_clients = [demo_client] if demo_client is not None else []
        all_props = [demo_property] if demo_property is not None else []

        upsert_user(
            "client",
            getattr(User.Role, "CLIENT", "CLIENT"),
            client=demo_client,
        )
        upsert_user(
            "facility",
            getattr(User.Role, "FACILITY_MANAGER", "FACILITY_MANAGER"),
            managed_props=all_props,
            accessible_clients=all_clients,
        )

        # Department POCs
        upsert_user(
            "poc_it",
            getattr(User.Role, "DEPARTMENT_POC", "DEPARTMENT_POC"),
            department=departments["IT"],
            accessible_clients=all_clients,
        )
        upsert_user(
            "poc_electrical",
            getattr(User.Role, "DEPARTMENT_POC", "DEPARTMENT_POC"),
            department=departments["Electrical"],
            accessible_clients=all_clients,
        )
        upsert_user(
            "poc_housekeeping",
            getattr(User.Role, "DEPARTMENT_POC", "DEPARTMENT_POC"),
            department=departments["Housekeeping"],
            accessible_clients=all_clients,
        )
        upsert_user(
            "poc",
            getattr(User.Role, "DEPARTMENT_POC", "DEPARTMENT_POC"),
            department=departments["IT"],
            accessible_clients=all_clients,
        )

        # Department Workers
        upsert_user(
            "worker_it",
            getattr(User.Role, "WORKER", "WORKER"),
            department=departments["IT"],
        )
        upsert_user(
            "worker_electrical",
            getattr(User.Role, "WORKER", "WORKER"),
            department=departments["Electrical"],
        )
        upsert_user(
            "worker_housekeeping",
            getattr(User.Role, "WORKER", "WORKER"),
            department=departments["Housekeeping"],
        )
        upsert_user(
            "worker",
            getattr(User.Role, "WORKER", "WORKER"),
            department=departments["IT"],
        )

        self.stdout.write(
            self.style.SUCCESS(
                "Seeded departments, issue types, demo locations, and Demo@123 role accounts."
            )
        )