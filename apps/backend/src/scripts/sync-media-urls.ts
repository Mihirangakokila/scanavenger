import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

const MEDIA_BASE = (process.env.MEDUSA_MEDIA_BASE_URL || "").replace(/\/+$/, "")
const BACKEND_URL = (process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/+$/, "")

function toStaticUrl(url?: string | null): string | undefined {
  if (!url) return undefined
  const mediaMatch = url.match(/(\/media\/.+)$/)
  if (mediaMatch) {
    return MEDIA_BASE ? `${MEDIA_BASE}${mediaMatch[1]}` : `${BACKEND_URL}/static${mediaMatch[1]}`
  }
  return url
}

export default async function syncMediaUrls({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const productModuleService = container.resolve(Modules.PRODUCT)

  const products = await productModuleService.listProducts({}, { relations: ["images"], take: 200 })
  let updatedCount = 0

  for (const prod of products) {
    const newThumb = toStaticUrl(prod.thumbnail)
    const newImages = (prod.images || []).map((img: any) => ({
      url: toStaticUrl(img.url) || img.url,
    }))

    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: prod.id },
        update: {
          thumbnail: newThumb,
          images: newImages,
        },
      },
    })
    updatedCount++
  }

  logger.info(`Updated media URLs to ${BACKEND_URL}/static/media/... for ${updatedCount} products!`)
}
