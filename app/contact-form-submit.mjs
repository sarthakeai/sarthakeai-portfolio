export const contactFormEndpoint = "https://formspree.io/f/xkjwbaoe";

const requiredFields = /** @type {const} */ (["name", "email", "message"]);

/** @param {FormData} formData */
export function prepareContactSubmission(formData) {
  for (const field of requiredFields) {
    const value = formData.get(field);
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (!trimmed) return { missingField: field, data: null };
    formData.set(field, trimmed);
  }
  return { missingField: null, data: formData };
}

export async function submitContactForm(formData, fetcher = fetch) {
  const response = await fetcher(contactFormEndpoint, {
    method: "POST",
    body: formData,
    headers: { Accept: "application/json" },
  });

  if (!response.ok) throw new Error("Contact form submission failed");
  return response;
}
