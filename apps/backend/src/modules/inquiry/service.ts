import { MedusaService } from "@medusajs/framework/utils"
import { Inquiry, NewsletterSubscriber } from "./models/inquiry"

class InquiryModuleService extends MedusaService({
  Inquiry,
  NewsletterSubscriber,
}) {}

export default InquiryModuleService
