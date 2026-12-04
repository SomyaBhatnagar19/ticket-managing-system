from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from .serializers import (
    IssueTypeSerializer,
    UserSerializer,
    ClientSerializer,
    DepartmentSerializer,
    PropertySerializer,
    FloorSerializer,
)
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import ListAPIView
from .models import (
    Client,
    Department,
    Property,
    Floor,
    IssueType,
    User,
)


class CurrentUserView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)

        return Response(serializer.data)


class ClientListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        clients = Client.objects.all()

        if request.user.role == "CLIENT":
            clients = clients.filter(id=request.user.client_id)

        serializer = ClientSerializer(clients, many=True)

        return Response(serializer.data)


class DepartmentListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        departments = Department.objects.all()

        serializer = DepartmentSerializer(
            departments,
            many=True
        )

        return Response(serializer.data)


class PropertyListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        properties = Property.objects.all()

        if request.user.role == "CLIENT":
            properties = properties.filter(
                client_id=request.user.client_id
            )

        elif request.user.role == "FACILITY_MANAGER":
            properties = properties.filter(
                facility_managers=request.user
            )

        serializer = PropertySerializer(
            properties,
            many=True
        )

        return Response(serializer.data)


class FloorListView(APIView):

    permission_classes = [IsAuthenticated]

    def get(self, request):
        property_id = request.query_params.get("property")

        floors = Floor.objects.all()

        if property_id:
            floors = floors.filter(property_id=property_id)

        serializer = FloorSerializer(
            floors,
            many=True
        )

        return Response(serializer.data)

class IssueTypeListView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = IssueTypeSerializer

    def get_queryset(self):
        return IssueType.objects.select_related("department").all()


class WorkerListView(ListAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = UserSerializer

    def get_queryset(self):
        user = self.request.user

        if user.role != User.Role.DEPARTMENT_POC:
            raise PermissionDenied(
                "Only Department POCs can view workers."
            )

        return User.objects.filter(
            role=User.Role.WORKER,
            is_active=True
        ).order_by("username")

