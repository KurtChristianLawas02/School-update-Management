import EventFormModal from "../events/EventFormModal";

/** @deprecated Prefer importing EventFormModal with variant="organization" */
export default function EventModal({ initialDate, ...rest }) {
  return (
    <EventFormModal {...rest} selectedDate={initialDate} variant="organization" />
  );
}
