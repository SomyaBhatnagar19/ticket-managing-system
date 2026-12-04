from accounts.models import User


def can_view_ticket(user, ticket):
    if not user or not user.is_authenticated:
        return False

    # Client, Facility Manager and POC can see every ticket.
    if user.role in [
        User.Role.CLIENT,
        User.Role.FACILITY_MANAGER,
        User.Role.DEPARTMENT_POC,
    ]:
        return True

    # Worker can see only tickets assigned to their account.
    if user.role == User.Role.WORKER:
        return ticket.assigned_worker_id == user.id

    return False