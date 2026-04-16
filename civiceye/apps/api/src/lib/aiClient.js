const axios = require("axios");
const FormData = require("form-data");

async function validateImageWithAi({ fileBuffer, filename, mimeType, categoryHint }) {
  const baseUrl = process.env.AI_SERVICE_URL || "http://127.0.0.1:8000";
  const url = `${baseUrl.replace(/\/+$/, "")}/validate`;

  const form = new FormData();
  form.append("image", fileBuffer, { filename, contentType: mimeType });
  if (categoryHint) form.append("category_hint", categoryHint);

  const res = await axios.post(url, form, {
    headers: form.getHeaders(),
    timeout: 20_000,
  });

  return res.data;
}

module.exports = { validateImageWithAi };

