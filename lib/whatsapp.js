export async function sendCustomerWhatsApp({ customerName, customerWhatsApp, pdfUrl, filename }) {
  const token = process.env.WHATSAPP_TOKEN;
  const phoneId = process.env.WHATSAPP_PHONE_ID;

  if (!token || !phoneId) {
    console.warn("[WhatsApp Customer] Missing env vars – skipping");
    return { success: false, error: "env_missing" };
  }

  let toNumber = customerWhatsApp.replace(/[^\d]/g, "");
  if (toNumber.length === 10) toNumber = "91" + toNumber;

  const payload = {
    messaging_product: "whatsapp",
    to: toNumber,
    type: "template",
    template: {
      name: "order_confirmation_with_document",
      language: { code: "en" },
      components: [
        {
          type: "header",
          parameters: [
            {
              type: "document",
              document: { link: pdfUrl, filename },
            },
          ],
        },
        {
          type: "body",
          parameters: [{ type: "text", text: customerName }],
        },
      ],
    },
  };

  try {
    const res = await fetch(`https://graph.facebook.com/v22.0/${phoneId}/messages`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });
    const responseText = await res.text();
    if (!res.ok) {
      console.error("[WhatsApp Customer] API call failed:", res.status, responseText);
      return { success: false, error: responseText };
    }
    return { success: true, response: responseText };
  } catch (err) {
    console.error("[WhatsApp Customer] Fetch exception:", err.message);
    return { success: false, error: err.message };
  }
}
