import moment from "moment";

/** YYYY-MM-DDTHH:mm in local time, as the datetime-local input takes it. */
export function formatForDatetimeLocal(isoString?: string | null) {
  const d = moment(isoString);
  return isoString && d.isValid() ? d.format("YYYY-MM-DDTHH:mm") : "";
}
