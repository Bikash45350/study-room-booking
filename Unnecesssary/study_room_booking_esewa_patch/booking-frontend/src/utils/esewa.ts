import type { EsewaPayload } from "@/types/payment"

export function submitEsewaForm(
  paymentUrl: string,
  payload: EsewaPayload
): void {
  const form = document.createElement("form")
  form.method = "POST"
  form.action = paymentUrl

  Object.entries(payload).forEach(([key, value]) => {
    const input = document.createElement("input")
    input.type = "hidden"
    input.name = key
    input.value = value
    form.appendChild(input)
  })

  document.body.appendChild(form)
  form.submit()
}
