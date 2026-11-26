import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"

import { paymentApi } from "@/services/paymentApi"
import { submitEsewaForm } from "@/utils/esewa"

export function useInitiateEsewaPayment() {
  return useMutation({
    mutationFn: (bookingId: string) =>
      paymentApi.initiateEsewa(bookingId),

    onSuccess: (data) => {
      submitEsewaForm(
        data.paymentUrl,
        data.payload
      )
    },

    onError: (error: Error) => {
      toast.error(
        error.message ||
        "Failed to initiate eSewa payment"
      )
    },
  })
}