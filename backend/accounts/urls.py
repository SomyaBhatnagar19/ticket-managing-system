from django.urls import path
from .views import (
    CurrentUserView,
    ClientListView,
    DepartmentListView,
    IssueTypeListView,
    PropertyListView,
    FloorListView,
    WorkerListView,
)

urlpatterns = [
    path("me/", CurrentUserView.as_view(), name="me"),
    path("clients/", ClientListView.as_view(), name="client-list"),
    path("departments/", DepartmentListView.as_view(), name="department-list"),
    path("properties/", PropertyListView.as_view(), name="property-list"),
    path("floors/", FloorListView.as_view(), name="floor-list"),
    path("issue-types/", IssueTypeListView.as_view()),
    path("workers/", WorkerListView.as_view()),
]