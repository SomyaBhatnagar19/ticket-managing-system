from django.contrib import admin
from .models import IssueType
from django.contrib.auth.admin import UserAdmin

from .models import (
    User,
    Client,
    Department,
    Property,
    Floor,
)
admin.site.register(IssueType)
admin.site.register(User, UserAdmin)
admin.site.register(Client)
admin.site.register(Department)
admin.site.register(Property)
admin.site.register(Floor)