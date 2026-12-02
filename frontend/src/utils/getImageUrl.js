import { backend_url } from "../server.js";

const getImageUrl = (image) => {
  const value = typeof image === "string" ? image : image?.url;
  if (!value || typeof value !== "string") return "";
  if (/^(https?:)?\/\//i.test(value) || value.startsWith("data:")) return value;

  const base = backend_url.endsWith("/") ? backend_url : `${backend_url}/`;
  return `${base}${value.replace(/^\/+/, "")}`;
};

export default getImageUrl;
