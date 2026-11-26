export function submitEsewaForm(
  paymentUrl: string,
  payload: Record<string, string | number>
): void {
  const form = document.createElement("form")

  form.method = "POST"
  form.action = paymentUrl

  Object.entries(payload).forEach(
    ([name, value]) => {
      const input =
        document.createElement("input")

      input.type = "hidden"
      input.name = name
      input.value = String(value)

      form.appendChild(input)
    }
  )

  document.body.appendChild(form)
  form.submit()
  form.remove()
}