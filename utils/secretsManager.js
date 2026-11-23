const {
  SecretsManagerClient,
  GetSecretValueCommand,
} = require("@aws-sdk/client-secrets-manager");

async function loadSecrets() {
  if (process.env.NODE_ENV !== "production") return;

  const secretId = process.env.AWS_SECRET_ID?.trim();
  if (!secretId) throw new Error("AWS_SECRET_ID is required");

  const client = new SecretsManagerClient({
    region: process.env.AWS_REGION || "us-east-1",
  });

  try {
    const { SecretString } = await client.send(
      new GetSecretValueCommand({ SecretId: secretId }),
    );
    const secrets = JSON.parse(SecretString);

    if (!secrets || typeof secrets !== "object" || Array.isArray(secrets)) {
      throw new Error("The shared secret must be a JSON object");
    }

    if (typeof secrets.JWT_SECRET !== "string" || !secrets.JWT_SECRET.trim()) {
      throw new Error("JWT_SECRET must be a non-empty string");
    }

    // The gateway only needs JWT_SECRET from the shared secret.
    process.env.JWT_SECRET = secrets.JWT_SECRET;
  } catch (error) {
    throw new Error("Unable to load API Gateway secrets", { cause: error });
  } finally {
    client.destroy();
  }
}

module.exports = { loadSecrets };
