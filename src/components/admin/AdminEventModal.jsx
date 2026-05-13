import EventFormModal from "../events/EventFormModal";

/**
 * Admin event create/edit — same fields and validation as organization;
 * server sets admin-created events to approved unless status pending is sent later.
 */
export default function AdminEventModal(props) {
  return <EventFormModal {...props} variant="admin" />;
}
