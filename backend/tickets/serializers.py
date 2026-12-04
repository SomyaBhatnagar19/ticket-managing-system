from rest_framework import serializers

from .models import Ticket, TicketActivity
from accounts.models import Floor, IssueType

class TicketActivitySerializer(serializers.ModelSerializer):

    performed_by_name = serializers.CharField(
        source="performed_by.username",
        read_only=True
    )

    class Meta:
        model = TicketActivity
        fields = [
            "id",
            "performed_by_name",
            "activity_type",
            "description",
            "created_at",
        ]


class TicketSerializer(serializers.ModelSerializer):

    issues = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=IssueType.objects.all()
    )

    floors = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=Floor.objects.all()
    )

    activities = TicketActivitySerializer(
        many=True,
        read_only=True
    )

    ticket_number = serializers.CharField(read_only=True)
    status = serializers.CharField(read_only=True)
    created_by = serializers.StringRelatedField(read_only=True)
    assigned_worker = serializers.StringRelatedField(read_only=True)

    class Meta:
        model = Ticket

        fields = [
            "id",
            "ticket_number",
            "client",
            "property",
            "department",
            "issues",
            "floors",
            "description",
            "created_by",
            "assigned_worker",
            "assessment",
            "forwarding_note",
            "status",
            "activities",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "ticket_number",
            "department",
            "created_by",
            "assigned_worker",
            "status",
            "assessment",
            "forwarding_note",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):

        client = attrs.get("client")
        property_obj = attrs.get("property")
        floors = attrs.get("floors", [])
        issues = attrs.get("issues", [])

        if property_obj.client_id != client.id:
            raise serializers.ValidationError(
                "Selected property does not belong to this client."
            )

        for floor in floors:
            if floor.property_id != property_obj.id:
                raise serializers.ValidationError(
                    "Selected floor does not belong to the property."
                )

        departments = {issue.department_id for issue in issues}

        if len(departments) != 1 or None in departments:
            raise serializers.ValidationError(
                "Select issues belonging to one valid department."
            )

        return attrs

    def create(self, validated_data):

        issues = validated_data.pop("issues")
        floors = validated_data.pop("floors")

        ticket = Ticket.objects.create(**validated_data)

        ticket.issues.set(issues)
        ticket.floors.set(floors)

        return ticket
