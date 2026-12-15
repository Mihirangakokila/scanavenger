import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { INQUIRY_MODULE } from "../../../modules/inquiry"
import InquiryModuleService from "../../../modules/inquiry/service"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const inquiryService: InquiryModuleService = req.scope.resolve(INQUIRY_MODULE)
  const body = (req.body || {}) as Record<string, any>

  if (!body.name && !body.email && !body.phone) {
    return res.status(400).json({ message: "Please provide name, email, or phone." })
  }

  const inquiry = await inquiryService.createInquiries({
    type: String(body.type || "contact"),
    name: String(body.name || ""),
    email: String(body.email || "").toLowerCase(),
    phone: String(body.phone || ""),
    company: String(body.company || ""),
    subject: String(body.subject || ""),
    message: String(body.message || ""),
    status: "new",
  })

  res.status(201).json({ ok: true, inquiry })
}
