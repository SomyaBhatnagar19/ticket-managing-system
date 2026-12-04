
from django.db import transaction

from rest_framework import viewsets, filters, status
from rest_framework.decorators import action
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError

from django_filters.rest_framework import DjangoFilterBackend

from accounts.models import User, Department, IssueType
from .models import Ticket, TicketActivity
from .serializers import TicketSerializer
from .permissions import can_view_ticket


class TicketViewSet(viewsets.ModelViewSet):

    serializer_class = TicketSerializer
    permission_classes = [IsAuthenticated]

    filter_backends = [
        DjangoFilterBackend,
        filters.SearchFilter,
        filters.OrderingFilter,
    ]

    filterset_fields = ["client", "department", "status"]
    search_fields = ["description", "issues__name"]
    ordering_fields = ["created_at"]
    ordering = ["-created_at"]

    # --------------------------------------------------
    # TICKET VISIBILITY
    # --------------------------------------------------

    def get_queryset(self):

        user = self.request.user

        queryset = Ticket.objects.select_related(
            "client",
            "property",
            "department",
            "created_by",
            "assigned_worker",
        ).prefetch_related(
            "floors",
            "issues",
            "activities",
        ).distinct()

        if user.role in [
            User.Role.CLIENT,
            User.Role.FACILITY_MANAGER,
            User.Role.DEPARTMENT_POC,
        ]:
            pass

        elif user.role == User.Role.WORKER:
            queryset = queryset.filter(assigned_worker=user)

        else:
            return queryset.none()

        tab = self.request.query_params.get("tab")

        if tab == "open":
            queryset = queryset.exclude(
                status=Ticket.Status.CLOSED
            )

        elif tab == "closed":
            queryset = queryset.filter(
                status=Ticket.Status.CLOSED
            )

        manager_id = self.request.query_params.get(
            "facility_manager"
        )

        if manager_id:
            queryset = queryset.filter(
                property__facility_managers__id=manager_id
            )

        return queryset

    def get_object(self):

        ticket = super().get_object()

        if not can_view_ticket(self.request.user, ticket):
            raise PermissionDenied(
                "You do not have access to this ticket."
            )

        return ticket

    # --------------------------------------------------
    # ROUTING HELPERS
    # --------------------------------------------------

    def _has_mapped_facility_manager(self, property_obj):

        if property_obj.facility_managers.filter(
            role=User.Role.FACILITY_MANAGER
        ).exists():
            return True

        return User.objects.filter(
            role=User.Role.FACILITY_MANAGER,
            managed_properties=property_obj,
        ).exists()

    def _has_mapped_department_poc(self, department_id):

        if not department_id:
            return False

        return User.objects.filter(
            role=User.Role.DEPARTMENT_POC,
            department_id=department_id,
        ).exists()

    # --------------------------------------------------
    # CREATE TICKET
    # --------------------------------------------------

    def perform_create(self, serializer):

        user = self.request.user

        if user.role not in [
            User.Role.CLIENT,
            User.Role.DEPARTMENT_POC,
        ]:
            raise PermissionDenied(
                "You are not authorized to create tickets."
            )

        client = serializer.validated_data["client"]
        property_obj = serializer.validated_data["property"]

        if user.role == User.Role.CLIENT:

            if user.client_id != client.id:
                raise PermissionDenied(
                    "You can only create tickets for your client."
                )

        else:

            if not user.accessible_clients.filter(
                id=client.id
            ).exists():
                raise PermissionDenied(
                    "This client is not mapped to your account."
                )

        if property_obj.client_id != client.id:
            raise ValidationError(
                "Property does not belong to this client."
            )

        issues = serializer.validated_data["issues"]

        department_ids = {
            issue.department_id for issue in issues
        }

        if len(department_ids) != 1 or None in department_ids:
            raise ValidationError(
                "Select issues belonging to one valid department."
            )

        department_id = department_ids.pop()

        with transaction.atomic():

            ticket = serializer.save(
                created_by=user,
                department_id=department_id,
            )

            ticket.ticket_number = f"TKT-{ticket.id + 1000}"
            ticket.save(update_fields=["ticket_number"])

            TicketActivity.objects.create(
                ticket=ticket,
                performed_by=user,
                activity_type="CREATED",
                description=f"{user.username} created the ticket."
            )

            has_fm = self._has_mapped_facility_manager(
                property_obj
            )
            has_poc = self._has_mapped_department_poc(
                department_id
            )

            if has_fm and has_poc:
                routing_desc = (
                    "Ticket routed to the mapped Facility Manager "
                    "for this property and Department POC for this department."
                )
            elif has_fm:
                routing_desc = (
                    "Ticket routed to the mapped Facility Manager "
                    "for this property. No Department POC is currently mapped."
                )
            elif has_poc:
                routing_desc = (
                    "Ticket routed to the mapped Department POC "
                    "for this department. No Facility Manager is currently mapped."
                )
            else:
                routing_desc = (
                    "Ticket created; no Facility Manager or Department POC "
                    "is currently mapped for routing."
                )

            TicketActivity.objects.create(
                ticket=ticket,
                performed_by=user,
                activity_type="ROUTED",
                description=routing_desc
            )

    # --------------------------------------------------
    # ASSIGN WORKER - POC ONLY
    # --------------------------------------------------

    @action(detail=True, methods=["post"])
    def assign_worker(self, request, pk=None):

        ticket = self.get_object()
        user = request.user

        if user.role != User.Role.DEPARTMENT_POC:
            raise PermissionDenied(
                "Only Department POCs can assign workers."
            )

        if ticket.status != Ticket.Status.PENDING_ASSIGNMENT:
            raise ValidationError(
                "Ticket is not awaiting assignment."
            )

        worker_id = request.data.get("worker_id")

        try:
            worker = User.objects.get(
                id=worker_id,
                role=User.Role.WORKER,
                is_active=True
            )
        except (User.DoesNotExist, ValueError, TypeError):
            raise ValidationError(
                "Invalid or inactive worker."
            )

        with transaction.atomic():

            ticket.assigned_worker = worker
            ticket.status = Ticket.Status.PENDING_ASSESSMENT
            ticket.save()

            TicketActivity.objects.create(
                ticket=ticket,
                performed_by=user,
                activity_type="ASSIGNED",
                description=f"Assigned to {worker.username}."
            )

        ticket.refresh_from_db()

        return Response({
            "message": "Worker assigned successfully.",
            "ticket": TicketSerializer(
                ticket,
                context=self.get_serializer_context()
            ).data
        })

    # --------------------------------------------------
    # CHANGE DEPARTMENT - POC ONLY
    # --------------------------------------------------

    @action(detail=True, methods=["post"])
    def change_department(self, request, pk=None):

        ticket = self.get_object()
        user = request.user

        if user.role != User.Role.DEPARTMENT_POC:
            raise PermissionDenied(
                "Only Department POCs can change departments."
            )

        if ticket.status != Ticket.Status.PENDING_ASSIGNMENT:
            raise ValidationError(
                "Ticket cannot be forwarded at this stage."
            )

        department_id = request.data.get("department_id")
        note = request.data.get("forwarding_note", "").strip()

        if not note:
            raise ValidationError(
                "Forwarding note is required."
            )

        try:
            department = Department.objects.get(id=department_id)
        except (Department.DoesNotExist, ValueError, TypeError):
            raise ValidationError(
                "Department does not exist."
            )

        if department.id == ticket.department_id:
            raise ValidationError(
                "Select another department."
            )

        with transaction.atomic():

            old_department = ticket.department.name

            ticket.department = department
            ticket.assigned_worker = None
            ticket.forwarding_note = note
            ticket.save()

            TicketActivity.objects.create(
                ticket=ticket,
                performed_by=user,
                activity_type="DEPARTMENT_CHANGED",
                description=(
                    f"Forwarded from {old_department} "
                    f"to {department.name}. Note: {note}"
                )
            )

        return Response({
            "message": "Ticket forwarded successfully."
        })

    # --------------------------------------------------
    # WORKER ASSESSMENT - ASSIGNED TICKETS ONLY
    # --------------------------------------------------

    @action(detail=True, methods=["post"])
    def assessment(self, request, pk=None):

        ticket = self.get_object()
        user = request.user

        if user.role != User.Role.WORKER:
            raise PermissionDenied(
                "Only workers can submit assessments."
            )

        if ticket.assigned_worker_id != user.id:
            raise PermissionDenied(
                "You are not assigned to this ticket."
            )

        if ticket.status != Ticket.Status.PENDING_ASSESSMENT:
            raise ValidationError(
                "Ticket is not awaiting assessment."
            )

        assessment = request.data.get("assessment")

        valid = [
            choice[0]
            for choice in Ticket.Assessment.choices
        ]

        if assessment not in valid:
            raise ValidationError("Invalid assessment.")

        with transaction.atomic():

            ticket.assessment = assessment

            if assessment == Ticket.Assessment.FULLY_RESOLVED:
                ticket.status = Ticket.Status.CLOSED
            else:
                ticket.status = Ticket.Status.PENDING_REVIEW

            ticket.save()

            TicketActivity.objects.create(
                ticket=ticket,
                performed_by=user,
                activity_type="ASSESSMENT",
                description=f"Assessment submitted: {assessment}"
            )

        return Response({
            "message": "Assessment submitted.",
            "status": ticket.status,
        })

    # --------------------------------------------------
    # CLIENT MARK RESOLVED
    # --------------------------------------------------

    @action(detail=True, methods=["post"])
    def resolve(self, request, pk=None):

        ticket = self.get_object()
        user = request.user

        if user.role != User.Role.CLIENT:
            raise PermissionDenied(
                "Only the Client can mark this ticket as resolved."
            )

        if ticket.client_id != user.client_id:
            raise PermissionDenied(
                "This ticket does not belong to your client."
            )

        if ticket.status == Ticket.Status.CLOSED:
            raise ValidationError(
                "Ticket is already closed."
            )

        with transaction.atomic():

            ticket.status = Ticket.Status.CLOSED
            ticket.save()

            TicketActivity.objects.create(
                ticket=ticket,
                performed_by=user,
                activity_type="RESOLVED",
                description="Ticket marked as resolved."
            )

        return Response({
            "message": "Ticket resolved."
        })

    # --------------------------------------------------
    # COMMENTS
    # --------------------------------------------------

    @action(detail=True, methods=["post"])
    def comments(self, request, pk=None):

        ticket = self.get_object()
        comment = request.data.get("comment", "").strip()

        if not comment:
            raise ValidationError(
                "Comment cannot be empty."
            )

        with transaction.atomic():

            TicketActivity.objects.create(
                ticket=ticket,
                performed_by=request.user,
                activity_type="COMMENT",
                description=comment
            )

        return Response(
            {"message": "Comment added."},
            status=status.HTTP_201_CREATED
        )

    # --------------------------------------------------
    # QUICK ISSUES
    # --------------------------------------------------

    @action(detail=False, methods=["get"])
    def quick_issues(self, request):

        client_id = request.query_params.get("client")

        if not client_id:
            return Response(
                {"error": "Client ID is required."},
                status=400
            )

        user = request.user

        if user.role == User.Role.CLIENT:

            if str(user.client_id) != str(client_id):
                raise PermissionDenied()

        elif not user.accessible_clients.filter(
            id=client_id
        ).exists():
            raise PermissionDenied()

        tickets = Ticket.objects.filter(
            client_id=client_id
        ).prefetch_related("issues")

        issue_ids = tickets.values_list(
            "issues__id",
            flat=True
        ).distinct()

        issues = IssueType.objects.filter(id__in=issue_ids)

        return Response([
            {"id": issue.id, "name": issue.name}
            for issue in issues
        ])
