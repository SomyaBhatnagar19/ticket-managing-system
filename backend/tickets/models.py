from django.db import models
from accounts.models import Department
from django.conf import settings

class IssueType(models.Model):
    name = models.CharField(max_length=150)

    department = models.ForeignKey(
        Department,
        on_delete=models.PROTECT,
        related_name="issues"
    )

    class Meta:
        unique_together = ("name", "department")

    def __str__(self):
        return f"{self.name} ({self.department.name})"

class Ticket(models.Model):

    class Status(models.TextChoices):
        PENDING_ASSIGNMENT = (
            "PENDING_ASSIGNMENT",
            "Pending Technician Assignment"
        )

        PENDING_ASSESSMENT = (
            "PENDING_ASSESSMENT",
            "Pending Technician Assessment"
        )

        PENDING_REVIEW = (
            "PENDING_REVIEW",
            "Pending Department POC Review"
        )

        CLOSED = "CLOSED", "Closed"

    class Assessment(models.TextChoices):
        FULLY_RESOLVED = "FULLY_RESOLVED", "Fully Resolved"

        PARTIALLY_RESOLVED = (
            "PARTIALLY_RESOLVED",
            "Partially Resolved"
        )

        SUGGEST_CHANGE = (
            "SUGGEST_CHANGE",
            "Suggest Department/Worker Change"
        )

    ticket_number = models.CharField(
        max_length=30,
        unique=True,
        blank=True
    )

    client = models.ForeignKey(
        "accounts.Client",
        on_delete=models.PROTECT,
        related_name="tickets"
    )

    property = models.ForeignKey(
        "accounts.Property",
        on_delete=models.PROTECT,
        related_name="tickets"
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_tickets"
    )

    department = models.ForeignKey(
        "accounts.Department",
        on_delete=models.PROTECT,
        related_name="tickets"
    )

    issues = models.ManyToManyField(
        "accounts.IssueType",
        related_name="tickets"
    )

    floors = models.ManyToManyField(
        "accounts.Floor",
        related_name="tickets"
    )

    description = models.TextField(blank=True)

    assigned_worker = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="assigned_tickets"
    )

    assessment = models.CharField(
        max_length=30,
        choices=Assessment.choices,
        null=True,
        blank=True
    )

    forwarding_note = models.TextField(blank=True)

    status = models.CharField(
        max_length=30,
        choices=Status.choices,
        default=Status.PENDING_ASSIGNMENT
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(
                fields=["status", "-created_at"],
                name="ticket_status_created_idx"
            ),
            models.Index(
                fields=["client", "department"],
                name="ticket_client_dept_idx"
            ),
        ]

    def __str__(self):
        return self.ticket_number or f"Ticket {self.pk}"


class TicketActivity(models.Model):

    class ActivityType(models.TextChoices):
        CREATED = "CREATED", "Created"
        ASSIGNED = "ASSIGNED", "Worker Assigned"
        DEPARTMENT_CHANGED = "DEPARTMENT_CHANGED", "Department Changed"
        ASSESSMENT = "ASSESSMENT", "Assessment Submitted"
        COMMENT = "COMMENT", "Comment Added"
        RESOLVED = "RESOLVED", "Resolved"

    ticket = models.ForeignKey(
        Ticket,
        on_delete=models.CASCADE,
        related_name="activities"
    )

    performed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT
    )

    activity_type = models.CharField(
        max_length=30,
        choices=ActivityType.choices
    )

    description = models.TextField()

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]

    def __str__(self):
        return f"{self.ticket} - {self.activity_type}"
