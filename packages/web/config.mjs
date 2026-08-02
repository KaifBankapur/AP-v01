const stage = process.env.SST_STAGE || "dev"

export default {
  url: stage === "production" ? "https://autopilot.ai" : `https://${stage}.autopilot.ai`,
  console: stage === "production" ? "https://autopilot.ai/auth" : `https://${stage}.autopilot.ai/auth`,
  email: "help@anoma.ly",
  socialCard: "https://social-cards.sst.dev",
  github: "https://github.com/anomalyco/autopilot",
  discord: "https://autopilot.ai/discord",
  headerLinks: [
    { name: "app.header.home", url: "/" },
    { name: "app.header.docs", url: "/docs/" },
  ],
}
