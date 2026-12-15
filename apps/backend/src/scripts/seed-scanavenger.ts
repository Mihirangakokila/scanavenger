import fs from "node:fs"
import path from "node:path"
import { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys, Modules, ProductStatus } from "@medusajs/framework/utils"
import {
  createApiKeysWorkflow,
  createProductsWorkflow,
  createPromotionsWorkflow,
  createRegionsWorkflow,
  createSalesChannelsWorkflow,
  linkSalesChannelsToApiKeyWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

const FX_RATES: Record<string, number> = {
  usd: 1,
  gbp: 0.79,
  cad: 1.39,
  aud: 1.54,
  eur: 0.92,
  jpy: 154,
}

function convertAmount(usd: number, currency: string): number {
  const rate = FX_RATES[currency] || 1
  if (currency === "jpy") return Math.round(usd * rate)
  return Number((usd * rate).toFixed(2))
}

export default async function seedScanAvenger({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const storeModuleService = container.resolve(Modules.STORE)
  const salesChannelModuleService = container.resolve(Modules.SALES_CHANNEL)
  const regionModuleService = container.resolve(Modules.REGION)
  const productModuleService = container.resolve(Modules.PRODUCT)
  const apiKeyModuleService = container.resolve(Modules.API_KEY)
  const promotionModuleService = container.resolve(Modules.PROMOTION)

  logger.info("=== Seeding ScanAvenger Medusa v2 Backend ===")

  // 1. Default Store + Currencies
  const [store] = await storeModuleService.listStores()
  let defaultSalesChannels = await salesChannelModuleService.listSalesChannels({
    name: "ScanAvenger Storefront",
  })
  if (!defaultSalesChannels.length) {
    const { result } = await createSalesChannelsWorkflow(container).run({
      input: {
        salesChannelsData: [
          {
            name: "ScanAvenger Storefront",
            description: "Primary ScanAvenger multi-region web storefront",
          },
        ],
      },
    })
    defaultSalesChannels = result
  }
  const salesChannel = defaultSalesChannels[0]

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: {
        name: "ScanAvenger",
        supported_currencies: [
          { currency_code: "usd", is_default: true },
          { currency_code: "gbp" },
          { currency_code: "cad" },
          { currency_code: "aud" },
          { currency_code: "eur" },
          { currency_code: "jpy" },
        ],
        default_sales_channel_id: salesChannel.id,
      },
    },
  })

  // 2. 6 Global Regions
  const existingRegions = await regionModuleService.listRegions()
  if (existingRegions.length === 0) {
    await createRegionsWorkflow(container).run({
      input: {
        regions: [
          { name: "United States", currency_code: "usd", countries: ["us"], payment_providers: ["pp_system_default"] },
          { name: "United Kingdom", currency_code: "gbp", countries: ["gb"], payment_providers: ["pp_system_default"] },
          { name: "Canada", currency_code: "cad", countries: ["ca"], payment_providers: ["pp_system_default"] },
          { name: "Australia", currency_code: "aud", countries: ["au"], payment_providers: ["pp_system_default"] },
          { name: "Europe", currency_code: "eur", countries: ["de", "fr", "es", "it", "nl"], payment_providers: ["pp_system_default"] },
          { name: "Japan", currency_code: "jpy", countries: ["jp"], payment_providers: ["pp_system_default"] },
        ],
      },
    })
    logger.info("Created 6 ScanAvenger regions (US, UK, CA, AU, EU, JP)")
  }

  // 3. Publishable API Key
  const existingKeys = await apiKeyModuleService.listApiKeys({ type: "publishable" })
  let pubKey = existingKeys[0]
  if (!pubKey) {
    const { result } = await createApiKeysWorkflow(container).run({
      input: {
        api_keys: [
          {
            title: "ScanAvenger Frontend Publishable Key",
            type: "publishable",
            created_by: "seed",
          },
        ],
      },
    })
    pubKey = result[0]
    await linkSalesChannelsToApiKeyWorkflow(container).run({
      input: {
        id: pubKey.id,
        add: [salesChannel.id],
      },
    })
  }
  logger.info(`Publishable API Key: ${pubKey.token}`)

  // 4. Import all 27 ScanAvenger products from frontend products.json
  const existingProducts = await productModuleService.listProducts({}, { take: 5 })
  if (existingProducts.length === 0) {
    const productsJsonPath = path.resolve(
      process.cwd(),
      "../storefront/src/data/products.json"
    )
    const rawProducts = JSON.parse(fs.readFileSync(productsJsonPath, "utf8"))

    const productsInput = rawProducts.map((p: any) => {
      const baseUsd = Number(p.price) || 29.99
      const warrantyAddon = Number(p.warrantyAddonPrice || 8.99)
      const skuBase = (p.sku || `SA-${p.id}`).replace(/\s+/g, "-")

      const buildPrices = (usdPrice: number) =>
        Object.keys(FX_RATES).map((currency_code) => ({
          currency_code,
          amount: convertAmount(usdPrice, currency_code),
        }))

      const variants: any[] = [
        {
          title: "Standard (1-Year Warranty)",
          sku: `${skuBase}-STD`,
          options: { Warranty: "Standard (1-Year)" },
          prices: buildPrices(baseUsd),
        },
      ]

      if (!p.isAccessory) {
        variants.push({
          title: "With 2-Year Extended Warranty",
          sku: `${skuBase}-W2Y`,
          options: { Warranty: "2-Year Extended" },
          prices: buildPrices(Number((baseUsd + warrantyAddon).toFixed(2))),
        })
      }

      const mediaBase = (process.env.MEDUSA_MEDIA_BASE_URL || "").replace(/\/+$/, "")
      const backendUrl = (process.env.MEDUSA_BACKEND_URL || "http://localhost:9000").replace(/\/+$/, "")
      const toStaticUrl = (u: string) => {
        if (!u.startsWith("/media/")) return u
        return mediaBase ? `${mediaBase}${u}` : `${backendUrl}/static${u}`
      }

      return {
        title: p.name,
        handle: p.slug,
        subtitle: p.shortName || "",
        description: p.shortDescription || p.name,
        status: ProductStatus.PUBLISHED,
        thumbnail: Array.isArray(p.images) && p.images[0] ? toStaticUrl(p.images[0]) : undefined,
        images: Array.isArray(p.images)
          ? p.images.slice(0, 6).map((url: string) => ({ url: toStaticUrl(url) }))
          : [],
        options: [
          {
            title: "Warranty",
            values: p.isAccessory
              ? ["Standard (1-Year)"]
              : ["Standard (1-Year)", "2-Year Extended"],
          },
        ],
        variants,
        sales_channels: [{ id: salesChannel.id }],
        metadata: {
          legacy_id: p.id,
          sku: p.sku || "",
          rating: p.rating || 4.8,
          review_count: p.reviewCount || 0,
          is_open_box: Boolean(p.isOpenBox),
          is_accessory: Boolean(p.isAccessory),
          scanner_types: p.scannerTypes || [],
          barcode_types: p.barcodeTypes || [],
        },
      }
    })

    await createProductsWorkflow(container).run({
      input: { products: productsInput },
    })
    logger.info(`Imported ${productsInput.length} ScanAvenger products into Medusa!`)
  }

  // 5. Seed Promo Codes (SAVE10, SCAN10, WELCOME5, BULK15, CLOVER07)
  const existingPromos = await promotionModuleService.listPromotions({}, { take: 5 })
  if (existingPromos.length === 0) {
    const promos = [
      { code: "SAVE10", value: 10 },
      { code: "SCAN10", value: 10 },
      { code: "WELCOME5", value: 5 },
      { code: "BULK15", value: 15 },
      { code: "CLOVER07", value: 7 },
    ]
    await createPromotionsWorkflow(container).run({
      input: {
        promotionsData: promos.map((pr) => ({
          code: pr.code,
          type: "standard" as const,
          status: "active" as const,
          is_automatic: false,
          application_method: {
            type: "percentage" as const,
            target_type: "order" as const,
            value: pr.value,
          },
        })),
      },
    })
    logger.info("Seeded 5 ScanAvenger promotion codes (SAVE10, SCAN10, WELCOME5, BULK15, CLOVER07)")
  }

  logger.info("=== ScanAvenger Medusa v2 Seed Complete! ===")
}
