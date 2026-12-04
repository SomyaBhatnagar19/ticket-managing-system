from rest_framework import serializers
from .models import IssueType, User, Client, Department, Property, Floor


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "username",
            "email",
            "first_name",
            "last_name",
            "role",
            "client",
            "department",
        ]


class ClientSerializer(serializers.ModelSerializer):

    class Meta:
        model = Client
        fields = "__all__"


class DepartmentSerializer(serializers.ModelSerializer):

    class Meta:
        model = Department
        fields = "__all__"


class PropertySerializer(serializers.ModelSerializer):

    class Meta:
        model = Property
        fields = "__all__"


class FloorSerializer(serializers.ModelSerializer):

    class Meta:
        model = Floor
        fields = "__all__"

class IssueTypeSerializer(serializers.ModelSerializer):

    department_name = serializers.CharField(
        source="department.name",
        read_only=True
    )

    class Meta:
        model = IssueType
        fields = [
            "id",
            "name",
            "department",
            "department_name",
        ]