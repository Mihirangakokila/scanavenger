import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { INQUIRY_MODULE } from "../../../modules/inquiry"
import InquiryModuleService from "../../../modules/inquiry/service"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const inquiryService: InquiryModuleService = req.scope.resolve(INQUIRY_MODULE)
  const body = (req.body || {}) as Record<string, any>
  const email = String(body.email || "").trim().toLowerCase()

  if (!email || !email.includes("@")) {
    return res.status(400).json({ message: "Valid email is required." })
  }

  const existing = await inquiryService.listNewsletterSubscribers({ email })
  if (existing.length > 0) {
    return res.status(200).json({ ok: true, subscriber: existing[0], message: "Already subscribed." })
  }

  const subscriber = await inquiryService.createNewsletterSubscribers({
    email,
    source: String(body.source || "footer"),
  })

  res.status(201).json({
    ok: true,
    subscriber,
    message: "Thank you for subscribing to ScanAvenger updates!",
  })
}
