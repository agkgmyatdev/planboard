import { isApiError } from "@/lib/api/api-error";

// Shows an API error on the form: per field, or as one message for the whole form
export function applyApiError(error, setError) {
    if(!isApiError(error)) {
        setError("root", { message: "Could not reach the server. Try again."})
        return;
    }

    const fields = Object.entries(error.fieldErrors);

    if(fields.length === 0) {
        setError("root", {message: error.message})
    }

    for(const [name, messages] of fields) {
        setError(name, { message: messages[0]})
    }
}
