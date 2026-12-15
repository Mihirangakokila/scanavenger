import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { Resend } from "resend"

export default async function orderPlacedHandler({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const logger = container.resolve("logger")
  const apiKey = (process.env.RESEND_API_KEY || "").trim()

  if (!apiKey || !apiKey.startsWith("re_") || apiKey.includes("replace_me")) {
    logger.info(
      `[ScanAvenger Email] Order ${data.id} placed (RESEND_API_KEY not set — skipping live email send).`
    )
    return
  }

  try {
    const query = container.resolve("query")
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["id", "display_id", "email", "total", "currency_code"],
      filters: { id: data.id },
    })
    const order = orders?.[0]
    if (!order?.email) return

    const resend = new Resend(apiKey)
    await resend.emails.send({
      from: process.env.EMAIL_FROM || "ScanAvenger <onboarding@resend.dev>",
      to: [order.email],
      subject: `ScanAvenger Order Confirmation — #${order.display_id}`,
      html: `<h2>Thank you for your ScanAvenger order #${order.display_id}!</h2><p>Your order has been received and is now processing.</p>`,
    })
    logger.info(`[ScanAvenger Email] Confirmation sent via Resend for order #${order.display_id}`)
  } catch (err) {
    logger.error(`[ScanAvenger Email] Failed sending order confirmation: ${err}`)
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
