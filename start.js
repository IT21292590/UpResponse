import { config } from "dotenv";
import { exec } from "child_process";
import fs from "fs";
import path from "path";

// Small script to just try starting the backend
const backendPath = path.join(__dirname, "backend");
const startBackend = () => {
    return new Promise((resolve, reject) => {
        const proc = exec("npm install && npm run dev", { cwd: backendPath });
        proc.stdout?.on("data", (data) => console.log(data));
        proc.stderr?.on("data", (data) => console.error(data));
        proc.on("close", resolve);
    });
};

console.log("To run tests or apps please use the 'npm run' commands as documented in the README.");
