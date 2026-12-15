import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const stripeApiKey = (process.env.STRIPE_API_KEY || "").trim()
const hasRealStripe = stripeApiKey.startsWith("sk_") && !stripeApiKey.includes("replace_me")

const modules: any[] = [
  {
    resolve: "./src/modules/inquiry",
  },
]

if (hasRealStripe) {
  modules.push({
    resolve: "@medusajs/medusa/payment",
    options: {
      providers: [
        {
          resolve: "@medusajs/medusa/payment-stripe",
          id: "stripe",
          options: {
            apiKey: stripeApiKey,
            webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || "",
          },
        },
      ],
    },
  })
}

export default defineConfig({
  admin: {
    disable: process.env.DISABLE_MEDUSA_ADMIN === "true",
    backendUrl: process.env.MEDUSA_BACKEND_URL,
  },
  projectConfig: {
    databaseUrl: process.env.DATABASE_URL,
    redisUrl: process.env.REDIS_URL,
    workerMode: (process.env.MEDUSA_WORKER_MODE as "shared" | "worker" | "server") || "shared",
    http: {
      storeCors:
        process.env.STORE_CORS ||
        "http://localhost:5173,http://localhost:5050,http://localhost:4000,http://localhost:8000",
      adminCors:
        process.env.ADMIN_CORS || "http://localhost:9000,http://localhost:5173,http://localhost:7001",
      authCors:
        process.env.AUTH_CORS ||
        "http://localhost:5173,http://localhost:5050,http://localhost:9000,http://localhost:7001",
      jwtSecret: process.env.JWT_SECRET || "scanavenger-medusa-jwt-secret-dev",
      cookieSecret: process.env.COOKIE_SECRET || "scanavenger-medusa-cookie-secret-dev",
    },
  },
  modules,
})
