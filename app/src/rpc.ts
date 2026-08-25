import { CosmosClient } from "@cosmovisor/sdk";

export const RPC_URL = process.env.NEXT_PUBLIC_RPC_URL || "https://juno-rpc.publicnode.com:443";

export const getClient = () => {
  return new CosmosClient(RPC_URL);
};

/**
 * Executes an RPC call with a simple mutex to prevent cross-wired responses
 * caused by non-deterministic behavior in certain public RPC endpoints during
 * concurrent requests.
 */
let rpcMutex = Promise.resolve();

export const safeRpcCall = async <T>(call: () => Promise<T>): Promise<T> => {
  return new Promise((resolve, reject) => {
    rpcMutex = rpcMutex.then(async () => {
      try {
        const result = await call();
        resolve(result);
      } catch (error) {
        reject(error);
      }
    });
  });
};

export const fetchRegistry = async () => {
  const client = getClient();
  return safeRpcCall(async () => {
    return await client.query("registry", "config");
  });
};

export const fetchHealth = async () => {
  const client = getClient();
  return safeRpcCall(async () => {
    return await client.query("registry", "health");
  });
};

export const fetchApplications = async () => {
  const client = getClient();
  return safeRpcCall(async () => {
    return await client.query("registry", "applications");
  });
};

export const fetchPauseState = async () => {
  const client = getClient();
  return safeRpcCall(async () => {
    return await client.query("registry", "pause");
  });
};

export const fetchConfig = async () => {
  const client = getClient();
  return safeRpcCall(async () => {
    return await client.query("registry", "config");
  });
};
