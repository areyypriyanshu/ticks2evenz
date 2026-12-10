import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { z } from "zod";
import { apiFetch, ApiError } from "../lib/api";
import { toLocalInputValue } from "../lib/format";
import { categories, emptyFilters, type Event } from "../lib/types";
import { useEvents } from "../hooks/useEvents";
import { FieldError } from "../components/FieldError";

const eventSchema = z.object({
  eventCode: z.string().trim().min(1, "Event code is required"),
  name: z.string().trim().min(1, "Name is required"),
  venue: z.string().trim().min(1, "Venue is required"),
  category: z.enum(categories),
  dateTime: z.string().min(1, "Date and time is required"),
  ticketPrice: z
    .number()
    .int("Ticket price must be a whole number")
    .min(0, "Ticket price cannot be negative"),
  seatsAvailable: z.number().int("Seats must be a whole number").min(0, "Seats cannot be negative"),
});

type EventForm = z.infer<typeof eventSchema>;

const inputClass =
  "w-full rounded-md border border-neutral/30 bg-white px-3 py-2 text-neutral focus:border-accent focus:outline-2 focus:outline-accent";

function emptyForm(): EventForm {
  return {
    eventCode: "",
    name: "",
    venue: "",
    category: "concert",
    dateTime: "",
    ticketPrice: 0,
    seatsAvailable: 0,
  };
}

function formFromEvent(event: Event): EventForm {
  return {
    eventCode: event.eventCode,
    name: event.name,
    venue: event.venue,
    category: event.category as EventForm["category"],
    dateTime: toLocalInputValue(event.dateTime),
    ticketPrice: event.ticketPrice,
    seatsAvailable: event.seatsAvailable,
  };
}

/**
 * Create and edit event form. Edit loads the event from the events list,
 * because there is no GET /api/events/:id endpoint in the assessment.
 * The edit view also offers delete and add seats.
 */
export function AdminEventForm({ mode }: { mode: "create" | "edit" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [loaded, setLoaded] = useState(mode === "create");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [seatsToAdd, setSeatsToAdd] = useState(1);
  const [seatsMessage, setSeatsMessage] = useState("");
  const [isAddingSeats, setIsAddingSeats] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Edit only: find the event in the list and prefill the form.
  const { data: events, isPending: eventsPending } = useEvents(emptyFilters);
  useEffect(() => {
    if (mode !== "edit" || loaded || !events) return;
    const event = events.find((e) => e.id === id);
    if (event) {
      setForm(formFromEvent(event));
      setLoaded(true);
    }
  }, [mode, loaded, events, id]);

  const set = (patch: Partial<EventForm>) => setForm((prev) => ({ ...prev, ...patch }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const result = eventSchema.safeParse(form);
    if (!result.success) {
      const errors: Record<string, string> = {};
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        if (!errors[key]) errors[key] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }
    setFieldErrors({});
    setIsSubmitting(true);
    try {
      const body = { ...result.data, dateTime: new Date(result.data.dateTime).toISOString() };
      if (mode === "create") {
        await apiFetch<Event>("/events", { method: "POST", body });
      } else {
        await apiFetch<Event>(`/events/${id}`, { method: "PUT", body });
      }
      navigate("/", { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setFieldErrors(err.fieldErrors);
      } else if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError("Could not reach the server, try again");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this event? This cannot be undone.")) return;
    setIsDeleting(true);
    setFormError("");
    try {
      await apiFetch(`/events/${id}`, { method: "DELETE" });
      navigate("/", { replace: true });
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not reach the server, try again");
    } finally {
      setIsDeleting(false);
    }
  };

  const handleAddSeats = async (e: React.FormEvent) => {
    e.preventDefault();
    setSeatsMessage("");
    setFormError("");
    if (!Number.isInteger(seatsToAdd) || seatsToAdd < 1) {
      setSeatsMessage("Seats to add must be a whole number of at least 1");
      return;
    }
    setIsAddingSeats(true);
    try {
      const updated = await apiFetch<Event>(`/events/${id}/add-seats`, {
        method: "POST",
        body: { seats: seatsToAdd },
      });
      setForm((prev) => ({ ...prev, seatsAvailable: updated.seatsAvailable }));
      setSeatsMessage(`Added ${seatsToAdd} seats. ${updated.seatsAvailable} seats available now.`);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Could not reach the server, try again");
    } finally {
      setIsAddingSeats(false);
    }
  };

  if (mode === "edit" && !loaded) {
    if (eventsPending) {
      return (
        <main className="mx-auto w-full max-w-2xl px-4 py-8">
          <p className="text-sm text-neutral/70">Loading event…</p>
        </main>
      );
    }
    return (
      <main className="mx-auto w-full max-w-2xl px-4 py-8">
        <h1 className="text-2xl font-semibold text-neutral">Edit event</h1>
        <p className="mt-4 text-sm text-danger" role="alert">
          Event not found
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-neutral">
        {mode === "create" ? "Create event" : "Edit event"}
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label htmlFor="event-code" className="mb-1 block text-sm font-medium text-neutral">
            Event code
          </label>
          <input
            id="event-code"
            type="text"
            value={form.eventCode}
            onChange={(e) => set({ eventCode: e.target.value })}
            className={inputClass}
          />
          <FieldError message={fieldErrors.eventCode} />
        </div>
        <div>
          <label htmlFor="event-name" className="mb-1 block text-sm font-medium text-neutral">
            Name
          </label>
          <input
            id="event-name"
            type="text"
            value={form.name}
            onChange={(e) => set({ name: e.target.value })}
            className={inputClass}
          />
          <FieldError message={fieldErrors.name} />
        </div>
        <div>
          <label htmlFor="event-venue" className="mb-1 block text-sm font-medium text-neutral">
            Venue
          </label>
          <input
            id="event-venue"
            type="text"
            value={form.venue}
            onChange={(e) => set({ venue: e.target.value })}
            className={inputClass}
          />
          <FieldError message={fieldErrors.venue} />
        </div>
        <div>
          <label htmlFor="event-category" className="mb-1 block text-sm font-medium text-neutral">
            Category
          </label>
          <select
            id="event-category"
            value={form.category}
            onChange={(e) => set({ category: e.target.value as EventForm["category"] })}
            className={inputClass}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
          <FieldError message={fieldErrors.category} />
        </div>
        <div>
          <label htmlFor="event-datetime" className="mb-1 block text-sm font-medium text-neutral">
            Date and time
          </label>
          <input
            id="event-datetime"
            type="datetime-local"
            value={form.dateTime}
            onChange={(e) => set({ dateTime: e.target.value })}
            className={inputClass}
          />
          <FieldError message={fieldErrors.dateTime} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label htmlFor="event-price" className="mb-1 block text-sm font-medium text-neutral">
              Ticket price (Rs)
            </label>
            <input
              id="event-price"
              type="number"
              min={0}
              value={form.ticketPrice}
              onChange={(e) => set({ ticketPrice: Number(e.target.value) })}
              className={inputClass}
            />
            <FieldError message={fieldErrors.ticketPrice} />
          </div>
          <div>
            <label htmlFor="event-seats" className="mb-1 block text-sm font-medium text-neutral">
              Seats available
            </label>
            <input
              id="event-seats"
              type="number"
              min={0}
              value={form.seatsAvailable}
              onChange={(e) => set({ seatsAvailable: Number(e.target.value) })}
              className={inputClass}
            />
            <FieldError message={fieldErrors.seatsAvailable} />
          </div>
        </div>
        {formError && (
          <p className="text-sm text-danger" role="alert">
            {formError}
          </p>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-md bg-accent px-4 py-2 font-medium text-white hover:bg-accent/90 focus:outline-2 focus:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Saving…" : mode === "create" ? "Create event" : "Save event"}
        </button>
      </form>

      {mode === "edit" && (
        <>
          <section aria-label="Add seats" className="mt-10 border-t border-neutral/10 pt-6">
            <h2 className="text-lg font-semibold text-neutral">Add seats</h2>
            <form onSubmit={handleAddSeats} className="mt-3 flex flex-wrap items-end gap-3">
              <div>
                <label htmlFor="add-seats" className="mb-1 block text-sm font-medium text-neutral">
                  Seats to add
                </label>
                <input
                  id="add-seats"
                  type="number"
                  min={1}
                  value={seatsToAdd}
                  onChange={(e) => setSeatsToAdd(Number(e.target.value))}
                  className="w-24 rounded-md border border-neutral/30 bg-white px-3 py-2 text-neutral focus:border-accent focus:outline-2 focus:outline-accent"
                />
              </div>
              <button
                type="submit"
                disabled={isAddingSeats}
                className="rounded-md border border-neutral/30 px-4 py-2 font-medium text-neutral hover:bg-neutral/5 focus:outline-2 focus:outline-accent disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isAddingSeats ? "Adding…" : "Add seats"}
              </button>
            </form>
            {seatsMessage && (
              <p className="mt-2 text-sm text-neutral" role="status">
                {seatsMessage}
              </p>
            )}
          </section>

          <section aria-label="Delete event" className="mt-10 border-t border-neutral/10 pt-6">
            <h2 className="text-lg font-semibold text-neutral">Delete event</h2>
            <p className="mt-1 text-sm text-neutral/70">
              An event with confirmed bookings cannot be deleted.
            </p>
            <button
              type="button"
              onClick={() => void handleDelete()}
              disabled={isDeleting}
              className="mt-3 rounded-md border border-danger px-4 py-2 font-medium text-danger hover:bg-danger/5 focus:outline-2 focus:outline-danger disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isDeleting ? "Deleting…" : "Delete event"}
            </button>
          </section>
        </>
      )}
    </main>
  );
}
