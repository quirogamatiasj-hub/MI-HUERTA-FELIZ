import { mergeConfig, type Plugin } from "vite";
import base from "../vite.config";
import { createApi } from "./api.mjs";

const api: Plugin = {
  name: "huertita-content",
  configureServer(server) { server.middlewares.use(createApi()); },
  configurePreviewServer(server) { server.middlewares.use(createApi()); },
};

export default mergeConfig(base, { plugins: [api] });