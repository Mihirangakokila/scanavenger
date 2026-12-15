import { model } from "@medusajs/framework/utils"

export const Inquiry = model.define("inquiry", {
  id: model.id().primaryKey(),
  type: model.text().default("contact"),
  name: model.text().default(""),
  email: model.text().default(""),
  phone: model.text().default(""),
  company: model.text().default(""),
  subject: model.text().default(""),
  message: model.text().default(""),
  status: model.text().default("new"),
})

export const NewsletterSubscriber = model.define("newsletter_subscriber", {
  id: model.id().primaryKey(),
  email: model.text().unique(),
  source: model.text().default("footer"),
})
