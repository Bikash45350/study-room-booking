import api from "@/services/api"
import type {
  EsewaInitiationResponse,
} from "@/types"

export const paymentApi = {
  async initiateEsewa(
    bookingId: string
  ): Promise<EsewaInitiationResponse> {
    const { data } = await api.post<{
      data: EsewaInitiationResponse
    }>("/payments/esewa/initiate", {
      bookingId,
    })

    return data.data
  },
}