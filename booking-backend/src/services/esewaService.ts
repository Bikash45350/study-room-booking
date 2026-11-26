import crypto from "crypto";

const ESEWA_CONFIG = {
  merchantId: process.env.ESEWA_MERCHANT_ID || "EPAYTEST",
  secretKey: process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q",
  baseUrl:
    process.env.ESEWA_TEST_MODE === "false"
      ? "https://epay.esewa.com.np"
      : "https://rc-epay.esewa.com.np",
};

export function generateSignature(message: string): string {
  return crypto
    .createHmac("sha256", ESEWA_CONFIG.secretKey)
    .update(message)
    .digest("base64");
}

export function esewaFormActionUrl(): string {
  return process.env.ESEWA_TEST_MODE === "false"
    ? "https://epay.esewa.com.np/api/epay/main/v2/form"
    : "https://rc-epay.esewa.com.np/api/epay/main/v2/form";
}

export function buildPayload(
  amount: number,
  transactionId: string,
  successUrl: string,
  failureUrl: string
) {
  const totalAmount = String(amount);
  const signedFieldNames = "total_amount,transaction_uuid,product_code";
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionId},product_code=${ESEWA_CONFIG.merchantId}`;

  return {
    amount: totalAmount,
    tax_amount: "0",
    total_amount: totalAmount,
    transaction_uuid: transactionId,
    product_code: ESEWA_CONFIG.merchantId,
    product_service_charge: "0",
    product_delivery_charge: "0",
    success_url: successUrl,
    failure_url: failureUrl,
    signed_field_names: signedFieldNames,
    signature: generateSignature(message),
  };
}

export async function verifyPayment(
  transactionId: string,
  totalAmount: number
): Promise<boolean> {
  try {
    const query = new URLSearchParams({
      product_code: ESEWA_CONFIG.merchantId,
      total_amount: String(totalAmount),
      transaction_uuid: transactionId,
    });
    const response = await fetch(
      `${ESEWA_CONFIG.baseUrl}/api/epay/transaction/status/?${query.toString()}`
    );

    if (!response.ok) return false;

    const data = (await response.json()) as { status?: string };
    return data.status === "COMPLETE";
  } catch (error) {
    console.error("eSewa verification failed:", error);
    return false;
  }
}
