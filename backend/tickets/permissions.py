from accounts.models import User


def can_view_ticket(user, ticket):

    if user.role == User.Role.CLIENT:
        return user.client_id == ticket.client_id

    if user.role == User.Role.FACILITY_MANAGER:
        return ticket.property_id in (
            user.managed_properties.values_list("id", flat=True)
        )

    if user.role == User.Role.DEPARTMENT_POC:
        return user.department_id == ticket.department_id

    if user.role == User.Role.WORKER:
        return ticket.assigned_worker_id == user.id

    return False