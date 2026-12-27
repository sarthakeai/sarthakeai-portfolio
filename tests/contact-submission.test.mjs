import assert from "node:assert/strict";
import test from "node:test";
import { prepareContactSubmission, submitContactForm } from "../app/contact-form-submit.mjs";

function form(values = {}) {
  const data = new FormData();
  for (const [field, value] of Object.entries({ name: "J", email: "a@b.test", message: "Hello", ...values })) {
    data.set(field, value);
  }
  return data;
}

test("contact validation rejects required values that contain only whitespace", () => {
  for (const field of ["name", "email", "message"]) {
    assert.deepEqual(prepareContactSubmission(form({ [field]: " \t\n\u00a0 " })), { missingField: field, data: null });
  }
});

test("contact sends trimmed values while preserving internal spaces, line breaks and form fields", async () => {
  const data = form({ name: "  Aleksandra Wiśniewska-Kowalczyk  ", email: "long.name+test@northwind-industries.example.com ", message: "\nLine one\n\nLine two  ", _gotcha: "" });
  const submission = prepareContactSubmission(data);
  assert.equal(submission.missingField, null);
  await submitContactForm(submission.data, async (_url, { body, method }) => {
    assert.equal(method, "POST");
    assert.deepEqual(Object.fromEntries(body), {
      name: "Aleksandra Wiśniewska-Kowalczyk", email: "long.name+test@northwind-industries.example.com", message: "Line one\n\nLine two", _gotcha: "",
    });
    return new Response(null, { status: 200 });
  });
});
