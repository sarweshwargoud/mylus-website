// Only the private Cloud build appears inside the ChatGPT preview frame.
const preview = process.env.CLOUD_EMBED_PREVIEW === "1" && !process.env.VERCEL;
const ancestors = preview
  ? "'self' https://chatgpt.com https://*.chatgpt.com https://chatgpt.site https://*.chatgpt.site https://chat.openai.com"
  : "'none'";

export default {
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: Object.entries({
          "X-Content-Type-Options": "nosniff",
          ...(preview ? {} : { "X-Frame-Options": "DENY" }),
          "Referrer-Policy": "strict-origin-when-cross-origin",
          "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
          "Content-Security-Policy":
            `base-uri 'self'; object-src 'none'; frame-ancestors ${ancestors}; form-action 'self'`,
        }).map(([key, value]) => ({ key, value })),
      },
    ];
  },
};
