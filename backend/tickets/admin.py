from django.contrib import admin
from .models import Ticket, TicketActivity


@admin.register(Ticket)
class TicketAdmin(admin.ModelAdmin):

    list_display = (
        "ticket_number",
        "client",
        "department",
        "status",
        "created_at",
    )

    list_filter = ("status", "department", "client")

    search_fields = ("ticket_number", "description")


admin.site.register(TicketActivity)