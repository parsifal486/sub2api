import { defineRailway, github, project, service, volume } from "railway/iac";

// Only manage the app and its data volume, not Postgres or Redis.
export const partial = "smaug2";

export default defineRailway(() => {
  const data = volume("smaug2-data");
  const app = service("smaug2", {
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

  return project("alert-intuition", {
    resources: [app, data],
    // The dashboard owns the variable references and credentials.
    variables: { managed: false },
  });
});
