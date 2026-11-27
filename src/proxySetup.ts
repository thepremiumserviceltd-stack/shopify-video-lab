import { ProxyAgent, setGlobalDispatcher } from "undici";

// Node's global fetch doesn't honor HTTPS_PROXY on its own; this sandbox's
// outbound network (and the request_credential injection) goes through it.
const proxyUrl = process.env.HTTPS_PROXY ?? process.env.https_proxy;
if (proxyUrl) {
  setGlobalDispatcher(new ProxyAgent(proxyUrl));
}
