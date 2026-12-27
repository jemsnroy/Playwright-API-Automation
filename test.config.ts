const processEnv = process.env.Test_ENV;
const env = processEnv || "DEV";

console.log("Test environment is:", env);

const config = {
  baseURL: "https://conduit-api.bondaracademy.com/api",
  email: "morehuman123@gmail.com",
  password: "morehuman@123",
};

export { config };

if (env === "SIT") {
  ((config.email = "pwtest@test.com"), (config.password = "welcome2"));
}
if (env === "PROD") {
  ((config.email = ""), (config.password = ""));
}
