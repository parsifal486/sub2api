import { defineRailway, github, project, service, volume } from "railway/iac";

// Only manage the app and its data volume, not Postgres or Redis.
export const partial = "fafnir";

export default defineRailway(() => {
  const data = volume("fafnir-data");
  const app = service("fafnir", {
    source: github("parsifal486/sub2api", { branch: "deploy/railway" }),
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "Dockerfile.railway",
    },
    deploy: {
      numReplicas: 1,
      sleepApplication: false,
      healthcheckPath: "/health",
      healthcheckTimeout: 600,
      restartPolicyType: "ON_FAILURE",
      restartPolicyMaxRetries: 5,
    },
    volumeMounts: { "/app/data": data },
  });

  return project("Fafnir", {
    resources: [app, data],
    // The dashboard owns the variable references and credentials.
    variables: { managed: false },
  });
});
