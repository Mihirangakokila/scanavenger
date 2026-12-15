import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { INQUIRY_MODULE } from "../../../modules/inquiry"
import InquiryModuleService from "../../../modules/inquiry/service"

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const inquiryService: InquiryModuleService = req.scope.resolve(INQUIRY_MODULE)
  const inquiries = await inquiryService.listInquiries({}, { order: { created_at: "DESC" } })
  res.json({ ok: true, inquiries })
}
