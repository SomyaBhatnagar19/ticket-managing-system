from django.urls import path
from .views import (
    CurrentUserView,
    ClientListView,
    DepartmentListView,
    PropertyListView,
    FloorListView,
)

urlpatterns = [
    path("me/", CurrentUserView.as_view(), name="me"),
    path("clients/", ClientListView.as_view(), name="client-list"),
    path("departments/", DepartmentListView.as_view(), name="department-list"),
    path("properties/", PropertyListView.as_view(), name="property-list"),
    path("floors/", FloorListView.as_view(), name="floor-list"),
]