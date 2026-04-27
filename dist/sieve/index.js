#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const processor_1 = require("./processor");
const injector_1 = require("./injector");
const watcher_1 = require("./watcher");
const chalk_1 = __importDefault(require("chalk"));
const path_1 = __importDefault(require("path"));
console.log(chalk_1.default.blue('Context-Sieve Daemon Started...'));
const engine = new processor_1.SieveEngine();
// Use .gemini/logs in the current working directory
const logDir = path_1.default.resolve(process.cwd(), '.gemini/logs');
const watcher = new watcher_1.Watcher(logDir);
console.log(chalk_1.default.gray(`Watching logs in: ${logDir}`));
watcher.start((line) => {
    console.log(chalk_1.default.gray(`[LOG]: ${line}`));
    const signal = engine.ingest(line);
    if (signal === 'ARC_DETECTED') {
        console.log(chalk_1.default.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
        // For now, we use a generic rule. Real extraction follows in Phase 2.
        const rule = 'Verified breakthrough detected in logs.';
        injector_1.Injector.inject([rule], '.gemini_context');
        console.log(chalk_1.default.yellow(`✔ Injected new rule into .gemini_context`));
    }
});
// Ensure cleanup on exit
process.on('SIGINT', () => {
    console.log(chalk_1.default.blue('\nContext-Sieve Daemon Stopping...'));
    watcher.stop();
    process.exit();
});
process.on('SIGTERM', () => {
    watcher.stop();
    process.exit();
});
