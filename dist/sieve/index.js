#!/usr/bin/env node
"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const processor_1 = require("./processor");
const injector_1 = require("./injector");
const chalk_1 = __importDefault(require("chalk"));
console.log(chalk_1.default.blue('Context-Sieve Daemon Started...'));
const engine = new processor_1.SieveEngine();
// Simulate a log stream for the demo
const mockLogStream = [
    '2026-04-26 10:00:01 INFO: Starting build...',
    '2026-04-26 10:00:05 ERROR: Test failed: Race condition in Auth session handler',
    '2026-04-26 10:05:20 INFO: File modified: src/auth/session.ts',
    '2026-04-26 10:05:45 INFO: Running tests...',
    '2026-04-26 10:05:50 INFO: Test passed'
];
mockLogStream.forEach(line => {
    console.log(chalk_1.default.gray(`[LOG]: ${line}`));
    const signal = engine.ingest(line);
    if (signal === 'ARC_DETECTED') {
        console.log(chalk_1.default.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
        const rule = 'Always use connectSafe() in Auth to prevent race conditions.';
        injector_1.Injector.inject([rule], '.gemini_context');
        console.log(chalk_1.default.yellow(`✔ Injected new rule into .gemini_context`));
    }
});
