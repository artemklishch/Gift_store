import OpenAI from "openai";

export const serverLog = (...args) => {
    process.stderr.write(
        `[${new Date().toISOString()}] ${args.join(' ')}\n`
    );
};
