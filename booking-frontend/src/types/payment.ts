export interface EsewaPayload {
  amount: string
  tax_amount: string
  total_amount: string
  transaction_uuid: string
  product_code: string
  product_service_charge: string
  product_delivery_charge: string
  success_url: string
  failure_url: string
  signed_field_names: string
  signature: string
}

export interface InitiateEsewaResponse {
  paymentUrl: string
  payload: EsewaPayload
}

export interface EsewaInitiationResponse {
  paymentUrl: string
  payload: Record<string, string | number>
}
