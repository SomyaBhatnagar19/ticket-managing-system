
from django.db import models
from django.contrib.auth.models import AbstractUser


class Client(models.Model):
    name = models.CharField(max_length=150, unique=True)

    def __str__(self):
        return self.name


class Department(models.Model):
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class Property(models.Model):
    name = models.CharField(max_length=150)

    client = models.ForeignKey(
        Client,
        on_delete=models.CASCADE,
        related_name="properties"
    )

    address = models.TextField(blank=True)

    def __str__(self):
        return self.name


class Floor(models.Model):
    property = models.ForeignKey(
        Property,
        on_delete=models.CASCADE,
        related_name="floors"
    )

    name = models.CharField(max_length=50)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["property", "name"],
                name="unique_floor_per_property"
            )
        ]

    def __str__(self):
        return f"{self.property.name} - {self.name}"


class User(AbstractUser):

    class Role(models.TextChoices):
        CLIENT = "CLIENT", "Client"
        FACILITY_MANAGER = "FACILITY_MANAGER", "Facility Manager"
        DEPARTMENT_POC = "DEPARTMENT_POC", "Department POC"
        WORKER = "WORKER", "Worker"

    role = models.CharField(
        max_length=30,
        choices=Role.choices,
        default=Role.CLIENT
    )

    client = models.ForeignKey(
        Client,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users"
    )

    department = models.ForeignKey(
        Department,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="users"
    )

    managed_properties = models.ManyToManyField(
        Property,
        blank=True,
        related_name="facility_managers"
    )

    accessible_clients = models.ManyToManyField(
    Client,
    blank=True,
    related_name="internal_users"
    )

    def __str__(self):
        return f"{self.username} ({self.role})"

class IssueType(models.Model):
    name = models.CharField(max_length=100, unique=True)
    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="issues",
        null=True,
        blank=True
    )

    def __str__(self):
        return f"{self.name} ({self.department.name if self.department else 'Unassigned'})"